"use client";

import { useFormStatus } from "react-dom";
import { AppButton } from "@/design-system";

/**
 * Bouton « Se connecter » : « Connexion… » et désactivé pendant l'envoi (maquette 01,
 * double clic bloqué). `useFormStatus` lit l'état du <form> parent, sans état à gérer soi-même.
 */
export function LoginButton() {
  const { pending } = useFormStatus();
  return (
    <AppButton type="submit" loading={pending} loadingLabel="Connexion…" fullWidth>
      Se connecter
    </AppButton>
  );
}
