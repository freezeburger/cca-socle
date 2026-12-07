"use client";

import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import type { ReactNode, Ref } from "react";

export interface AppAlertBannerProps {
  severity?: "error" | "warning" | "info" | "success";
  title?: string;
  children?: ReactNode;
  /**
   * Référence vers la bannière, pour lui donner le focus (maquette 01 : après un échec de
   * connexion, « le focus est placé sur la bannière d'erreur » ; maquette 04 : résumé
   * d'erreurs focalisable à la soumission).
   */
  ref?: Ref<HTMLDivElement>;
  /** Action à droite (bouton « Réessayer »…). */
  action?: ReactNode;
}

/**
 * Bannière de message globale (erreur, avertissement, information, succès).
 *
 * - `role="alert"` : un lecteur d'écran annonce le message dès son apparition, sans que
 *   l'utilisateur ait à le chercher.
 * - `tabIndex={-1}` : la bannière n'est pas dans l'ordre de tabulation, mais elle peut recevoir
 *   le focus par programme (`ref.current.focus()`).
 *
 * En React 19, `ref` est une prop comme une autre : plus besoin de `forwardRef`.
 */
export function AppAlertBanner({ severity = "error", title, children, ref, action }: AppAlertBannerProps) {
  return (
    <Alert ref={ref} severity={severity} role="alert" tabIndex={-1} action={action} variant="outlined">
      {title && <AlertTitle>{title}</AlertTitle>}
      {children}
    </Alert>
  );
}
