import NextAuth from "next-auth";
import Keycloak from "next-auth/providers/keycloak";
import { keycloakConfig } from "./keycloak";
import { safeCallbackPath } from "./redirect";
import { isExpired, realmRolesOf, refreshAccessToken } from "./tokens";

/**
 * Configuration d'Auth.js (next-auth v5) : connexion OIDC avec Keycloak.
 *
 * Flux « Authorization Code + PKCE », côté serveur :
 * 1. « Se connecter » → Auth.js redirige le navigateur vers la page de connexion Keycloak,
 *    avec un `state`, un `nonce` et un défi PKCE ;
 * 2. l'utilisateur saisit son mot de passe CHEZ KEYCLOAK (l'application ne le voit jamais) ;
 * 3. Keycloak renvoie le navigateur sur /api/auth/callback/keycloak avec un code à usage unique ;
 * 4. le SERVEUR Next.js échange ce code (+ secret client + vérificateur PKCE) contre les jetons ;
 * 5. les jetons sont rangés dans un cookie chiffré (`AUTH_SECRET`), `HttpOnly` : illisible en JavaScript.
 *
 * `NextAuth(() => …)` : configuration calculée à la première requête, pas à l'import. Le
 * `next build` n'a donc besoin d'aucune variable Keycloak.
 */
export const { handlers, auth, signIn, signOut } = NextAuth(() => {
  const keycloak = keycloakConfig();

  return {
    providers: [
      Keycloak({
        clientId: keycloak.clientId,
        clientSecret: keycloak.clientSecret,
        issuer: keycloak.issuer,
        // Adresses explicites plutôt que la découverte automatique (.well-known) : la
        // découverte renverrait les adresses PUBLIQUES, injoignables depuis le conteneur.
        authorization: { url: keycloak.authorizationEndpoint, params: { scope: "openid profile email" } },
        token: keycloak.tokenEndpoint,
        userinfo: keycloak.userinfoEndpoint,
        // pkce : le code volé en route est inutilisable sans le vérificateur gardé par le serveur ;
        // state : la réponse correspond bien à une demande partie d'ici (anti-CSRF) ;
        // nonce : l'id_token a été émis pour CETTE connexion (anti-rejeu).
        checks: ["pkce", "state", "nonce"],
      }),
    ],

    // Nos propres pages : /login sert à la fois d'entrée et d'affichage des erreurs.
    pages: { signIn: "/login", error: "/login" },

    // Session = cookie chiffré contenant les jetons (aucune base de données côté Next.js).
    // Durée alignée sur la session maximale de Keycloak (10 h).
    session: { strategy: "jwt", maxAge: 10 * 60 * 60 },

    callbacks: {
      /**
       * Contenu du cookie de session. Appelé à la connexion (`account` présent), puis à
       * chaque lecture de la session : c'est là que le jeton d'accès est rafraîchi.
       */
      async jwt({ token, account }) {
        if (account) {
          return {
            ...token,
            accessToken: account.access_token,
            refreshToken: account.refresh_token,
            idToken: account.id_token,
            expiresAt: account.expires_at,
            roles: account.access_token ? realmRolesOf(account.access_token) : [],
          };
        }
        if (!isExpired(token)) return token;
        return refreshAccessToken(token);
      },

      /**
       * Ce que voit le NAVIGATEUR (`useSession`, `/api/auth/session`) : nom, e-mail, rôles.
       * Aucun jeton n'est recopié ici, volontairement. Le serveur, lui, lit les jetons
       * directement dans le cookie (voir `access-token.ts`).
       */
      session({ session, token }) {
        return {
          ...session,
          user: {
            ...session.user,
            name: token.name ?? null,
            email: token.email ?? "",
            roles: token.roles ?? [],
          },
          error: token.error,
        };
      },

      /** Après connexion ou déconnexion : uniquement vers une page de l'application. */
      redirect({ url, baseUrl }) {
        return `${baseUrl}${safeCallbackPath(url, baseUrl)}`;
      },
    },
  };
});
