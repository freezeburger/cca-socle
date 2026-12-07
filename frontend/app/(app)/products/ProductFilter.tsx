"use client";

import { AppButton, AppSearchField, AppSelect, AppStack } from "@/design-system";
import { SORT_OPTIONS, type ProductSearch } from "@/features/products/search-params";

export interface ProductFilterProps {
  search: ProductSearch;
  onChange: (patch: Partial<ProductSearch>) => void;
  onReset: () => void;
}

/**
 * Barre de filtres de la liste (maquette 02) : recherche, tri, réinitialisation.
 *
 * Successeur de `ProductFilter` de la session 1. La différence : l'ancien filtrait un tableau
 * déjà chargé dans le navigateur ; celui-ci modifie l'URL et laisse l'API rechercher dans toute
 * la base. Composant « présentationnel » : il reçoit la recherche et signale les changements,
 * c'est `ProductBrowser` qui décide quoi en faire.
 */
export function ProductFilter({ search, onChange, onReset }: ProductFilterProps) {
  const isFiltered = search.q !== "" || search.sort !== "relevance";

  return (
    <AppStack direction="row" gap={2} wrap align="center">
      <AppSearchField label="Rechercher un produit" initialValue={search.q} onSearch={(q) => onChange({ q })} />
      <AppSelect label="Trier par" value={search.sort} options={SORT_OPTIONS} onChange={(sort) => onChange({ sort })} />
      <AppButton variant="text" onClick={onReset} disabled={!isFiltered}>
        Réinitialiser
      </AppButton>
    </AppStack>
  );
}
