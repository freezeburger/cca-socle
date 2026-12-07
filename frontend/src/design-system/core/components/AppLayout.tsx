import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export interface AppStackProps {
  children: ReactNode;
  /** `row` : éléments côte à côte ; `column` (défaut) : les uns sous les autres. */
  direction?: "row" | "column";
  /** Espacement entre les éléments, en unités du thème (1 = 8 px). */
  gap?: number;
  /** Passage à la ligne si la largeur manque (barres de filtres). */
  wrap?: boolean;
  align?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
  justify?: "flex-start" | "center" | "flex-end" | "space-between";
}

/**
 * Empilement d'éléments avec un espacement régulier (flexbox), pour composer les pages
 * sans écrire de CSS ni importer MUI.
 */
export function AppStack({ children, direction = "column", gap = 2, wrap, align, justify }: AppStackProps) {
  return (
    // MUI 9 : les propriétés de mise en page passent par `sx` (plus de « system props »).
    <Stack direction={direction} sx={{ gap, flexWrap: wrap ? "wrap" : undefined, alignItems: align, justifyContent: justify }}>
      {children}
    </Stack>
  );
}

export interface AppSectionProps {
  /** Titre de la section (sur-titre en majuscules, comme « INFORMATIONS » en maquette 03). */
  title?: string;
  children: ReactNode;
}

/** Encart bordé regroupant un bloc de contenu (fiche produit, formulaire, vitrine…). */
export function AppSection({ title, children }: AppSectionProps) {
  return (
    <Paper component="section" variant="outlined" sx={{ p: 3, borderRadius: 2.5 }}>
      {title && (
        <Typography variant="overline" component="h2" color="primary.dark" sx={{ display: "block", mb: 2, fontSize: "0.95rem" }}>
          {title}
        </Typography>
      )}
      {children}
    </Paper>
  );
}

export interface AppTextProps {
  children: ReactNode;
  /** `body` : texte courant ; `secondary` : texte grisé ; `caption` : petite mention ; `label` : libellé de champ. */
  variant?: "body" | "secondary" | "caption" | "label";
  /** Conserve les retours à la ligne du texte (maquette 03 : description). */
  preserveLineBreaks?: boolean;
  /** Balise HTML produite (par défaut <p>, ou <span> pour un libellé). */
  as?: "p" | "span" | "div" | "dt" | "dd";
}

const TEXT_VARIANTS = {
  body: { variant: "body1", color: "text.primary" },
  secondary: { variant: "body2", color: "text.secondary" },
  caption: { variant: "caption", color: "text.secondary" },
  label: { variant: "overline", color: "text.secondary" },
} as const;

/** Texte typé du design system (police, taille et couleur issues du thème). */
export function AppText({ children, variant = "body", preserveLineBreaks, as }: AppTextProps) {
  const props = TEXT_VARIANTS[variant];
  return (
    <Typography
      variant={props.variant}
      color={props.color}
      component={as ?? (variant === "label" ? "span" : "p")}
      sx={{ whiteSpace: preserveLineBreaks ? "pre-line" : undefined, display: variant === "label" ? "block" : undefined }}
    >
      {children}
    </Typography>
  );
}
