"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth/auth";
import { readSessionToken } from "@/lib/auth/access-token";
import { keycloakConfig } from "@/lib/auth/keycloak";
import { safeCallbackPath } from "@/lib/auth/redirect";

/** Adresse publique de l'application (sert à valider les retours et à revenir après déconnexion). */
function appUrl(): string {
  return process.env.AUTH_URL ?? "http://localhost:6030";
}

/**
 * « Se connecter » (page /login) : lance le flux OIDC.
 *
 * `signIn` ne vérifie aucun mot de passe : il redirige le navigateur vers la page de
 * connexion de Keycloak. L'adresse de retour est nettoyée (route interne uniquement).
 */
export async function login(formData: FormData) {
  const callbackUrl = formData.get("callbackUrl");
  await signIn("keycloak", {
    redirectTo: safeCallbackPath(typeof callbackUrl === "string" ? callbackUrl : null, appUrl()),
  });
}

/**
 * « Déconnexion » : ferme la session de l'application ET celle de Keycloak.
 *
 * Supprimer le cookie de l'application ne suffit pas : la session SSO de Keycloak resterait
 * ouverte, et le prochain « Se connecter » reconnecterait l'utilisateur sans lui demander son
 * mot de passe. On redirige donc aussi vers la déconnexion Keycloak (« RP-initiated logout »),
 * avec l'`id_token` en preuve (`id_token_hint`), puis Keycloak renvoie sur /login.
 */
export async function logout() {
  // Lu AVANT signOut : ensuite, le cookie n'existe plus.
  const token = await readSessionToken();
  await signOut({ redirect: false });

  const keycloak = keycloakConfig();
  const endSession = new URL(keycloak.endSessionEndpoint);
  endSession.searchParams.set("client_id", keycloak.clientId);
  endSession.searchParams.set("post_logout_redirect_uri", `${appUrl()}/login`);
  if (token?.idToken) endSession.searchParams.set("id_token_hint", token.idToken);

  redirect(endSession.toString());
}
