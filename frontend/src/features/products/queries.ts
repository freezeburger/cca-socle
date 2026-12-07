import "server-only";

import { cache } from "react";
import { ApiError, getProduct, searchProducts } from "@/lib/api-client";
import type { Product, ProductPage } from "@/types";
import type { ProductSearch } from "./search-params";

/**
 * Lectures de produits, côté serveur.
 *
 * Branche secure : PLUS DE "use cache". Pourquoi ?
 * - Chaque appel porte désormais le jeton de l'utilisateur. Un cache partagé ("use cache") ne
 *   peut pas lire la session, et servir à tous une réponse obtenue avec les droits d'un seul
 *   utilisateur est une fuite de données classique (pas ici, le catalogue est le même pour tous,
 *   mais rien ne le garantit pour la prochaine route ajoutée).
 * - Les pages produits deviennent donc dynamiques : rendues à chaque requête, pour
 *   l'utilisateur qui la fait. C'est le prix normal de l'authentification ; la coquille
 *   statique (en-tête, menu) reste prérendue.
 * Comparer avec ce même fichier en branche minimalist (`git diff minimalist secure -- …`).
 *
 * `cache()` de React, lui, ne vit que le temps d'UNE requête : `generateMetadata` et la page
 * demandent le même produit, l'API n'est appelée qu'une fois.
 */

export function searchProductsForUser(search: ProductSearch): Promise<ProductPage> {
  return searchProducts(toApiParams(search));
}

/** Recherche de l'écran → paramètres de l'API (valeurs par défaut omises). */
export function toApiParams(search: ProductSearch) {
  return {
    q: search.q || undefined,
    sort: search.sort === "relevance" ? undefined : search.sort,
    page: search.page,
    size: search.size,
  };
}

/**
 * Détail d'un produit, ou `null` s'il n'existe pas.
 * Le 404 devient `null` (la page affiche « Produit introuvable ») ; les autres erreurs
 * (401, backend arrêté…) remontent jusqu'au `error.tsx` le plus proche.
 */
export const getProductForUser = cache(async (id: number): Promise<Product | null> => {
  try {
    return await getProduct(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
});
