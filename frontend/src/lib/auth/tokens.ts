import "server-only";

import type { JWT } from "next-auth/jwt";
import { keycloakConfig } from "./keycloak";

/**
 * Jetons Keycloak : lecture des rôles et rafraîchissement.
 *
 * Rappel des trois jetons reçus à la connexion :
 * - `access_token` : présenté à l'API (en-tête `Authorization: Bearer …`). Durée courte
 *   (1 minute dans le royaume de démonstration, pour voir le rafraîchissement en action) ;
 * - `refresh_token` : permet d'obtenir un nouvel `access_token` sans redemander le mot de passe ;
 * - `id_token` : décrit l'utilisateur ; resservi à la déconnexion (`id_token_hint`).
 * Tous restent sur le serveur, dans le cookie de session chiffré : le JavaScript du navigateur
 * ne peut pas les lire.
 */

/** Marge avant expiration : on rafraîchit un peu avant, pour qu'un appel en cours ne tombe pas sur un jeton périmé. */
const EXPIRY_MARGIN_SECONDS = 10;

/**
 * Rôles du royaume, lus dans le jeton d'accès (`realm_access.roles`).
 *
 * On décode sans vérifier la signature : ce jeton vient d'être reçu DIRECTEMENT de Keycloak,
 * par un appel serveur. C'est l'API qui, elle, vérifie la signature à chaque requête.
 */
export function realmRolesOf(accessToken: string): string[] {
  try {
    const payload = JSON.parse(Buffer.from(accessToken.split(".")[1], "base64url").toString("utf8"));
    const roles = payload?.realm_access?.roles;
    return Array.isArray(roles) ? roles.filter((role): role is string => typeof role === "string") : [];
  } catch {
    return [];
  }
}

export function isExpired(token: JWT): boolean {
  return !token.expiresAt || Date.now() / 1000 > token.expiresAt - EXPIRY_MARGIN_SECONDS;
}

/**
 * Nouveau jeton d'accès à partir du `refresh_token` (grant `refresh_token`, appel serveur).
 *
 * En cas d'échec (session Keycloak expirée ou fermée par un administrateur), le jeton est
 * marqué `error: "RefreshTokenError"` : le proxy renverra alors vers /login.
 */
export async function refreshAccessToken(token: JWT): Promise<JWT> {
  if (!token.refreshToken) return { ...token, error: "RefreshTokenError" };
  const keycloak = keycloakConfig();

  try {
    const response = await fetch(keycloak.tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
        client_id: keycloak.clientId,
        client_secret: keycloak.clientSecret,
      }),
      cache: "no-store",
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body?.error_description ?? `HTTP ${response.status}`);

    return {
      ...token,
      accessToken: body.access_token,
      expiresAt: Math.floor(Date.now() / 1000) + Number(body.expires_in),
      // Keycloak renvoie un nouveau refresh_token : on le garde (l'ancien peut être révoqué).
      refreshToken: body.refresh_token ?? token.refreshToken,
      idToken: body.id_token ?? token.idToken,
      roles: realmRolesOf(body.access_token),
      error: undefined,
    };
  } catch (error) {
    console.warn("Rafraîchissement du jeton impossible :", error instanceof Error ? error.message : error);
    return { ...token, error: "RefreshTokenError" };
  }
}
