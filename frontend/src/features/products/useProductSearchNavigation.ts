"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { toQueryString, type ProductSearch } from "./search-params";

/**
 * Modifie la recherche en modifiant l'URL, et SEULEMENT l'URL.
 *
 * Le composant client n'appelle pas l'API : il écrit `?q=…&sort=…`, et c'est le Server
 * Component de la page qui relit l'URL et charge les résultats. Une seule source de vérité.
 *
 * - `router.replace` plutôt que `push` : une frappe dans la recherche ne doit pas ajouter une
 *   entrée par lettre dans l'historique du navigateur.
 * - `scroll: false` : la page ne remonte pas en haut à chaque filtre.
 * - `startTransition` : la navigation est marquée « non urgente ». La saisie reste fluide et
 *   `isPending` vaut `true` tant que le serveur n'a pas répondu (indicateur de chargement).
 */
export function useProductSearchNavigation(current: ProductSearch) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const update = (patch: Partial<ProductSearch>) => {
    const next = { ...current, ...patch };
    startTransition(() => {
      router.replace(`${pathname}${toQueryString(next)}`, { scroll: false });
    });
  };

  const reset = () => update({ q: "", sort: "relevance" });

  return { update, reset, isPending };
}
