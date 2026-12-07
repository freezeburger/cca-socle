import { MountStamp } from "./MountStamp";

/**
 * Template de la rubrique Produits : comme un layout, mais RECRÉÉ à chaque navigation.
 *
 * Cas d'usage : animation d'entrée de page, compteur de vues, réinitialiser un état à chaque
 * page. La plupart du temps, un layout suffit.
 */
export default function ProductsTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div style={{ marginTop: 32 }}>
        <MountStamp label="Template" />
      </div>
    </>
  );
}
