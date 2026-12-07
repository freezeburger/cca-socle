"use client";

import { useEffect, useState } from "react";

/**
 * Heure courante au format local ("hh:mm:ss"), mise à jour chaque seconde (session 1).
 *
 * Différence avec la session 1 : l'état initial est `null` et l'heure n'est lue qu'après le
 * montage, dans `useEffect`.
 * Pourquoi ? Avec Next.js, le composant est d'abord rendu en HTML côté serveur (au build ou à
 * la requête), puis « hydraté » dans le navigateur. Si le serveur affichait 10:42:01 et que le
 * navigateur calculait 10:42:03 lors de l'hydratation, React détecterait deux rendus différents
 * (erreur d'hydratation). `useEffect` ne s'exécute que dans le navigateur, après l'hydratation :
 * le HTML serveur et le premier rendu client sont donc identiques.
 *
 * @example
 * const time = useTime(); // null au premier rendu, puis "10:42:03"
 */
export function useTime(): string | null {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("fr-FR"));
    tick();
    const intervalId = setInterval(tick, 1000);
    // Nettoyage au démontage : sans lui, l'intervalle continuerait après la disparition du composant.
    return () => clearInterval(intervalId);
  }, []);

  return time;
}
