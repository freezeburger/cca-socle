/**
 * Formatage des valeurs affichées, au format français.
 *
 * `Intl.NumberFormat` est l'API standard du navigateur et de Node.js : pas de bibliothèque à
 * ajouter. L'instance est créée une seule fois (au chargement du module) car sa construction
 * a un coût, puis réutilisée à chaque appel.
 */
const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

/** 24.9 → « 24,90 € » (maquettes 02 et 03). */
export function formatPrice(value: number): string {
  return priceFormatter.format(value);
}
