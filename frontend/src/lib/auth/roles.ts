import type { Session } from "next-auth";

/** Rôle Keycloak autorisant les écritures (même nom que dans `SecurityConfig.java`). */
export const EDITOR_ROLE = "product-editor";

/**
 * L'utilisateur peut-il modifier les produits ?
 *
 * Sert à l'AFFICHAGE (bouton « Modifier ») et au contrôle des pages et Server Actions
 * d'écriture. L'API applique de son côté la même règle : c'est elle qui fait autorité.
 */
export function canEditProducts(session: Session | null): boolean {
  return session?.user?.roles?.includes(EDITOR_ROLE) ?? false;
}
