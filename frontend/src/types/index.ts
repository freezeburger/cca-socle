/**
 * Types partagés entre composants (repris de la session 1).
 */

/** Variante visuelle commune aux composants d'action. */
export interface PropsWithVariant {
  variant?: "primary" | "secondary";
}

export type { Product, ProductPage } from "./product";
