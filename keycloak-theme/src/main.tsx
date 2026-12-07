import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KcPage } from "./kc.gen";
import { getKcContextMock } from "./login/mock";

/**
 * Point d'entrée du thème.
 *
 * Dans Keycloak, la page FreeMarker générée par Keycloakify injecte `window.kcContext` : les
 * données de la page (adresse d'envoi du formulaire, erreurs, options du royaume…).
 * En développement (`npm run dev`), pas de Keycloak : on simule ce contexte pour travailler
 * sur l'écran sans serveur.
 */
if (import.meta.env.DEV && !window.kcContext) {
  window.kcContext = getKcContextMock({ pageId: "login.ftl", overrides: {} });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>{window.kcContext ? <KcPage kcContext={window.kcContext} /> : <h1>Contexte Keycloak absent</h1>}</StrictMode>,
);
