"use client";

import { useEffect } from "react";

/**
 * Avertit avant de quitter la page avec des modifications non enregistrées (maquette 04).
 *
 * Couvre la fermeture de l'onglet, le rafraîchissement et la saisie d'une autre adresse :
 * le navigateur affiche alors sa propre boîte de confirmation (son texte n'est pas
 * personnalisable, par sécurité).
 *
 * Limite connue : l'App Router n'offre pas (encore) d'API pour intercepter une navigation
 * interne (lien du menu latéral). Le bouton « Annuler » du formulaire, lui, passe par
 * `AppConfirmDialog`.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    // Nettoyage : retiré dès que le formulaire redevient « propre » ou disparaît.
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}
