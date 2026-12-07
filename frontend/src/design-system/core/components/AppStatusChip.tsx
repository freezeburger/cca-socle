import Chip from "@mui/material/Chip";

export type NotificationLevel = "info" | "success" | "warning" | "error";

/** Libellés de la maquette 05 : le niveau est toujours écrit, jamais signalé par la seule couleur. */
const LABELS: Record<NotificationLevel, string> = {
  info: "Info",
  success: "Succès",
  warning: "Avert.",
  error: "Erreur",
};

export interface AppStatusChipProps {
  level: NotificationLevel;
}

/**
 * Pastille de niveau (maquette 05).
 *
 * Règle d'accessibilité : une information portée uniquement par la couleur est perdue pour
 * les personnes daltoniennes et pour les lecteurs d'écran. La couleur accompagne ici un texte.
 */
export function AppStatusChip({ level }: AppStatusChipProps) {
  return <Chip label={LABELS[level]} color={level} size="small" variant="outlined" />;
}
