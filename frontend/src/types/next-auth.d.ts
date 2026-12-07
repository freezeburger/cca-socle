import type { DefaultSession } from "next-auth";

/**
 * Compléments de types pour Auth.js (« module augmentation » TypeScript).
 *
 * - `Session` : ce que le navigateur peut voir → rôles et éventuelle erreur, AUCUN jeton.
 * - `JWT` : le contenu du cookie chiffré, lisible par le serveur seulement → les jetons.
 */
declare module "next-auth" {
  interface Session {
    user: { roles: string[] } & DefaultSession["user"];
    error?: "RefreshTokenError";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    idToken?: string;
    /** Expiration de l'access_token, en secondes depuis 1970 (format `exp` des JWT). */
    expiresAt?: number;
    roles?: string[];
    error?: "RefreshTokenError";
  }
}
