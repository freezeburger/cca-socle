import type { Metadata } from "next";
import { Suspense } from "react";
import { AppButton, AppPageHeader, AppStateView } from "@/design-system";
import { searchProductsForUser } from "@/features/products/queries";
import { parseProductSearch } from "@/features/products/search-params";
import { ProductBrowser } from "./ProductBrowser";

export const metadata: Metadata = { title: "Liste" };

/**
 * Page liste des produits (`/products?q=…&sort=…&page=…&size=…`, maquette 02).
 *
 * Branche full : le serveur ne rend que le PREMIER affichage (en-tête statique, puis première
 * page de résultats en streaming). Les changements suivants sont traités dans le navigateur par
 * `ProductBrowser` (TanStack Query + BFF), sans redemander la page au serveur.
 */
export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <>
      <AppPageHeader
        title="Produits"
        subtitle="Recherchez un produit du catalogue puis consultez ou modifiez sa fiche."
        actions={<AppButton href="/products/new">Nouveau produit</AppButton>}
      />
      <Suspense fallback={<AppStateView state="loading" lines={8} label="Chargement des produits" />}>
        <InitialResults searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function InitialResults({ searchParams }: Pick<PageProps<"/products">, "searchParams">) {
  const params = await searchParams;
  // `?simulateError=1` : provoque une panne pour montrer `error.tsx` sans arrêter le backend.
  if (params.simulateError === "1") {
    throw new Error("Panne simulée (paramètre simulateError=1).");
  }
  const search = parseProductSearch(params);
  const page = await searchProductsForUser(search);
  return <ProductBrowser initialSearch={search} initialPage={page} />;
}
