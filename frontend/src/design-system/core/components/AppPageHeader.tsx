import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export interface Breadcrumb {
  label: string;
  /** Absent pour le dernier élément (page courante). */
  href?: string;
}

export interface AppPageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumbs?: readonly Breadcrumb[];
  /** Boutons à droite du titre (« Modifier »…). */
  actions?: ReactNode;
}

/**
 * En-tête de page (maquettes 02 à 05) : fil d'Ariane, titre unique `<h1>`, sous-titre, actions.
 *
 * Pas de `"use client"` : aucune interactivité ici, ce composant peut être rendu par un
 * Server Component. Les liens du fil d'Ariane passent par `next/link` grâce au thème
 * (voir `ThemeRegistry`), sans que ce fichier dépende de Next.js.
 */
export function AppPageHeader({ title, subtitle, breadcrumbs, actions }: AppPageHeaderProps) {
  return (
    <Stack spacing={1} sx={{ mb: 3 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs aria-label="Fil d'Ariane">
          {breadcrumbs.map((crumb) =>
            crumb.href ? (
              <Link key={crumb.label} href={crumb.href} underline="hover" color="inherit">
                {crumb.label}
              </Link>
            ) : (
              <Typography key={crumb.label} color="text.primary" aria-current="page">
                {crumb.label}
              </Typography>
            ),
          )}
        </Breadcrumbs>
      )}
      <Stack direction="row" sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        <div>
          <Typography variant="h1">{title}</Typography>
          {subtitle && (
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </div>
        {actions && (
          <Stack direction="row" sx={{ gap: 1 }}>
            {actions}
          </Stack>
        )}
      </Stack>
    </Stack>
  );
}
