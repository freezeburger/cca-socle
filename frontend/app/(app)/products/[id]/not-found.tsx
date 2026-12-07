import { AppButton, AppPageHeader, AppStateView } from "@/design-system";

/**
 * Affiché quand la fiche appelle `notFound()` (identifiant inconnu ou invalide).
 *
 * Statut HTTP : la page est envoyée en streaming, l'en-tête 200 est donc déjà parti quand
 * `notFound()` s'exécute. Next.js ajoute alors `<meta name="robots" content="noindex">` pour
 * que les moteurs de recherche n'indexent pas cette page. Une adresse demandée hors streaming
 * (par exemple un lien direct vers une route sans <Suspense>) reçoit, elle, un vrai 404.
 *
 * Ce fichier est un Server Component sans données : `AppStateView` n'y reçoit donc pas
 * d'`onAction` (une fonction ne traverse pas la frontière serveur → client). L'action est un
 * simple lien.
 */
export default function ProductNotFound() {
  return (
    <>
      <AppPageHeader breadcrumbs={[{ label: "Produits", href: "/products" }, { label: "Introuvable" }]} title="Produit introuvable" />
      <AppStateView
        state="empty"
        title="Ce produit n'existe pas ou a été supprimé."
        message="Vérifiez l'adresse, ou retrouvez le produit depuis la liste."
      />
      <div style={{ marginTop: 16 }}>
        <AppButton href="/products">Retour à la liste</AppButton>
      </div>
    </>
  );
}
