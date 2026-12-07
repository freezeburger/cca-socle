import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { ApiError, getProduct, searchProducts } from "@/lib/api-client";
import type { Product } from "@/types";
import { productTag, PRODUCTS_TAG, type ProductSearch } from "./search-params";

/**
 * Lectures de produits MISES EN CACHE côté serveur (directive "use cache").
 *
 * Pourquoi un cache ?
 * Sans cache, chaque affichage de la liste ou d'une fiche interrogerait l'API Spring Boot.
 * Avec "use cache", le résultat est conservé et réutilisé pour tous les visiteurs :
 *
 * - `cacheLife("minutes")` : durée de vie (rafraîchi en arrière-plan après ~1 minute, voir le
 *   tableau des profils dans la documentation Next.js) ;
 * - `cacheTag(...)` : étiquette permettant d'invalider le cache À LA DEMANDE. Après une
 *   modification, la Server Action appelle `updateTag(...)` : la donnée est relue
 *   immédiatement, sans attendre l'expiration.
 *
 * C'est l'équivalent, dans le modèle Cache Components de Next.js 16, de l'ISR
 * (« Incremental Static Regeneration ») et de `revalidate` des versions précédentes.
 *
 * Les arguments font partie de la clé de cache : `searchProductsCached({ q: "crème" })` et
 * `searchProductsCached({ q: "mascara" })` sont deux entrées distinctes.
 */

/** Recherche (maquette 02). Étiquette commune « products » : toute modification l'invalide. */
export async function searchProductsCached(search: ProductSearch): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_TAG);
  return searchProducts({ q: search.q || undefined, sort: search.sort === "relevance" ? undefined : search.sort });
}

/**
 * Détail d'un produit (maquette 03), ou `null` s'il n'existe pas.
 *
 * Le 404 est traduit en `null` plutôt qu'en exception : la page décide alors d'afficher
 * « Produit introuvable » (`notFound()`). Les autres erreurs (backend arrêté, 500) remontent
 * jusqu'au `error.tsx` le plus proche.
 */
export async function getProductCached(id: number): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_TAG, productTag(id));
  try {
    return await getProduct(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
