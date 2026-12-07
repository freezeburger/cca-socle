/**
 * Page d'accueil (`/`), reprise de `MainPage` (session 1).
 *
 * Aucune donnée, aucune interactivité : Server Component entièrement prérendu au build.
 * Le navigateur reçoit du HTML prêt à afficher, sans JavaScript propre à cette page.
 */
export default function HomePage() {
  return (
    <main>
      <p>This is the main content of the app.</p>
    </main>
  );
}
