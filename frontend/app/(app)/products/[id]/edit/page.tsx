import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppPageHeader, AppStateView } from "@/design-system";
import { updateProduct } from "@/actions/updateProduct";
import { getProductForUser } from "@/features/products/queries";
import { requireEditor } from "@/lib/auth/guards";
import { formatPriceInput } from "@/features/products/product-form";
import { parseProductId } from "@/features/products/search-params";
import { ProductForm } from "../../ProductForm";

export async function generateMetadata({ params }: PageProps<"/products/[id]/edit">): Promise<Metadata> {
  const id = parseProductId((await params).id);
  const product = id === null ? null : await getProductForUser(id);
  return { title: product ? `Modifier ${product.title}` : "Produit introuvable" };
}

/**
 * Modification d'un produit (`/products/42/edit`, maquette 04 en mode édition).
 *
 * Le Server Component charge le produit puis passe au formulaire (client) :
 * - les valeurs de départ, converties en texte (le prix 24.9 devient « 24,90 ») ;
 * - la Server Action avec l'identifiant déjà lié (`bind`). Une fonction serveur, elle, PEUT
 *   être transmise à un Client Component : le navigateur ne reçoit qu'une référence.
 */
export default function EditProductPage({ params }: PageProps<"/products/[id]/edit">) {
  return (
    <Suspense fallback={<AppStateView state="loading" lines={10} label="Chargement du produit" />}>
      <EditProduct params={params} />
    </Suspense>
  );
}

async function EditProduct({ params }: Pick<PageProps<"/products/[id]/edit">, "params">) {
  const id = parseProductId((await params).id);
  if (id === null) notFound();
  // Lecteur sans droit d'écriture : retour à la fiche (le proxy l'a normalement déjà redirigé).
  await requireEditor(`/products/${id}/edit`, `/products/${id}`);
  const product = await getProductForUser(id);
  if (!product) notFound();

  return (
    <>
      <AppPageHeader
        breadcrumbs={[
          { label: "Produits", href: "/products" },
          { label: product.title, href: `/products/${id}` },
          { label: "Modifier" },
        ]}
        title={`Modifier « ${product.title} »`}
      />
      <ProductForm
        action={updateProduct.bind(null, id)}
        initialValues={{
          title: product.title,
          price: formatPriceInput(product.price),
          description: product.description,
          thumbnail: product.thumbnail,
        }}
        submitLabel="Enregistrer"
        cancelHref={`/products/${id}`}
      />
    </>
  );
}
