"use client";

import { useEffect, useRef } from "react";
import { AppText } from "@/design-system";

/**
 * Démonstration layout / template (visible en développement uniquement).
 *
 * Affiche l'heure à laquelle le composant a été monté. En naviguant entre la liste, une fiche
 * et le formulaire :
 * - l'heure du layout ne change pas : le layout est conservé, son état aussi ;
 * - l'heure du template change à chaque page : le template est recréé à chaque navigation.
 *
 * L'heure est écrite dans le DOM par `useEffect`, donc après l'hydratation : le HTML du serveur
 * et le premier rendu du navigateur restent identiques. Un `useState` mis à jour dans l'effet
 * aurait provoqué un second rendu inutile (règle `react-hooks/set-state-in-effect`).
 */
export function MountStamp({ label }: { label: string }) {
  const timeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (timeRef.current) {
      timeRef.current.textContent = new Date().toLocaleTimeString("fr-FR", { hour12: false, fractionalSecondDigits: 1 });
    }
  }, []);

  if (process.env.NODE_ENV === "production") return null;
  return (
    <AppText variant="caption" as="span">
      {label} monté à <span ref={timeRef}>…</span>
    </AppText>
  );
}
