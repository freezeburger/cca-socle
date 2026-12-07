"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AppButton,
  AppSection,
  AppSelect,
  AppStack,
  AppStateView,
  AppStatusChip,
  AppText,
  AppToast,
} from "@/design-system";
import { LEVEL_LABELS, type AppNotification, type NotificationLevel } from "@/features/notifications/model";
import { markAllRead, notifications$, notify, remove, setRead, unreadCount } from "@/features/notifications/store";
import { useObservable } from "@/features/observable/useObservable";

/**
 * `useSearchParams()` / `usePathname()` sont typés « peut-être null » dès que le projet contient
 * un dossier `pages/` (ils renvoient null sous le Page Router). Ici, toujours App Router : les
 * valeurs de repli ne servent qu'au typage.
 */
const EMPTY_PARAMS = new URLSearchParams();

const PAGE = 20;
type StatusFilter = "all" | "unread" | "read";
type LevelFilter = "all" | NotificationLevel;

const LEVEL_OPTIONS: readonly { value: LevelFilter; label: string }[] = [
  { value: "all", label: "Tous les niveaux" },
  ...(Object.keys(LEVEL_LABELS) as NotificationLevel[]).map((level) => ({ value: level, label: LEVEL_LABELS[level] })),
];

/**
 * Centre de notifications (maquette 05). Deuxième observateur de `notifications$`.
 *
 * Filtres dans l'URL (partageables) ; liste triée du plus récent au plus ancien, groupée
 * (Aujourd'hui / Hier / Plus ancien) ; lu / non lu ; suppression annulable 5 s ; « Charger
 * plus » par 20.
 */
export function NotificationCenter() {
  const all = useObservable(notifications$, []);
  const searchParams = useSearchParams() ?? EMPTY_PARAMS;
  const pathname = usePathname() ?? "/";
  const status = (["unread", "read"].includes(searchParams.get("status") ?? "") ? searchParams.get("status") : "all") as StatusFilter;
  const level = (Object.keys(LEVEL_LABELS).includes(searchParams.get("level") ?? "") ? searchParams.get("level") : "all") as LevelFilter;
  const [visible, setVisible] = useState(PAGE);
  const [undo, setUndo] = useState<(() => void) | null>(null);

  const setFilter = (name: "status" | "level", value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === "all") params.delete(name);
    else params.set(name, value);
    window.history.replaceState(null, "", params.size ? `${pathname}?${params}` : pathname);
    setVisible(PAGE);
  };

  const unread = unreadCount(all);
  const filtered = all
    .filter((n) => status === "all" || (status === "unread" ? n.readAt === null : n.readAt !== null))
    .filter((n) => level === "all" || n.level === level);
  const shown = filtered.slice(0, visible);

  return (
    <AppStack gap={3}>
      <AppStack direction="row" justify="space-between" align="center" wrap>
        <div aria-live="polite">
          <AppText variant="secondary">
            {unread} non lue{unread > 1 ? "s" : ""} sur {all.length}
          </AppText>
        </div>
        <AppStack direction="row" gap={1} wrap>
          <AppButton variant="text" onClick={emitDemo}>
            Émettre une notification de test
          </AppButton>
          <AppButton variant="secondary" onClick={markAllRead} disabled={unread === 0}>
            Tout marquer comme lu
          </AppButton>
        </AppStack>
      </AppStack>

      <AppStack direction="row" gap={2} wrap align="center">
        <AppSelect
          label="Statut"
          value={status}
          minWidth={200}
          options={[
            { value: "all", label: `Toutes (${all.length})` },
            { value: "unread", label: `Non lues (${unread})` },
            { value: "read", label: `Lues (${all.length - unread})` },
          ]}
          onChange={(value) => setFilter("status", value)}
        />
        <AppSelect label="Niveau" value={level} options={LEVEL_OPTIONS} onChange={(value) => setFilter("level", value)} />
      </AppStack>

      {shown.length === 0 ? (
        <AppStateView
          state="empty"
          title={status === "unread" ? "Aucune notification non lue." : "Aucune notification."}
          message={all.length === 0 ? "Les enregistrements de produits (réussis ou non) apparaîtront ici." : undefined}
          actionLabel={status !== "all" || level !== "all" ? "Afficher toutes les notifications" : undefined}
          onAction={() => window.history.replaceState(null, "", pathname)}
        />
      ) : (
        groups(shown).map(([label, items]) => (
          <AppSection key={label} title={label}>
            <AppStack gap={2}>
              {items.map((n) => (
                <NotificationRow
                  key={n.id}
                  notification={n}
                  onDelete={() => setUndo(() => remove(n.id))}
                />
              ))}
            </AppStack>
          </AppSection>
        ))
      )}

      {filtered.length > visible && (
        <AppButton variant="secondary" onClick={() => setVisible((v) => v + PAGE)}>
          Charger plus
        </AppButton>
      )}

      <AppToast
        open={undo !== null}
        severity="info"
        message="Notification supprimée."
        autoHideDuration={5000}
        action={{ label: "Annuler", onClick: () => { undo?.(); setUndo(null); } }}
        onClose={() => setUndo(null)}
      />
    </AppStack>
  );
}

function NotificationRow({ notification: n, onDelete }: { notification: AppNotification; onDelete: () => void }) {
  const unread = n.readAt === null;
  return (
    // Non lue : liseré à gauche et titre en gras ; le niveau est toujours écrit en toutes lettres.
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start", paddingLeft: 12, borderLeft: `4px solid ${unread ? "var(--mui-palette-primary-main)" : "transparent"}` }}>
      <AppStatusChip level={n.level} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <AppText as="div">{unread ? <strong>{n.title}</strong> : n.title}</AppText>
        <AppText as="div" variant="secondary">{n.message}</AppText>
        <AppText as="div" variant="caption">{formatTime(n.createdAt)}</AppText>
        {n.action && (
          <AppButton variant="text" href={n.action.href} onClick={() => setRead(n.id, true)}>
            {n.action.label} →
          </AppButton>
        )}
      </div>
      <AppStack direction="row" gap={1}>
        <AppButton variant="text" onClick={() => setRead(n.id, unread)}>
          {unread ? "Marquer lu" : "Marquer non lu"}
        </AppButton>
        <AppButton variant="danger" onClick={onDelete}>
          Suppr.
        </AppButton>
      </AppStack>
    </div>
  );
}

/** Groupes « Aujourd'hui », « Hier », « Plus ancien » (liste déjà triée, du plus récent au plus ancien). */
function groups(list: readonly AppNotification[]): [string, AppNotification[]][] {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const result: Record<string, AppNotification[]> = {};
  for (const n of list) {
    const label = n.createdAt >= startOfToday ? "Aujourd'hui" : n.createdAt >= startOfYesterday ? "Hier" : "Plus ancien";
    (result[label] ??= []).push(n);
  }
  return Object.entries(result);
}

function formatTime(timestamp: number): string {
  const time = new Date(timestamp).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  if (timestamp >= startOfToday) return time;
  if (timestamp >= startOfToday - 86_400_000) return `hier ${time}`;
  return new Date(timestamp).toLocaleDateString("fr-FR");
}

/** Démonstration : une notification d'un niveau tiré au hasard (DoD « démo déclenchable »). */
function emitDemo() {
  const levels: NotificationLevel[] = ["info", "success", "warning", "error"];
  const level = levels[Math.floor(Math.random() * levels.length)];
  notify({ level, title: `Notification de test (${LEVEL_LABELS[level]})`, message: "Émise depuis la page Notifications : regardez le badge du menu et la console." });
}
