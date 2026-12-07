"use client";

import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";

export interface AppToastProps {
  open: boolean;
  message: string;
  severity?: "success" | "error" | "info" | "warning";
  onClose: () => void;
  /** Action dans le toast (maquette 05 : « Annuler » pendant 5 s après une suppression). */
  action?: { label: string; onClick: () => void };
  /** Durée d'affichage en millisecondes (5 s par défaut). */
  autoHideDuration?: number;
}

/**
 * Message temporaire (« Produit enregistré », « Identifiant copié »… — maquettes 03, 04, 05).
 *
 * Contrairement à `AppAlertBanner`, le toast disparaît seul : à réserver aux confirmations,
 * jamais aux erreurs qui demandent une action de l'utilisateur.
 */
export function AppToast({ open, message, severity = "success", onClose, action, autoHideDuration = 5000 }: AppToastProps) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      // Un clic ailleurs ne ferme pas le toast : seul le délai ou le bouton le ferment.
      onClose={(_, reason) => reason !== "clickaway" && onClose()}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    >
      <Alert
        severity={severity}
        variant="filled"
        onClose={onClose}
        action={
          action ? (
            <Button color="inherit" size="small" onClick={action.onClick}>
              {action.label}
            </Button>
          ) : undefined
        }
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
