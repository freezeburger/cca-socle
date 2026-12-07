import { Suspense } from "react";
import { QueryProvider } from "@/features/query/QueryProvider";
import { AppNavigation } from "./AppNavigation";
import { UserMenu } from "./UserMenu";

/**
 * Gabarit des pages applicatives (groupe de routes `(app)`).
 *
 * Un dossier entre parenthèses est un « groupe de routes » : il organise les fichiers sans
 * apparaître dans l'URL. `app/(app)/products/page.tsx` répond donc sur `/products`.
 *
 * Le layout persiste d'une page à l'autre : naviguer de `/products` à `/products/12` ne
 * recrée ni la barre supérieure ni le menu latéral, seul le contenu change. C'est aussi ce qui
 * permet au cache TanStack Query (`QueryProvider`) de survivre aux navigations.
 *
 * Ce layout est un Server Component ; il compose des Client Components (`QueryProvider`,
 * `AppNavigation`) et leur passe des Server Components en `children` ou en props
 * (`userSlot` : le menu utilisateur, qui lit la session sur le serveur).
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <QueryProvider>
      <AppNavigation
        userSlot={
          <Suspense fallback={null}>
            <UserMenu />
          </Suspense>
        }
      >
        {children}
      </AppNavigation>
    </QueryProvider>
  );
}
