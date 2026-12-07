import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppButton, AppImage, AppPageHeader, AppSection, AppStack, AppStateView, AppText } from "@/design-system";
import { getProductForUser } from "@/features/products/queries";
import { auth } from "@/lib/auth/auth";
import { canEditProducts } from "@/lib/auth/roles";
import { backToListHref, parseProductId } from "@/features/products/search-params";
import { formatPrice } from "@/lib/format";
import { CopyIdButton, SavedToast } from "./ProductDetailClient";

/**
 * Fiche produit (`/products/42`, maquette 03).
 *
 * Branche secure : la fiche est rendue à chaque requête, avec le jeton de l'utilisateur (voir
 * `features/products/queries.ts`). La coquille (menu, barre supérieure) reste statique.
 * Le bouton « Modifier » n'apparaît qu'avec le rôle `product-editor` : simple confort
 * d'affichage, la page d'édition et l'API vérifient elles-mêmes le rôle.
 */

/**
 * Titre de l'onglet = titre du produit. `getProductForUser` est enveloppé dans `cache()` de
 * React : `generateMetadata` et la page partagent le résultat, l'API n'est appelée qu'une fois.
 */
export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const id = parseProductId((await params).id);
  const product = id === null ? null : await getProductForUser(id);
  return { title: product?.title ?? "Produit introuvable" };
}

export default function ProductDetailPage({ params, searchParams }: PageProps<"/products/[id]">) {
  return (
    <Suspense fallback={<AppStateView state="loading" lines={10} label="Chargement de la fiche produit" />}>
      <ProductDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductDetail({ params, searchParams }: PageProps<"/products/[id]">) {
  const id = parseProductId((await params).id);
  if (id === null) notFound();

  const [product, session] = await Promise.all([getProductForUser(id), auth()]);
  // `notFound()` interrompt le rendu et affiche le `not-found.tsx` le plus proche.
  if (!product) notFound();

  const query = await searchParams;
  const backHref = backToListHref(query.from);

  return (
    <>
      <AppPageHeader
        breadcrumbs={[{ label: "Produits", href: backHref }, { label: product.title }]}
        title={product.title}
        actions={
          <>
            <AppButton variant="secondary" href={backHref}>
              Retour à la liste
            </AppButton>
            {canEditProducts(session) && <AppButton href={`/products/${id}/edit`}>Modifier</AppButton>}
          </>
        }
      />

      <AppStack direction="row" gap={3} wrap align="flex-start">
        <AppImage src={product.thumbnail} alt={product.title} width={300} height={300} />

        <div style={{ flex: "1 1 320px" }}>
          <AppStack gap={3}>
            <AppSection title="Informations">
              <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "8px 24px", margin: 0 }}>
                <AppText as="dt" variant="secondary">Identifiant</AppText>
                <dd style={{ margin: 0 }}>
                  <AppStack direction="row" gap={1} align="center">
                    <AppText as="span">{product.id}</AppText>
                    <CopyIdButton id={product.id} />
                  </AppStack>
                </dd>

                <AppText as="dt" variant="secondary">Prix</AppText>
                <AppText as="dd">{formatPrice(product.price)}</AppText>

                <AppText as="dt" variant="secondary">Miniature</AppText>
                <dd style={{ margin: 0, minWidth: 0 }}>
                  {/* noopener noreferrer : la page ouverte ne peut ni piloter cet onglet ni savoir d'où elle vient. */}
                  <a
                    href={product.thumbnail}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={product.thumbnail}
                    style={{ display: "block", maxWidth: 360, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                  >
                    {product.thumbnail}
                  </a>
                </dd>
              </dl>
            </AppSection>

            <AppSection title="Description">
              <AppText preserveLineBreaks>{product.description}</AppText>
            </AppSection>
          </AppStack>
        </div>
      </AppStack>

      <SavedToast show={query.saved === "1"} productId={product.id} productTitle={product.title} />
    </>
  );
}
