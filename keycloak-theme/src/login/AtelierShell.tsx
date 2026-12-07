import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import type { ReactNode } from "react";
import { AppTopBar, theme } from "@/design-system/core";
import "./fonts.css";

/**
 * Habillage commun : thème MUI du design system + barre supérieure de l'application.
 *
 * Même thème, mêmes composants que le frontend Next.js : la page de connexion est
 * visuellement identique à l'application. La seule différence technique : les polices
 * viennent de @fontsource (fichiers inclus dans le .jar) au lieu de next/font.
 */
export function AtelierShell({ children, homeHref }: { children: ReactNode; homeHref: string }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppTopBar homeHref={homeHref} />
      <main style={{ display: "flex", justifyContent: "center", padding: "64px 16px" }}>
        <div style={{ width: "100%", maxWidth: 440 }}>{children}</div>
      </main>
    </ThemeProvider>
  );
}
