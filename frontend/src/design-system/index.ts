/**
 * Point d'entrée UNIQUE du design system pour l'application :
 *
 *   import { AppButton, AppPageHeader } from "@/design-system";
 *
 * L'application n'importe jamais `@mui/*` directement (règle ESLint `no-restricted-imports`).
 * Changer de bibliothèque d'interface ou de charte graphique ne concerne donc que le dossier
 * `src/design-system`.
 *
 * - `core/` : jetons, thème, composants, sans dépendance à Next.js ;
 * - `next/` : adaptateurs Next.js (fournisseur de thème, polices, images, gabarit).
 */
export * from "./core";
export { ThemeRegistry } from "./next/ThemeRegistry";
export { AppImage, type AppImageProps } from "./next/AppImage";
export { AppShell, type AppShellProps } from "./next/AppShell";
export { fontVariables } from "./next/fonts";
