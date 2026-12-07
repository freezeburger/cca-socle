import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Règle d'architecture n° 1 : l'application ne parle qu'au design system.
  // Importer @mui/* ailleurs que dans src/design-system est une erreur de lint.
  {
    files: ["app/**", "pages/**", "src/**"],
    ignores: ["src/design-system/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@mui/*", "@emotion/*"],
              message: "Importer depuis \"@/design-system\" : MUI est encapsulé dans le design system.",
            },
          ],
        },
      ],
    },
  },

  // Règle d'architecture n° 2 : le cœur du design system ne dépend pas de Next.js,
  // pour rester réutilisable par le thème de connexion Keycloakify (application Vite).
  {
    files: ["src/design-system/core/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["next", "next/*"],
              message: "Le cœur du design system ne doit pas dépendre de Next.js : placer ce code dans src/design-system/next.",
            },
          ],
        },
      ],
    },
  },

  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
