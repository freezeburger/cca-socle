"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { nextSearch, parseProductSearch, toQueryString, type ProductSearch } from "./search-params";

/**
 * `useSearchParams()` / `usePathname()` sont typés « peut-être null » dès que le projet contient
 * un dossier `pages/` (ils renvoient null sous le Page Router). Ici, toujours App Router : les
 * valeurs de repli ne servent qu'au typage.
 */
const EMPTY_PARAMS = new URLSearchParams();

/**
 * Recherche courante, lue dans l'URL, et fonctions pour la modifier.
 *
 * Branche full : l'URL est modifiée avec l'API History du navigateur
 * (`window.history.pushState` / `replaceState`), que Next.js synchronise avec
 * `useSearchParams`. Différence avec `router.replace` (branche minimalist) : AUCUNE requête au
 * serveur Next.js. C'est TanStack Query qui charge les données, depuis le navigateur.
 *
 * - Changement de page : `pushState`, le bouton « Précédent » revient à la page d'avant.
 * - Saisie, tri, taille : `replaceState`, pas une entrée d'historique par lettre tapée.
 */
export function useProductSearchNavigation() {
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams() ?? EMPTY_PARAMS;
  const search = useMemo(() => parseProductSearch(Object.fromEntries(searchParams)), [searchParams]);

  const update = (patch: Partial<ProductSearch>) => {
    const url = `${pathname}${toQueryString(nextSearch(search, patch))}`;
    if (patch.page !== undefined) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  };

  const reset = () => window.history.replaceState(null, "", pathname);

  return { search, update, reset };
}
