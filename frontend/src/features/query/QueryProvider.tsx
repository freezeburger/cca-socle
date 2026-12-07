"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState, type ReactNode } from "react";

/**
 * Cache de données côté navigateur (TanStack Query, branche full).
 *
 * Un seul `QueryClient` par onglet, créé une fois (`useState(() => …)`) : le recréer à chaque
 * rendu viderait le cache. Pas de variable de module : côté serveur, elle serait partagée entre
 * les requêtes de tous les utilisateurs.
 *
 * Réglages par défaut :
 * - `staleTime` 30 s : une donnée de moins de 30 s est réutilisée sans nouvel appel (retour sur
 *   une page déjà vue = affichage instantané) ;
 * - pas de nouvelle tentative sur 401/403 : réessayer ne changera rien.
 *
 * Les outils de développement (bouton en bas à droite, `next dev` uniquement) montrent le
 * contenu du cache, l'état de chaque requête et les invalidations.
 */
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (failureCount, error) =>
              !(error instanceof HttpError && (error.status === 401 || error.status === 403)) && failureCount < 2,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      {children}
      {process.env.NODE_ENV !== "production" && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

/** Erreur HTTP d'un appel au BFF, avec son statut. */
export class HttpError extends Error {
  constructor(public readonly status: number) {
    super(`HTTP ${status}`);
    this.name = "HttpError";
  }
}
