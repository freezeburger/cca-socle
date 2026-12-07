"use client";

import Button from "@mui/material/Button";
import type { ReactNode } from "react";
import type { PropsWithVariant } from "@/types";

/**
 * Variantes métier du bouton. `primary` et `secondary` reprennent la signature du `Button`
 * de la session 1 (`PropsWithVariant`) ; `text` et `danger` complètent les besoins des maquettes.
 */
export type AppButtonVariant = NonNullable<PropsWithVariant["variant"]> | "text" | "danger";

export interface AppButtonProps {
  children: ReactNode;
  /** `primary` (plein, vert foncé), `secondary` (contour), `text` (lien), `danger` (suppression). */
  variant?: AppButtonVariant;
  /**
   * Affiche un indicateur de chargement, désactive le bouton (pas de double clic) et remplace
   * le libellé par `loadingLabel` s'il est fourni (« Connexion… », « Enregistrement… »).
   */
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  /** `submit` pour soumettre un formulaire (clic ou touche Entrée). */
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  /** Transforme le bouton en lien de navigation (rendu par `next/link` via le thème). */
  href?: string;
  startIcon?: ReactNode;
  fullWidth?: boolean;
}

/** Correspondance variante métier → (variant, color) de MUI. */
const MUI_PROPS = {
  primary: { variant: "contained", color: "primary" },
  secondary: { variant: "outlined", color: "primary" },
  text: { variant: "text", color: "primary" },
  danger: { variant: "outlined", color: "error" },
} as const;

/**
 * Bouton du design system : héritier du `Button` de la session 1.
 *
 * Pourquoi encapsuler le `Button` de MUI au lieu de l'utiliser directement ?
 * - l'application ne connaît qu'un vocabulaire métier (`primary`, `danger`…) au lieu des
 *   dizaines de combinaisons possibles de MUI : l'apparence reste cohérente partout ;
 * - changer de bibliothèque UI ne toucherait que ce fichier, pas les pages.
 *
 * @example
 * <AppButton type="submit" loading={pending} loadingLabel="Enregistrement…">Enregistrer</AppButton>
 * <AppButton variant="secondary" href="/products">Retour</AppButton>
 */
export function AppButton({
  children,
  variant = "primary",
  loading = false,
  loadingLabel,
  disabled,
  type = "button",
  onClick,
  href,
  startIcon,
  fullWidth,
}: AppButtonProps) {
  return (
    <Button
      {...MUI_PROPS[variant]}
      type={href ? undefined : type}
      loading={loading}
      loadingPosition={loadingLabel ? "start" : "center"}
      disabled={disabled}
      onClick={onClick}
      href={href}
      startIcon={startIcon}
      fullWidth={fullWidth}
    >
      {loading && loadingLabel ? loadingLabel : children}
    </Button>
  );
}
