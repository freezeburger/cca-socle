/**
 * Adresse de retour après connexion (`callbackUrl`), protégée contre les redirections ouvertes.
 *
 * Attaque visée (« open redirect ») : un lien piégé
 * `/login?callbackUrl=https://faux-site.example` enverrait l'utilisateur, juste après une
 * connexion réussie et en toute confiance, vers un site imitant l'application.
 *
 * Règle (maquette 01) : seule une route INTERNE est acceptée, sinon `/products`.
 * Ce module n'a aucune dépendance : il sert au proxy, à la page /login et à Auth.js.
 */
export const DEFAULT_AFTER_LOGIN = "/products";

export function safeCallbackPath(candidate: string | null | undefined, baseUrl: string): string {
  if (!candidate) return DEFAULT_AFTER_LOGIN;
  try {
    const base = new URL(baseUrl);
    // Résolue par rapport à l'application : « /products », « products » ou une URL complète.
    const target = new URL(candidate, base);
    // Même origine (protocole + hôte + port) : sinon c'est un autre site. « //evil.example »
    // est une URL absolue vers un autre hôte, elle est donc refusée ici aussi.
    if (target.origin !== base.origin) return DEFAULT_AFTER_LOGIN;
    // Pas de retour vers la page de connexion elle-même, ni vers les routes techniques d'Auth.js.
    if (target.pathname === "/login" || target.pathname.startsWith("/api/auth")) return DEFAULT_AFTER_LOGIN;
    return `${target.pathname}${target.search}`;
  } catch {
    return DEFAULT_AFTER_LOGIN;
  }
}
