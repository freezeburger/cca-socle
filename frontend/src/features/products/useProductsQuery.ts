"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { HttpError } from "@/features/query/QueryProvider";
import { productPageSchema, type ProductPage } from "@/types/product";
import { toQueryString, type ProductSearch } from "./search-params";

/**
 * Clés de cache des produits. Toutes commencent par "products" : invalider `["products"]`
 * invalide d'un coup toutes les pages et toutes les recherches.
 */
export const productKeys = {
  all: ["products"] as const,
  search: (search: ProductSearch) => ["products", "search", search] as const,
};

/**
 * Une page de résultats, chargée depuis le navigateur via le BFF (`/api/products`).
 *
 * Jamais d'appel direct à Spring Boot : le BFF ajoute le jeton côté serveur ; le navigateur
 * n'envoie que son cookie de session.
 *
 * - `initialData` : la première page, déjà rendue par le serveur, est versée dans le cache. Pas
 *   de second appel au chargement, pas de squelette.
 * - `placeholderData: keepPreviousData` : pendant le chargement de la page 3, la page 2 reste
 *   affichée (atténuée) au lieu d'un écran vide.
 * - `signal` : quand la recherche change avant la réponse, la requête devenue inutile est
 *   ANNULÉE (équivalent du `switchMap` RxJS de la maquette). Seule la dernière compte.
 */
export function useProductsQuery(search: ProductSearch, initial?: { search: ProductSearch; page: ProductPage }) {
  const isInitialSearch = initial !== undefined && toQueryString(initial.search) === toQueryString(search);

  return useQuery({
    queryKey: productKeys.search(search),
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/products${toQueryString(search)}`, { signal });
      if (!response.ok) throw new HttpError(response.status);
      return productPageSchema.parse(await response.json());
    },
    initialData: isInitialSearch ? initial.page : undefined,
    placeholderData: keepPreviousData,
  });
}
