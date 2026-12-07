import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageHeader, AppStateView } from "@/design-system";
import { searchProducts } from "@/lib/api-client";
import { ProductTable } from "./ProductTable";

export const metadata: Metadata = { title: "Liste" };

/**
 * Page liste des produits (`/products`, maquette 02), héritière de `ProductPage` (session 1).
 *
 * Changement majeur par rapport à la session 1 : plus de bouton « Load Products Data » ni de
 * `useEffect`. La page est un Server Component : la liste est récupérée sur le serveur, auprès
 * de l'API Spring Boot, et le navigateur reçoit directement le HTML du tableau.
 *
 * Structure en deux parties :
 * - l'en-tête est statique : il fait partie de la coquille prérendue au build ;
 * - le tableau dépend de l'API : il est rendu dans un <Suspense>, envoyé en streaming dès
 *   qu'il est prêt, avec des lignes « squelettes » entre-temps.
 */
export default function ProductsPage() {
  return (
    <>
      <AppPageHeader title="Produits" subtitle="Recherchez un produit du catalogue puis consultez ou modifiez sa fiche." />
      <Suspense fallback={<AppStateView state="loading" lines={8} label="Chargement des produits" />}>
        <ProductResults />
      </Suspense>
    </>
  );
}

/**
 * Composant serveur asynchrone : il peut faire `await` directement dans son rendu, ce qu'un
 * composant client ne peut pas faire. Les données sont ensuite passées au tableau (client).
 */
async function ProductResults() {
  const products = await searchProducts();
  return <ProductTable products={products} />;
}
