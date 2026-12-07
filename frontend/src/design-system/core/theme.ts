import { createTheme } from "@mui/material/styles";
import { frFR } from "@mui/material/locale";
import { colors, fonts, radii } from "./tokens";

/**
 * Thème MUI du socle : traduit les jetons de `tokens.ts` dans le vocabulaire de MUI.
 *
 * Trois niveaux de personnalisation sont utilisés :
 * 1. `palette` et `typography` : valeurs globales que tous les composants MUI lisent ;
 * 2. `shape` : rayon par défaut ;
 * 3. `components` : réglages composant par composant (`defaultProps` = props par défaut,
 *    `styleOverrides` = styles). C'est ici que les boutons deviennent des « pilules » en
 *    majuscules, comme sur le site de référence.
 *
 * Le second argument `frFR` traduit les textes intégrés à MUI (pagination, « Fermer », etc.).
 */
export const theme = createTheme(
  {
    // Les valeurs du thème sont aussi exposées en variables CSS (--mui-palette-primary-main…),
    // utilisables dans n'importe quelle feuille de style.
    cssVariables: true,
    palette: {
      primary: { main: colors.green[700], dark: colors.green[900], light: colors.green[500], contrastText: colors.white },
      secondary: { main: colors.teal[700], light: colors.teal[500], contrastText: colors.white },
      error: { main: colors.red[600], dark: colors.red[800] },
      warning: { main: colors.amber[700] },
      info: { main: colors.teal[700] },
      success: { main: colors.green[700] },
      text: { primary: colors.text.primary, secondary: colors.text.secondary },
      divider: colors.grey[300],
      background: { default: colors.white, paper: colors.white },
      grey: { 100: colors.grey[100], 200: colors.grey[200], 300: colors.grey[300], 500: colors.grey[500] },
    },
    shape: { borderRadius: radii.field },
    typography: {
      fontFamily: fonts.body,
      // Tailles réduites par rapport au site (titres de 50 px) : on est dans une application,
      // pas sur une page éditoriale.
      h1: { fontFamily: fonts.heading, fontWeight: 500, fontSize: "2rem", color: colors.green[900] },
      h2: { fontFamily: fonts.heading, fontWeight: 500, fontSize: "1.75rem", color: colors.green[900] },
      h3: { fontFamily: fonts.heading, fontWeight: 500, fontSize: "1.5rem", color: colors.green[900] },
      h4: { fontFamily: fonts.condensed, fontWeight: 600, fontSize: "1.25rem" },
      h5: { fontFamily: fonts.condensed, fontWeight: 600, fontSize: "1.125rem" },
      h6: { fontFamily: fonts.condensed, fontWeight: 600, fontSize: "1rem" },
      button: { fontFamily: fonts.condensed, fontWeight: 500, fontSize: "1rem", letterSpacing: "0.04em" },
      overline: { fontFamily: fonts.condensed, fontWeight: 600, letterSpacing: "0.08em" },
    },
    components: {
      MuiButton: {
        // Pas d'ombre portée : le site de référence utilise des aplats.
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: radii.pill,
            padding: "8px 24px",
            textTransform: "uppercase",
            // Bouton principal plein : vert foncé, vert principal au survol (comme sur le site).
            variants: [
              {
                props: { variant: "contained", color: "primary" },
                style: { backgroundColor: colors.green[900], "&:hover": { backgroundColor: colors.green[700] } },
              },
            ],
          },
        },
      },
      MuiChip: { styleOverrides: { root: { borderRadius: radii.pill, fontFamily: fonts.condensed, fontWeight: 600 } } },
      MuiCard: { styleOverrides: { root: { borderRadius: radii.card } } },
      MuiTableCell: {
        styleOverrides: {
          head: { fontFamily: fonts.condensed, fontWeight: 600, textTransform: "uppercase", backgroundColor: colors.grey[100] },
        },
      },
      MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
      MuiSelect: { defaultProps: { size: "small" } },
      // Focus clavier bien visible sur tous les éléments cliquables (accessibilité).
      MuiButtonBase: {
        styleOverrides: { root: { "&.Mui-focusVisible": { outline: `3px solid ${colors.teal[500]}`, outlineOffset: 2 } } },
      },
    },
  },
  frFR,
);
