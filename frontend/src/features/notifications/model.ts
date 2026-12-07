/** Une notification de l'historique (maquette 05, modèle `AppNotification`). */
export type NotificationLevel = "info" | "success" | "warning" | "error";

export interface AppNotification {
  id: string;
  level: NotificationLevel;
  title: string;
  message: string;
  /** Date de création, en millisecondes. */
  createdAt: number;
  /** `null` = non lue. */
  readAt: number | null;
  /** Action contextuelle : naviguer vers le produit concerné, par exemple. */
  action?: { label: string; href: string };
}

export const LEVEL_LABELS: Record<NotificationLevel, string> = {
  info: "Info",
  success: "Succès",
  warning: "Avertissement",
  error: "Erreur",
};
