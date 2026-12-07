import { Suspense } from "react";
import { AppShell, type SidebarItem } from "@/design-system";
import { UserMenu } from "./UserMenu";

/** Entrées du menu latéral (maquettes 02 à 05). */
const NAV_ITEMS: readonly SidebarItem[] = [
  { label: "Produits", href: "/products" },
  { label: "Design system", href: "/design-system" },
];

/**
 * Gabarit des pages applicatives (groupe de routes `(app)`).
 *
 * Un dossier entre parenthèses est un « groupe de routes » : il organise les fichiers sans
 * apparaître dans l'URL. `app/(app)/products/page.tsx` répond donc sur `/products`.
 *
 * Le layout persiste d'une page à l'autre : naviguer de `/products` à `/products/12` ne
 * recrée ni la barre supérieure ni le menu latéral, seul le contenu change.
 *
 * Ce layout est un Server Component ; `AppShell` est un Client Component (il lit l'URL
 * courante pour surligner l'entrée de menu active). Un Server Component peut afficher un
 * Client Component et lui passer des Server Components en `children`, ou en props
 * (`userSlot`) : c'est le cas du menu utilisateur, qui lit la session sur le serveur.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      navItems={NAV_ITEMS}
      userSlot={
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
