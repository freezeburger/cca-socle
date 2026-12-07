"use client";

import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { useId } from "react";
import { AppButton } from "./AppButton";

export interface AppConfirmDialogProps {
  open: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** Action risquée (quitter sans enregistrer, supprimer) : bouton de confirmation en rouge. */
  destructive?: boolean;
}

/**
 * Boîte de confirmation (maquette 04 : « Quitter sans enregistrer ? »).
 *
 * MUI gère l'accessibilité d'une fenêtre modale : le focus est piégé dans la boîte tant
 * qu'elle est ouverte, Échap la ferme, et le focus revient ensuite à l'élément d'origine.
 * Le bouton par défaut (focus initial) est l'option sûre : « Rester sur la page ».
 */
export function AppConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = "Annuler",
  onConfirm,
  onCancel,
  destructive,
}: AppConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Dialog open={open} onClose={onCancel} aria-labelledby={titleId} aria-describedby={message ? descriptionId : undefined}>
      <DialogTitle id={titleId}>{title}</DialogTitle>
      {message && (
        <DialogContent>
          <DialogContentText id={descriptionId}>{message}</DialogContentText>
        </DialogContent>
      )}
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <AppButton variant="primary" onClick={onCancel}>
          {cancelLabel}
        </AppButton>
        <AppButton variant={destructive ? "danger" : "secondary"} onClick={onConfirm}>
          {confirmLabel}
        </AppButton>
      </DialogActions>
    </Dialog>
  );
}
