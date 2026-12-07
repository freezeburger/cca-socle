"use client";

import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { AppButton } from "./AppButton";

export type AppStateViewProps =
  | { state: "loading"; lines?: number; label?: string }
  | { state: "empty" | "error"; title: string; message?: ReactNode; actionLabel?: string; onAction?: () => void };

/**
 * États alternatifs d'une zone de contenu (maquettes 02, 03, 05) : chargement, vide, erreur.
 *
 * Le type des props est une union discriminée sur `state` : TypeScript exige un `title` pour
 * les états « vide » et « erreur », mais pas pour le chargement. Impossible d'oublier le
 * message d'une erreur.
 *
 * @example
 * <AppStateView state="loading" lines={5} />
 * <AppStateView state="empty" title="Aucun produit ne correspond à « xyzzz »." actionLabel="Réinitialiser" onAction={reset} />
 * <AppStateView state="error" title="Impossible de charger les produits." actionLabel="Réessayer" onAction={retry} />
 */
export function AppStateView(props: AppStateViewProps) {
  if (props.state === "loading") {
    return (
      // aria-busy : indique aux technologies d'assistance que la zone est en cours de mise à jour.
      <Stack spacing={1.5} aria-busy="true" aria-label={props.label ?? "Chargement en cours"} sx={{ py: 2 }}>
        {Array.from({ length: props.lines ?? 3 }, (_, index) => (
          <Skeleton key={index} variant="rounded" height={40} />
        ))}
      </Stack>
    );
  }

  return (
    <Box
      role={props.state === "error" ? "alert" : "status"}
      sx={{ textAlign: "center", py: 6, px: 2, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "grey.100" }}
    >
      <Typography variant="h5" component="p" color={props.state === "error" ? "error" : "text.primary"}>
        {props.title}
      </Typography>
      {props.message && (
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          {props.message}
        </Typography>
      )}
      {props.actionLabel && props.onAction && (
        <Box sx={{ mt: 3 }}>
          <AppButton variant="secondary" onClick={props.onAction}>
            {props.actionLabel}
          </AppButton>
        </Box>
      )}
    </Box>
  );
}
