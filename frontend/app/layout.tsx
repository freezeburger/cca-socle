import type { Metadata } from "next";
import { ThemeRegistry, fontVariables } from "@/design-system";

/**
 * Layout racine : le seul fichier qui produit les balises <html> et <body>.
 *
 * Il ne contient que ce qui concerne TOUTES les pages :
 * - les variables de police (`fontVariables`) posées sur <html> ;
 * - le fournisseur du design system (`ThemeRegistry`), qui rend le thème MUI disponible
 *   partout et insère les styles dans le HTML rendu côté serveur.
 *
 * Le gabarit applicatif (barre supérieure, menu latéral) est porté par le groupe de routes
 * `(app)` : les pages qui n'en veulent pas (la future page de connexion, dans le groupe
 * `(public)`) peuvent s'en passer.
 */
export const metadata: Metadata = {
  title: {
    default: "Atelier — Produits",
    // Chaque page peut définir son titre ; il est inséré à la place de %s (maquette 03 :
    // « {titre} — Produits »).
    template: "%s — Produits",
  },
  description: "Socle de formation Next.js / Spring Boot",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={fontVariables}>
      <body>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
