import type { Metadata } from "next";
import { AppPageHeader } from "@/design-system";
import { createProduct } from "@/actions/createProduct";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Nouveau produit" };

/**
 * Création d'un produit (`/products/new`, maquette 04 en mode création).
 *
 * Page entièrement statique : aucune donnée à charger, elle est prérendue au build.
 * Le dossier `new` est prioritaire sur `[id]` : Next.js essaie toujours un segment fixe
 * avant un segment dynamique, `/products/new` n'est donc jamais lu comme l'id « new ».
 */
export default function NewProductPage() {
  return (
    <>
      <AppPageHeader
        breadcrumbs={[{ label: "Produits", href: "/products" }, { label: "Nouveau produit" }]}
        title="Nouveau produit"
        subtitle="Tous les champs sont obligatoires."
      />
      <ProductForm
        action={createProduct}
        initialValues={{ title: "", price: "", description: "", thumbnail: "" }}
        submitLabel="Créer le produit"
        cancelHref="/products"
      />
    </>
  );
}
