"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { colors, fonts } from "../tokens";

export interface AppTopBarProps {
  /** Nom de l'application affiché à côté du logo. */
  appName?: string;
  /** Zone de droite : menu utilisateur (« M. Laurent · Déconnexion », branche secure). */
  endSlot?: ReactNode;
  /** Cible du lien « Atelier » (accueil). « / » dans l'application ; l'adresse de l'application dans le thème Keycloak. */
  homeHref?: string;
}

/**
 * Barre supérieure (gabarit des maquettes 02 à 05).
 *
 * Le logo est un emplacement réservé « [LOGO] » : le socle n'embarque aucun logo réel.
 * Le liseré vert vif en bas reprend un accent décoratif de la charte (couleur non utilisée
 * pour du texte, faute de contraste suffisant).
 */
export function AppTopBar({ appName = "Atelier", endSlot, homeHref = "/" }: AppTopBarProps) {
  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{ borderBottom: `4px solid ${colors.green.lime}`, zIndex: (theme) => theme.zIndex.drawer + 1 }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <Link href={homeHref} underline="none" color="inherit" sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            aria-hidden="true"
            sx={{
              border: 2,
              borderColor: "primary.dark",
              borderRadius: 1,
              px: 1,
              fontFamily: fonts.condensed,
              fontWeight: 700,
              color: "primary.dark",
            }}
          >
            [LOGO]
          </Box>
          <Typography component="span" variant="h4" color="primary.dark">
            {appName}
          </Typography>
        </Link>
        <Box sx={{ flexGrow: 1 }} />
        {endSlot}
      </Toolbar>
    </AppBar>
  );
}
