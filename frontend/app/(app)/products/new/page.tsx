import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageHeader, AppStateView } from "@/design-system";
import { createProduct } from "@/actions/createProduct";
import { requireEditor } from "@/lib/auth/guards";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Nouveau produit" };

/**
 * Création d'un produit (`/products/new`, maquette 04 en mode création).
 *
 * L'en-tête reste statique (prérendu au build). Le formulaire, lui, dépend désormais de
 * l'utilisateur (rôle `product-editor` exigé) : il est rendu dans un <Suspense>, car lire la
 * session (cookie) n'est possible qu'à la requête.
 *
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
      <Suspense fallback={<AppStateView state="loading" lines={6} label="Chargement du formulaire" />}>
        <EditorOnlyForm />
      </Suspense>
    </>
  );
}

async function EditorOnlyForm() {
  await requireEditor("/products/new", "/products");
  return (
    <ProductForm
      action={createProduct}
      initialValues={{ title: "", price: "", description: "", thumbnail: "" }}
      submitLabel="Créer le produit"
      cancelHref="/products"
    />
  );
}
