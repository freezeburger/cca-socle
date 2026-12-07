import type { Metadata } from "next";
import { Suspense } from "react";
import { AppButton, AppPageHeader, AppStack, AppStateView, AppText } from "@/design-system";
import { searchProductsForUser } from "@/features/products/queries";
import { parseProductSearch, type ProductSearch } from "@/features/products/search-params";
import { ProductFilter } from "./ProductFilter";
import { ProductTable } from "./ProductTable";

export const metadata: Metadata = { title: "Liste" };

/**
 * Page liste des produits (`/products?q=…&sort=…`, maquette 02).
 *
 * Trois niveaux, du plus statique au plus dynamique :
 *
 * 1. L'en-tête ne dépend de rien : il est prérendu au build (coquille statique, envoyée
 *    instantanément).
 * 2. `ProductSearchSection` lit `searchParams`, connu seulement à la requête. Avec Cache
 *    Components, toute lecture de ce type doit se trouver sous un <Suspense> : c'est ce qui
 *    sépare clairement la partie statique de la partie dynamique (« Partial Prerendering »).
 * 3. Les résultats attendent l'API. Leur <Suspense> porte une `key` égale à la recherche : à
 *    chaque nouvelle recherche, le squelette réapparaît au lieu de laisser des résultats
 *    périmés à l'écran.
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
        <ProductSearchSection searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductSearchSection({ searchParams }: Pick<PageProps<"/products">, "searchParams">) {
  const params = await searchParams;
  const search = parseProductSearch(params);
  // `?simulateError=1` : provoque une panne pour montrer `error.tsx` sans arrêter le backend.
  const simulateError = params.simulateError === "1";

  return (
    <AppStack gap={2}>
      <ProductFilter search={search} />
      <Suspense
        key={`${search.q}|${search.sort}`}
        fallback={<AppStateView state="loading" lines={8} label="Recherche en cours" />}
      >
        <ProductResults search={search} simulateError={simulateError} />
      </Suspense>
    </AppStack>
  );
}

/**
 * Composant serveur asynchrone : il fait `await` directement dans son rendu, ce qu'un
 * composant client ne peut pas faire. Les données passent ensuite au tableau (client).
 */
async function ProductResults({ search, simulateError }: { search: ProductSearch; simulateError: boolean }) {
  if (simulateError) {
    throw new Error("Panne simulée (paramètre simulateError=1).");
  }
  const products = await searchProductsForUser(search);

  return (
    <AppStack gap={1}>
      {/* aria-live : le nombre de résultats est annoncé par les lecteurs d'écran à chaque recherche. */}
      <div aria-live="polite">
        <AppText variant="secondary">{summary(products.length, search.q)}</AppText>
      </div>
      <ProductTable products={products} search={search} />
    </AppStack>
  );
}

function summary(count: number, q: string): string {
  const noun = count > 1 ? "produits" : "produit";
  return q ? `${count} ${noun} pour « ${q} »` : `${count} ${noun} au catalogue`;
}
