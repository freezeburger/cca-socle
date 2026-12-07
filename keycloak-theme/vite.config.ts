import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { keycloakify } from "keycloakify/vite-plugin";
import { defineConfig } from "vite";

/**
 * Thème de connexion « atelier-react » (variante B) : une application React compilée par Vite,
 * puis empaquetée en .jar par Keycloakify et déposée dans Keycloak.
 *
 * Le point clé : il réutilise TEL QUEL le cœur du design system de l'application
 * (`frontend/src/design-system/core`), sans copie. Mêmes composants, même thème MUI.
 */
const frontendSrc = fileURLToPath(new URL("../frontend/src", import.meta.url));

export default defineConfig({
  plugins: [
    react(),
    keycloakify({
      themeName: "atelier-react",
      // Seule la page de connexion nous intéresse : pas de thème « compte utilisateur ».
      accountThemeImplementation: "none",
      // Un seul .jar, compatible avec Keycloak 26.
      keycloakVersionTargets: { "22-to-25": false, "all-other-versions": "atelier-react-theme.jar" },
      // Variable lue par Keycloak à l'exécution (et non au build) : adresse de l'application,
      // cible du lien « Atelier » de la barre supérieure. Disponible dans kcContext.properties.
      environmentVariables: [{ name: "ATELIER_APP_URL", default: "http://localhost:6030" }],
    }),
  ],
  resolve: {
    // `@/types` (importé par le design system) pointe vers le frontend, comme dans Next.js.
    alias: { "@": frontendSrc },
    // Les fichiers du design system sont HORS de ce projet : sans `dedupe`, Vite chercherait
    // React et MUI dans frontend/node_modules (absent dans l'image Docker) ou en chargerait
    // deux copies (deux React = erreurs de hooks). On impose ceux de keycloak-theme/node_modules.
    dedupe: ["react", "react-dom", "@mui/material", "@mui/icons-material", "@emotion/react", "@emotion/styled"],
  },
  server: {
    fs: { allow: [".", frontendSrc] },
  },
});
