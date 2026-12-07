import { AppStateView } from "@/design-system";

/**
 * Affiché IMMÉDIATEMENT lors d'une navigation vers une page de `/products/...`, pendant que le
 * serveur prépare la nouvelle page.
 *
 * `loading.tsx` est un raccourci : Next.js enveloppe la page dans
 * `<Suspense fallback={<Loading />}>`. Les pages ajoutent ensuite leurs propres <Suspense>,
 * plus fins (en-tête affiché, tableau en attente).
 */
export default function ProductsLoading() {
  return <AppStateView state="loading" lines={8} label="Chargement" />;
}
