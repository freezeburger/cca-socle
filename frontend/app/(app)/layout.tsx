import Link from "next/link";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

/**
 * Gabarit des pages applicatives (groupe de routes `(app)`).
 *
 * Un dossier entre parenthèses est un « groupe de routes » : il organise les fichiers sans
 * apparaître dans l'URL. `app/(app)/products/page.tsx` répond donc sur `/products`.
 *
 * Ce layout est un Server Component : il ne contient aucune interactivité lui-même.
 * `Header` et `Footer` sont des Client Components (horloges) : on peut les placer dans un
 * Server Component, l'inverse (importer un Server Component dans un Client Component) n'étant
 * pas possible.
 *
 * Le layout persiste d'une page à l'autre : naviguer de `/` à `/products` ne le recrée pas,
 * les horloges continuent sans se réinitialiser.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <nav>
        {/* <Link> remplace <NavLink> de react-router : navigation côté client, avec préchargement. */}
        <Link href="/">Home</Link> <Link href="/products">Products</Link>
      </nav>
      {children}
      <Footer />
    </>
  );
}
