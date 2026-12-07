"use client";

import { useRouter } from "next/navigation";
import { AppButton, AppDataTable, AppImage, AppStateView, type AppDataTableColumn, type SortDirection } from "@/design-system";
import { formatPrice } from "@/lib/format";
import { toQueryString, type ProductSearch, type ProductSortValue } from "@/features/products/search-params";
import { useProductSearchNavigation } from "@/features/products/useProductSearchNavigation";
import type { Product } from "@/types";

/**
 * Colonnes du tableau produits (maquette 02).
 *
 * Défini dans un Client Component car les colonnes contiennent des fonctions `render` : une
 * fonction ne peut pas être transmise d'un Server Component à un Client Component. Le Server
 * Component (la page) transmet seulement les données — un tableau de produits, sérialisable.
 *
 * `detailHref` est fourni par le composant : le lien « Voir » emporte la recherche courante
 * (`from`) pour que le bouton « Retour à la liste » de la fiche la restaure.
 */
function columns(detailHref: (product: Product) => string): readonly AppDataTableColumn<Product>[] {
  return [
    {
      key: "thumbnail",
      header: "",
      width: 52,
      render: (product) => <AppImage src={product.thumbnail} alt={product.title} width={36} height={36} fallbackLabel="—" />,
    },
    { key: "id", header: "ID", width: 60, render: (product) => product.id },
    { key: "title", header: "Titre", sortable: true, render: (product) => product.title },
    {
      key: "description",
      header: "Description",
      // Tronquée sur une ligne, texte complet en infobulle (attribut title).
      render: (product) => (
        <span
          title={product.description}
          style={{ display: "block", maxWidth: 380, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {product.description}
        </span>
      ),
    },
    { key: "price", header: "Prix", align: "right", sortable: true, render: (product) => formatPrice(product.price) },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (product) => (
        // stopPropagation : un clic sur un bouton ne doit pas déclencher aussi le clic sur la ligne.
        <span onClick={(event) => event.stopPropagation()} style={{ display: "inline-flex", gap: 4 }}>
          <AppButton variant="text" href={detailHref(product)}>
            Voir
          </AppButton>
        </span>
      ),
    },
  ];
}

/** Tri de l'URL (`price,asc`) → tri affiché dans l'en-tête du tableau. */
function tableSort(sort: ProductSortValue): { key: string; direction: SortDirection } | undefined {
  if (sort === "relevance") return undefined;
  const [key, direction] = sort.split(",") as [string, SortDirection];
  return { key, direction };
}

/** Clic sur un en-tête : croissant d'abord, puis décroissant si la colonne est déjà triée ainsi. */
function nextSort(current: ProductSortValue, key: string): ProductSortValue {
  return (current === `${key},asc` ? `${key},desc` : `${key},asc`) as ProductSortValue;
}

export interface ProductTableProps {
  products: readonly Product[];
  search: ProductSearch;
}

/**
 * Tableau des produits : branche les données reçues du serveur sur `AppDataTable`.
 * Un clic sur une ligne ouvre la fiche du produit (équivalent du bouton « Voir »).
 */
export function ProductTable({ products, search }: ProductTableProps) {
  const router = useRouter();
  const { update, reset } = useProductSearchNavigation(search);

  const from = toQueryString(search);
  const detailHref = (product: Product) =>
    from ? `/products/${product.id}?from=${encodeURIComponent(from)}` : `/products/${product.id}`;

  return (
    <AppDataTable
      caption="Liste des produits"
      columns={columns(detailHref)}
      rows={products}
      getRowId={(product) => product.id}
      sort={tableSort(search.sort)}
      onSortChange={(key) => update({ sort: nextSort(search.sort, key) })}
      onRowClick={(product) => router.push(detailHref(product))}
      emptyState={
        search.q ? (
          <AppStateView
            state="empty"
            title={`Aucun produit ne correspond à « ${search.q} ».`}
            message="Vérifiez l'orthographe ou essayez un terme plus court."
            actionLabel="Réinitialiser la recherche"
            onAction={reset}
          />
        ) : (
          <AppStateView state="empty" title="Aucun produit dans le catalogue." />
        )
      }
    />
  );
}
