import { MountStamp } from "./MountStamp";

/**
 * Layout de la rubrique Produits : enveloppe la liste, les fiches et les formulaires.
 *
 * Un layout est CONSERVÉ lors des navigations entre ses pages enfants : il n'est pas recréé,
 * son état (champ saisi, défilement, minuterie…) survit. Comparer avec `template.tsx`.
 *
 * Ici il n'ajoute qu'un repère de démonstration ; dans un vrai projet on y placerait des
 * onglets de rubrique, un fournisseur de contexte propre aux produits, etc.
 */
export default function ProductsLayout({ children }: LayoutProps<"/products">) {
  return (
    <>
      {children}
      <div style={{ marginTop: 32, display: "flex", gap: 16 }}>
        <MountStamp label="Layout" />
      </div>
    </>
  );
}
