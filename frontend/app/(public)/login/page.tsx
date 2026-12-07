import type { Metadata } from "next";
import { Suspense } from "react";
import { AppAlertBanner, AppPageHeader, AppSection, AppStack, AppText } from "@/design-system";
import { login } from "@/actions/auth";
import { LoginButton } from "./LoginButton";

export const metadata: Metadata = { title: "Connexion" };

/**
 * Page de connexion (`/login?callbackUrl=…&error=…`, maquette 01).
 *
 * Elle ne contient PAS de champ e-mail ni mot de passe : le formulaire de la maquette est
 * servi par Keycloak (thème « atelier » ou « atelier-react »). Ici, un seul bouton qui lance
 * le flux OIDC, et l'affichage des erreurs de retour.
 *
 * Pourquoi ? Une application qui ne voit jamais le mot de passe ne peut pas le divulguer, le
 * journaliser par erreur, ni être la cible d'une attaque qui le capture. Et l'authentification
 * forte, le verrouillage après échecs ou la réinitialisation s'ajoutent dans Keycloak, sans
 * modifier l'application.
 */
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div style={{ width: "100%", maxWidth: 440 }}>
      <AppSection>
        <AppStack gap={2}>
          <AppPageHeader title="Connexion" subtitle="Accès réservé aux utilisateurs autorisés." />
          <Suspense fallback={null}>
            <LoginForm searchParams={searchParams} />
          </Suspense>
        </AppStack>
      </AppSection>
    </div>
  );
}

/** Messages des erreurs de retour. Volontairement génériques (maquette 01). */
const ERROR_MESSAGES: Record<string, { severity: "warning" | "error"; title: string }> = {
  SessionExpired: { severity: "warning", title: "Votre session a expiré. Reconnectez-vous pour continuer." },
  AccessDenied: { severity: "error", title: "Accès refusé." },
};
const UNAVAILABLE = { severity: "error" as const, title: "Service indisponible, réessayez plus tard." };

async function LoginForm({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const error = first(params.error);
  // Toute autre erreur d'Auth.js (Configuration, Verification…) : Keycloak injoignable ou mal
  // configuré. Le détail est dans les journaux du serveur, pas à l'écran.
  const banner = error ? (ERROR_MESSAGES[error] ?? UNAVAILABLE) : null;

  return (
    <AppStack gap={2}>
      {banner && <AppAlertBanner severity={banner.severity} title={banner.title} />}
      <form action={login}>
        {/* Rejoué tel quel ; nettoyé côté serveur (safeCallbackPath) avant toute redirection. */}
        <input type="hidden" name="callbackUrl" value={first(params.callbackUrl) ?? ""} />
        <LoginButton />
      </form>
      <AppText variant="caption">
        Vous allez être redirigé vers le service d&apos;authentification de l&apos;organisation.
      </AppText>
    </AppStack>
  );
}
