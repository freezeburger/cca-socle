import { createGetKcContextMock } from "keycloakify/login/KcContext";
import type { KcContextExtension, KcContextExtensionPerPage } from "./KcContext";

/**
 * Contexte Keycloak simulé, pour `npm run dev` : l'écran s'affiche sans serveur Keycloak.
 * Pour voir la bannière d'erreur, remplacer `overrides: {}` dans main.tsx par par exemple
 * `{ message: { type: "error", summary: "…" } }`.
 */
const { getKcContextMock } = createGetKcContextMock<KcContextExtension, KcContextExtensionPerPage>({
  kcContextExtension: { themeName: "atelier-react", properties: { ATELIER_APP_URL: "http://localhost:6030" } },
  kcContextExtensionPerPage: {},
  overrides: { locale: { currentLanguageTag: "fr" } },
  overridesPerPage: {
    "login.ftl": {
      realm: { rememberMe: true, registrationEmailAsUsername: true, loginWithEmailAllowed: true, resetPasswordAllowed: false },
    },
  },
});

export { getKcContextMock };
