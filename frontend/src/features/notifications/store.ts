"use client";

import { BehaviorSubject } from "@/features/observable/Observable";
import type { AppNotification, NotificationLevel } from "./model";

/**
 * Historique des notifications de l'onglet (maquette 05), en mémoire.
 *
 * `notifications$` (le `$` final est une convention RxJS : « ceci est un flux ») est la SEULE
 * source de vérité. Les fonctions ci-dessous calculent une nouvelle liste et la publient avec
 * `next` : jamais de modification sur place, chaque observateur reçoit une liste neuve
 * (React compare les références pour décider de réafficher).
 */
export const notifications$ = new BehaviorSubject<readonly AppNotification[]>([]);

const update = (change: (list: readonly AppNotification[]) => readonly AppNotification[]) =>
  notifications$.next(change(notifications$.getValue()));

export function notify(input: { level: NotificationLevel; title: string; message: string; action?: AppNotification["action"] }) {
  const notification: AppNotification = { ...input, id: crypto.randomUUID(), createdAt: Date.now(), readAt: null };
  update((list) => [notification, ...list]);
}

export function setRead(id: string, read: boolean) {
  update((list) => list.map((n) => (n.id === id ? { ...n, readAt: read ? Date.now() : null } : n)));
}

export function markAllRead() {
  const now = Date.now();
  update((list) => list.map((n) => (n.readAt ? n : { ...n, readAt: now })));
}

/** Supprime et renvoie une fonction d'annulation (toast « Annuler » pendant 5 s). */
export function remove(id: string): () => void {
  const removed = notifications$.getValue().find((n) => n.id === id);
  update((list) => list.filter((n) => n.id !== id));
  return () => {
    if (removed) update((list) => [...list, removed].sort((a, b) => b.createdAt - a.createdAt));
  };
}

export const unreadCount = (list: readonly AppNotification[]) => list.filter((n) => n.readAt === null).length;

// Troisième observateur, pour la démonstration : un journal dans la console (développement).
if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  notifications$.subscribe((list) => console.debug(`[notifications$] ${list.length} notification(s), ${unreadCount(list)} non lue(s)`));
}
