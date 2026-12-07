import { useState } from "react";
import {
  AppAlertBanner,
  AppButton,
  AppCheckbox,
  AppPageHeader,
  AppPasswordField,
  AppSection,
  AppStack,
  AppText,
  AppTextField,
} from "@/design-system/core";
import type { KcContext } from "../KcContext";
import { AtelierShell } from "../AtelierShell";

type LoginContext = Extract<KcContext, { pageId: "login.ftl" }>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailError(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "L'adresse e-mail est obligatoire.";
  if (!EMAIL.test(trimmed)) return "Format d'adresse e-mail invalide.";
  return undefined;
}

/**
 * Page de connexion (maquette 01), écrite avec les composants du design system.
 *
 * C'est un formulaire HTML classique : `method="post"` vers `url.loginAction`, avec les noms
 * de champs attendus par Keycloak (`username`, `password`, `rememberMe`, `credentialId`).
 * Le navigateur envoie le mot de passe DIRECTEMENT à Keycloak : ni React ni l'application
 * Next.js ne le manipulent. React n'apporte que le confort de saisie de la maquette.
 */
export default function Login({ kcContext }: { kcContext: LoginContext }) {
  const { url, realm, login, message, messagesPerField, auth, properties } = kcContext;

  const [email, setEmail] = useState(login.username ?? "");
  const [emailTouched, setEmailTouched] = useState(false);
  // Seulement « rempli ou non » : la valeur du mot de passe ne passe pas par l'état React.
  const [passwordFilled, setPasswordFilled] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const currentEmailError = emailError(email);
  const credentialsRejected = messagesPerField.existsError("username", "password");

  return (
    <AtelierShell homeHref={properties.ATELIER_APP_URL}>
      <AppSection>
        <AppStack gap={2}>
          <AppPageHeader title="Connexion" subtitle="Accès réservé aux utilisateurs autorisés." />

          {/* Bannière role=alert au-dessus des champs. Message générique : ne révèle pas si l'adresse existe. */}
          {credentialsRejected ? (
            <AppAlertBanner severity="error" title="Identifiant ou mot de passe incorrect.">
              Vérifiez vos informations puis réessayez.
            </AppAlertBanner>
          ) : (
            message &&
            message.type !== "success" && <AppAlertBanner severity={message.type === "warning" ? "warning" : message.type === "info" ? "info" : "error"} title={message.summary} />
          )}

          <form
            method="post"
            action={url.loginAction}
            noValidate
            onSubmit={(event) => {
              setEmailTouched(true);
              if (currentEmailError || !passwordFilled) {
                event.preventDefault();
                return;
              }
              setEmail(email.trim());
              setSubmitting(true); // « Connexion… », double envoi bloqué
            }}
          >
            <AppStack gap={2}>
              <AppTextField
                name="username"
                label="Adresse e-mail"
                type="email"
                inputMode="email"
                autoComplete="username"
                required
                autoFocus
                value={email}
                onChange={setEmail}
                onBlur={() => {
                  setEmail((value) => value.trim());
                  setEmailTouched(true);
                }}
                error={emailTouched ? currentEmailError : undefined}
              />
              <AppPasswordField name="password" label="Mot de passe" required onFilledChange={setPasswordFilled} />
              {realm.rememberMe && (
                <AppCheckbox name="rememberMe" label="Rester connecté sur cet appareil" defaultChecked={Boolean(login.rememberMe)} />
              )}
              <input type="hidden" name="credentialId" value={auth.selectedCredential ?? ""} />
              <AppButton
                type="submit"
                fullWidth
                loading={submitting}
                loadingLabel="Connexion…"
                disabled={Boolean(currentEmailError) || !passwordFilled}
              >
                Se connecter
              </AppButton>
              <AppText variant="caption">* champ obligatoire</AppText>
            </AppStack>
          </form>
        </AppStack>
      </AppSection>
    </AtelierShell>
  );
}
