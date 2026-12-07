"use client";

import { AppStateView } from "@/design-system";

/**
 * Affiché quand une page de `/products/...` lève une erreur (API arrêtée, réponse 500,
 * `?simulateError=1`…). Sans ce fichier, c'est toute l'application qui afficherait une erreur.
 *
 * Ce doit être un Client Component : c'est une « Error Boundary » React, qui intercepte
 * l'erreur dans le navigateur et propose de réessayer.
 *
 * Sécurité : en production, le message d'une erreur venue du serveur est remplacé par un texte
 * générique (et un `digest`) pour ne pas exposer de détails internes. Le vrai message est dans
 * les journaux du serveur, retrouvable grâce au `digest`.
 */
export default function ProductsError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined;

  return (
    <AppStateView
      state="error"
      title="Impossible de charger les produits."
      message={
        digest
          ? `Le service ne répond pas pour le moment. Référence de l'incident : ${digest}`
          : "Le service ne répond pas pour le moment."
      }
      actionLabel="Réessayer"
      // `retry` relance le rendu (et les appels serveur) de la partie en erreur seulement.
      onAction={retry}
    />
  );
}
