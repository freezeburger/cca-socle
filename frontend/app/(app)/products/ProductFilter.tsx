"use client";

import { AppButton, AppSearchField, AppSelect, AppStack } from "@/design-system";
import { SORT_OPTIONS, type ProductSearch } from "@/features/products/search-params";
import { useProductSearchNavigation } from "@/features/products/useProductSearchNavigation";

export interface ProductFilterProps {
  /** Recherche courante, lue dans l'URL par le Server Component parent. */
  search: ProductSearch;
}

/**
 * Barre de filtres de la liste (maquette 02) : recherche, tri, réinitialisation.
 *
 * Successeur de `ProductFilter` de la session 1. La différence : l'ancien filtrait un tableau
 * déjà chargé dans le navigateur ; celui-ci modifie l'URL et laisse le serveur rechercher dans
 * toute la base (l'API Spring Boot fait la recherche, voir `ProductRepository.search`).
 */
export function ProductFilter({ search }: ProductFilterProps) {
  const { update, reset, isPending } = useProductSearchNavigation(search);
  const isFiltered = search.q !== "" || search.sort !== "relevance";

  return (
    <AppStack direction="row" gap={2} wrap align="center">
      <AppSearchField label="Rechercher un produit" initialValue={search.q} onSearch={(q) => update({ q })} />
      <AppSelect label="Trier par" value={search.sort} options={SORT_OPTIONS} onChange={(sort) => update({ sort })} />
      <AppButton variant="text" onClick={reset} disabled={!isFiltered || isPending}>
        Réinitialiser
      </AppButton>
    </AppStack>
  );
}
