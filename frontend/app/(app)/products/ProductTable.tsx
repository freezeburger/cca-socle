"use client";

import { useRouter } from "next/navigation";
import { AppButton, AppDataTable, AppImage, AppStateView, type AppDataTableColumn } from "@/design-system";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types";

/**
 * Colonnes du tableau produits (maquette 02).
 *
 * Défini dans un Client Component car les colonnes contiennent des fonctions `render` : une
 * fonction ne peut pas être transmise d'un Server Component à un Client Component. Le Server
 * Component (la page) transmet seulement les données — un tableau de produits, sérialisable.
 */
const COLUMNS: readonly AppDataTableColumn<Product>[] = [
  {
    key: "thumbnail",
    header: "",
    width: 52,
    render: (product) => <AppImage src={product.thumbnail} alt={product.title} width={36} height={36} fallbackLabel="—" />,
  },
  { key: "id", header: "ID", width: 60, render: (product) => product.id },
  { key: "title", header: "Titre", render: (product) => product.title },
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
  { key: "price", header: "Prix", align: "right", render: (product) => formatPrice(product.price) },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    render: (product) => (
      // stopPropagation : un clic sur un bouton ne doit pas déclencher aussi le clic sur la ligne.
      <span onClick={(event) => event.stopPropagation()} style={{ display: "inline-flex", gap: 4 }}>
        <AppButton variant="text" href={`/products/${product.id}`}>
          Voir
        </AppButton>
      </span>
    ),
  },
];

export interface ProductTableProps {
  products: readonly Product[];
}

/**
 * Tableau des produits : branche les données reçues du serveur sur `AppDataTable`.
 * Un clic sur une ligne ouvre la fiche du produit (équivalent du bouton « Voir »).
 */
export function ProductTable({ products }: ProductTableProps) {
  const router = useRouter();

  return (
    <AppDataTable
      caption="Liste des produits"
      columns={COLUMNS}
      rows={products}
      getRowId={(product) => product.id}
      onRowClick={(product) => router.push(`/products/${product.id}`)}
      emptyState={<AppStateView state="empty" title="Aucun produit dans le catalogue." />}
    />
  );
}
