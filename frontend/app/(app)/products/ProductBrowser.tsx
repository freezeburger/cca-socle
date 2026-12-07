"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppAlertBanner, AppButton, AppPagination, AppSelect, AppStack, AppStateView, AppText } from "@/design-system";
import { HttpError } from "@/features/query/QueryProvider";
import { PAGE_SIZES, toQueryString, type PageSize, type ProductSearch } from "@/features/products/search-params";
import { useProductSearchNavigation } from "@/features/products/useProductSearchNavigation";
import { useProductsQuery } from "@/features/products/useProductsQuery";
import type { ProductPage } from "@/types";
import { ProductFilter } from "./ProductFilter";
import { ProductTable } from "./ProductTable";

const SIZE_OPTIONS = PAGE_SIZES.map((size) => ({ value: String(size) as `${PageSize}`, label: String(size) }));

export interface ProductBrowserProps {
  /** Recherche et première page rendues par le serveur (premier affichage). */
  initialSearch: ProductSearch;
  initialPage: ProductPage;
}

/**
 * Liste paginée des produits (maquette 02), pilotée par l'URL et TanStack Query.
 *
 * Répartition des rôles, branche full :
 * - le SERVEUR rend la première page (HTML immédiat, bon pour le premier affichage) ;
 * - ensuite, le NAVIGATEUR prend le relais : chaque changement (page, tri, recherche) modifie
 *   l'URL puis TanStack Query charge la page via le BFF, avec cache et annulation.
 * Comparer avec la branche minimalist, où chaque changement redemandait la page au serveur.
 */
export function ProductBrowser({ initialSearch, initialPage }: ProductBrowserProps) {
  const { search, update, reset } = useProductSearchNavigation();
  const query = useProductsQuery(search, { search: initialSearch, page: initialPage });

  // Session expirée entre deux pages : retour à la connexion, avec retour prévu ici.
  const router = useRouter();
  const expired = query.error instanceof HttpError && query.error.status === 401;
  useEffect(() => {
    if (expired) {
      router.replace(`/login?error=SessionExpired&callbackUrl=${encodeURIComponent(`/products${toQueryString(search)}`)}`);
    }
  }, [expired, search, router]);

  const data = query.data;

  return (
    <AppStack gap={2}>
      <ProductFilter search={search} onChange={update} onReset={reset} />

      {query.isError && !data ? (
        <AppStateView
          state="error"
          title="Impossible de charger les produits."
          message="Le service ne répond pas pour le moment."
          actionLabel="Réessayer"
          onAction={() => query.refetch()}
        />
      ) : !data ? (
        <AppStateView state="loading" lines={8} label="Recherche en cours" />
      ) : (
        <>
          {query.isError && (
            <AppAlertBanner severity="error" title="La mise à jour a échoué : résultats précédents affichés." action={<AppButton variant="text" onClick={() => query.refetch()}>Réessayer</AppButton>} />
          )}
          <AppStack direction="row" justify="space-between" align="center" wrap>
            {/* aria-live : le résumé est annoncé par les lecteurs d'écran à chaque recherche. */}
            <div aria-live="polite">
              <AppText variant="secondary">{summary(data.totalElements, search.q)}</AppText>
            </div>
            <AppSelect
              label="Par page"
              value={String(search.size) as `${PageSize}`}
              options={SIZE_OPTIONS}
              minWidth={110}
              onChange={(size) => update({ size: Number(size) as PageSize })}
            />
          </AppStack>

          {/* Pendant le chargement d'une autre page, l'ancienne reste visible mais atténuée. */}
          <div style={{ opacity: query.isPlaceholderData ? 0.55 : 1, transition: "opacity 150ms" }} aria-busy={query.isFetching}>
            <ProductTable products={data.content} search={search} onSortChange={(sort) => update({ sort })} onReset={reset} />
          </div>

          {data.totalElements > 0 && (
            <AppPagination page={search.page} pageSize={search.size} total={data.totalElements} onPageChange={(page) => update({ page })} />
          )}
        </>
      )}
    </AppStack>
  );
}

function summary(count: number, q: string): string {
  const noun = count > 1 ? "résultats" : "résultat";
  return q ? `${count} ${noun} pour « ${q} »` : `${count} produits au catalogue`;
}
