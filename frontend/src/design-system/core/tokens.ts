/**
 * Jetons de design (« design tokens ») : la source unique des couleurs, polices, rayons et
 * espacements du socle.
 *
 * Provenance : relevés le 2026-12-07 dans la feuille de style du réseau
 * chambres-agriculture.fr (gabarit commun au site idf.chambres-agriculture.fr). Seuls la
 * palette, la typographie et les formes sont repris : aucun logo, image ni texte du site.
 *
 * Contrastes indiqués sur fond blanc. Seuils WCAG niveau AA : 4,5:1 pour du texte courant,
 * 3:1 pour du texte large (≥ 24 px, ou 18,66 px en gras) et pour les éléments d'interface.
 *
 * Ce fichier n'importe ni React, ni MUI, ni Next.js : il est réutilisable partout (thème MUI,
 * thème de connexion Keycloak, documentation).
 */

export const colors = {
  green: {
    /** Boutons principaux, titres de section. Contraste 9,6:1. */
    900: "#214E2C",
    /** Vert principal de la marque. Contraste 6,7:1. */
    700: "#216938",
    /** Survol des boutons. Contraste 4,3:1 : pas de texte blanc de taille normale dessus. */
    500: "#298B55",
    /** Vert vif : accents décoratifs uniquement (2,2:1, illisible en texte). */
    lime: "#80BA27",
  },
  teal: {
    /** Bleu canard foncé. Contraste 5,5:1. */
    700: "#017579",
    /** Bleu canard principal. Contraste 4,0:1 : texte large et icônes uniquement. */
    500: "#008D92",
    /** Bleu canard clair : décoratif. */
    300: "#00A6B0",
  },
  text: {
    /** Texte courant. Contraste ≈ 14:1. */
    primary: "#292928",
    /** Texte secondaire. Contraste 7,2:1. */
    secondary: "#575756",
  },
  grey: {
    /** Fonds de section, lignes alternées. */
    100: "#F5F5F5",
    /** Fond du pied de page et du menu latéral. */
    200: "#E6E6E6",
    /** Filets et bordures. */
    300: "#D5D5D5",
    /** Bordures marquées, éléments désactivés (3,6:1 : pas de texte informatif). */
    500: "#868789",
  },
  red: {
    /** Erreurs. Contraste 5,3:1. */
    600: "#DA0012",
    800: "#A51E00",
  },
  /** Avertissement : absent du site d'origine, choisi pour s'accorder à la palette (≈ 5:1). */
  amber: { 700: "#B45309" },
  white: "#FFFFFF",
} as const;

/**
 * Familles de polices (toutes sous licence libre OFL).
 * Chaque valeur est une variable CSS : elle est définie par `next/font` dans l'application et
 * par `@fontsource` dans le thème Keycloak. Le second élément sert de repli si la police
 * n'est pas encore chargée.
 */
export const fonts = {
  /** Texte courant. */
  body: "var(--font-barlow), Arial, sans-serif",
  /** Boutons, navigation, en-têtes de tableau, sur-titres (souvent en majuscules). */
  condensed: "var(--font-barlow-condensed), 'Arial Narrow', Arial, sans-serif",
  /** Grands titres (serif). */
  heading: "var(--font-lora), Georgia, serif",
} as const;

/** Rayons de bordure, en pixels. */
export const radii = {
  /** Boutons et puces : forme « pilule ». */
  pill: 23,
  /** Cartes et encarts. */
  card: 10,
  /** Champs de formulaire. */
  field: 5,
} as const;

/** Largeur du menu latéral, en pixels. */
export const layout = {
  sidebarWidth: 232,
} as const;
