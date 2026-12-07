import "server-only";

import { headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import { isExpired, refreshAccessToken } from "./tokens";

/**
 * Jeton d'accès de l'utilisateur courant, pour appeler l'API (serveur uniquement).
 *
 * Lu directement dans le cookie de session chiffré (`getToken`), puisque la session exposée par
 * `auth()` ne contient volontairement aucun jeton.
 *
 * Rafraîchissement : le proxy rafraîchit le jeton et met à jour le cookie… dans la RÉPONSE.
 * La requête en cours, elle, porte encore l'ancien cookie : si le jeton y est périmé, on le
 * rafraîchit ici en mémoire, pour cette requête seulement (un Server Component ne peut pas
 * écrire de cookie). Au pire, un rafraîchissement de plus par expiration.
 *
 * Renvoie `null` sans session valide.
 */
export async function getAccessToken(): Promise<string | null> {
  const token = await readSessionToken();
  if (!token || token.error) return null;
  if (!isExpired(token)) return token.accessToken ?? null;

  const refreshed = await refreshAccessToken(token);
  return refreshed.error ? null : (refreshed.accessToken ?? null);
}

/** Contenu déchiffré du cookie de session (jetons compris), ou `null`. Serveur uniquement. */
export async function readSessionToken() {
  return getToken({
    req: { headers: await headers() },
    secret: process.env.AUTH_SECRET,
    // Le nom du cookie dépend du protocole (préfixe __Secure- en https).
    secureCookie: process.env.AUTH_URL?.startsWith("https://") ?? false,
  });
}
