import { Barlow, Barlow_Condensed, Lora } from "next/font/google";

/**
 * Polices du design system, chargées par `next/font`.
 *
 * `next/font` télécharge les fichiers de police au moment du build et les sert depuis
 * l'application : aucune requête vers Google à l'exécution (respect de la vie privée,
 * fonctionnement hors ligne en salle de formation), et pas de « saut » de mise en page au
 * chargement.
 *
 * Chaque police expose une variable CSS (`--font-barlow`…) ; `tokens.ts` y fait référence.
 * Ces variables sont posées sur la balise <html> par le layout racine (`fontVariables`).
 */
const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-lora",
  display: "swap",
});

/** Classes CSS à ajouter sur <html> pour définir les trois variables de police. */
export const fontVariables = [barlow.variable, barlowCondensed.variable, lora.variable].join(" ");
