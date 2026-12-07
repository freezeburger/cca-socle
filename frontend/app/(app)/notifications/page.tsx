import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPageHeader, AppStateView } from "@/design-system";
import { NotificationCenter } from "./NotificationCenter";

export const metadata: Metadata = { title: "Notifications" };

/**
 * Récapitulatif des notifications (`/notifications?status=&level=`, maquette 05).
 *
 * L'historique vit dans le navigateur (module `observable`) : le serveur ne rend que l'en-tête,
 * le contenu est un Client Component. Il lit les filtres dans l'URL (`useSearchParams`), d'où
 * le <Suspense> exigé par Cache Components.
 */
export default function NotificationsPage() {
  return (
    <>
      <AppPageHeader title="Notifications" />
      <Suspense fallback={<AppStateView state="loading" lines={3} label="Chargement des notifications" />}>
        <NotificationCenter />
      </Suspense>
    </>
  );
}
