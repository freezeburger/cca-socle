import { AppButton, AppPageHeader } from "@/design-system";

/**
 * Page d'accueil (`/`), héritière de `MainPage` (session 1).
 *
 * Aucune donnée, aucun état : Server Component entièrement prérendu au build. Le navigateur
 * reçoit du HTML prêt à afficher.
 */
export default function HomePage() {
  return (
    <>
      <AppPageHeader
        title="Bienvenue dans l'atelier"
        subtitle="Socle Next.js / Spring Boot : catalogue de produits, du serveur à l'écran."
      />
      <AppButton href="/products">Voir les produits</AppButton>
    </>
  );
}
