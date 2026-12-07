import type { Metadata } from "next";
import { Suspense } from "react";
import { searchProducts } from "@/lib/api-client";

export const metadata: Metadata = { title: "Liste" };

/**
 * Page liste des produits (`/products`), reprise de `ProductPage` (session 1).
 *
 * Changement majeur par rapport à la session 1 : plus de bouton « Load Products Data » ni de
 * `useEffect`. La page est un Server Component : la liste est récupérée sur le serveur, auprès
 * de l'API Spring Boot, et le navigateur reçoit directement le HTML de la liste.
 *
 * Structure en deux parties :
 * - le titre est statique : il fait partie de la coquille prérendue au build ;
 * - la liste dépend de l'API : elle est rendue dans un <Suspense>, envoyée en streaming dès
 *   qu'elle est prête, avec un texte d'attente entre-temps.
 */
export default function ProductsPage() {
  return (
    <main>
      <p>This is the ProductPage content of the app.</p>
      <h1>Product List</h1>
      <Suspense fallback={<p>Chargement des produits…</p>}>
        <ProductList />
      </Suspense>
    </main>
  );
}

/**
 * Composant serveur asynchrone : il peut faire `await` directement dans son rendu,
 * ce qu'un composant client ne peut pas faire.
 */
async function ProductList() {
  const products = await searchProducts();

  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <h2>{product.title}</h2>
          <p>{product.description}</p>
          <p>Price: {product.price} €</p>
          {/* Image simple ; next/image arrivera avec le design system. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.thumbnail} alt={product.title} width={120} />
        </li>
      ))}
    </ul>
  );
}
