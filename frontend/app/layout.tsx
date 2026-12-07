import type { Metadata } from "next";

/**
 * Layout racine : le seul fichier qui produit les balises <html> et <body>.
 *
 * Il reste volontairement minimal. Le gabarit applicatif (en-tête, menu, pied de page) est
 * porté par le groupe de routes `(app)` : les pages qui n'en veulent pas (la future page de
 * connexion, dans le groupe `(public)`) peuvent ainsi s'en passer.
 */
export const metadata: Metadata = {
  title: {
    default: "Atelier — Produits",
    // Chaque page peut définir son titre ; il est inséré à la place de %s.
    template: "%s — Produits",
  },
  description: "Socle de formation Next.js / Spring Boot",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
