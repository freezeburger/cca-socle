"use client";

import type { ReactNode } from "react";
import { AppShell, type SidebarItem } from "@/design-system";
import { notifications$, unreadCount } from "@/features/notifications/store";
import { useObservable } from "@/features/observable/useObservable";

/**
 * Gabarit applicatif + menu latéral avec le badge des notifications non lues (maquette 05).
 *
 * Premier observateur de `notifications$` : à chaque notification émise n'importe où dans
 * l'application, le badge se met à jour, sans que l'émetteur connaisse ce composant.
 */
export function AppNavigation({ children, userSlot }: { children: ReactNode; userSlot: ReactNode }) {
  const unread = unreadCount(useObservable(notifications$, []));

  const items: readonly SidebarItem[] = [
    { label: "Produits", href: "/products" },
    { label: "Notifications", href: "/notifications", badge: unread },
    { label: "Design system", href: "/design-system" },
  ];

  return (
    <AppShell navItems={items} userSlot={userSlot}>
      {children}
    </AppShell>
  );
}
