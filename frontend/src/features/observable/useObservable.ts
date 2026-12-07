"use client";

import { useSyncExternalStore } from "react";
import type { BehaviorSubject } from "./Observable";

/**
 * Brancher un `BehaviorSubject` sur React : le composant se met à jour à chaque nouvelle valeur.
 *
 * `useSyncExternalStore` est LE hook prévu par React pour lire une source de données
 * extérieure. Il gère l'abonnement, le désabonnement au démontage, et la cohérence de
 * l'affichage. `serverValue` : valeur utilisée pendant le rendu serveur, où le sujet (propre à
 * l'onglet du navigateur) n'existe pas encore.
 */
export function useObservable<T>(subject: BehaviorSubject<T>, serverValue: T): T {
  return useSyncExternalStore(
    // React ne veut que le désabonnement ; la valeur, il la relit avec getValue.
    (onChange) => subject.subscribe(() => onChange()),
    () => subject.getValue(),
    () => serverValue,
  );
}
