import { AppButton, AppStack, AppText } from "@/design-system";
import { logout } from "@/actions/auth";
import { auth } from "@/lib/auth/auth";
import { canEditProducts } from "@/lib/auth/roles";

/**
 * Zone utilisateur de la barre supérieure : nom, profil, bouton « Déconnexion ».
 *
 * Server Component asynchrone : il lit la session sur le serveur, aucun appel depuis le
 * navigateur. Il est affiché dans un <Suspense> (voir le layout) : la session n'est connue
 * qu'à la requête, la barre supérieure, elle, est prérendue.
 *
 * Le bouton est un vrai formulaire dont l'action est une Server Action : la déconnexion
 * fonctionne même avant le chargement du JavaScript.
 */
export async function UserMenu() {
  const session = await auth();
  if (!session?.user) return null;

  return (
    <AppStack direction="row" gap={2} align="center">
      <div style={{ textAlign: "right" }}>
        <AppText as="div">{session.user.name ?? session.user.email}</AppText>
        <AppText as="div" variant="caption">
          {canEditProducts(session) ? "Éditeur" : "Lecture seule"}
        </AppText>
      </div>
      <form action={logout}>
        <AppButton type="submit" variant="secondary">
          Déconnexion
        </AppButton>
      </form>
    </AppStack>
  );
}
