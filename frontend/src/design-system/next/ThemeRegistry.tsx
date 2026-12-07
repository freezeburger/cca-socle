"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import NextLink from "next/link";
import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { theme as baseTheme } from "../core/theme";

/**
 * Adaptateur `next/link` pour MUI : MUI passe `href` ; on le transmet à `next/link`, qui gère
 * la navigation côté client (sans rechargement complet) et le préchargement des pages.
 */
const LinkBehavior = forwardRef<HTMLAnchorElement, ComponentProps<typeof NextLink>>(function LinkBehavior(props, ref) {
  return <NextLink ref={ref} {...props} />;
});

/**
 * Thème final de l'application : le thème du cœur + le branchement des liens sur Next.js.
 * Tout composant MUI qui reçoit un `href` (Button, Link, ListItemButton…) navigue alors via
 * `next/link`, sans que les composants du cœur importent quoi que ce soit de Next.js.
 */
const theme = createTheme(baseTheme, {
  components: {
    MuiLink: { defaultProps: { component: LinkBehavior } },
    MuiButtonBase: { defaultProps: { LinkComponent: LinkBehavior } },
  },
});

/**
 * Fournisseur du design system, placé une seule fois dans le layout racine.
 *
 * Pourquoi un composant dédié ?
 * MUI génère ses styles à l'exécution (CSS-in-JS, bibliothèque Emotion). Avec le rendu
 * serveur, ces styles doivent être insérés dans le HTML envoyé, sinon la page s'afficherait
 * d'abord sans style puis « sauterait » à l'hydratation. `AppRouterCacheProvider` collecte
 * les styles produits pendant le rendu serveur et les injecte dans le <head>.
 *
 * `CssBaseline` normalise les styles de base du navigateur (marges du body, police…).
 *
 * C'est un Client Component (contexte React), mais ses `children` peuvent rester des Server
 * Components : ils sont rendus sur le serveur puis simplement placés à l'intérieur.
 */
export function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
