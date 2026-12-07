import { z } from "zod";

/**
 * Règles du formulaire produit (maquette 04), partagées par le navigateur et le serveur.
 *
 * - Dans le navigateur : erreurs affichées à la perte du focus puis en continu.
 * - Dans la Server Action : nouvelle vérification avant l'appel à l'API (le navigateur peut
 *   être contourné).
 * - Dans l'API Spring Boot : dernière vérification (`ProductInput.java`), qui fait autorité.
 *
 * Trois niveaux pour les mêmes règles ? Chacun a son rôle : confort de saisie (client),
 * protection de l'API et messages en français (Server Action), intégrité des données (backend).
 */

/**
 * Prix saisi au format français (« 24,90 », « 1 899,99 ») → nombre (24.9).
 * Renvoie `NaN` si la saisie n'est pas un nombre.
 */
export function parseFrenchPrice(input: string): number {
  const normalized = input.replace(/[\s  ]/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : Number.NaN;
}

/** Messages identiques à ceux du backend, pour une expérience homogène. */
export const productFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Le titre est obligatoire.")
    .min(3, "Le titre doit contenir entre 3 et 100 caractères.")
    .max(100, "Le titre doit contenir entre 3 et 100 caractères."),
  price: z
    .string()
    .trim()
    .min(1, "Le prix est obligatoire.")
    // Décimales comptées sur le TEXTE saisi, pas sur le nombre : en virgule flottante,
    // 19.99 * 100 vaut 1998.9999999999998, un test arithmétique refuserait « 19,99 ».
    .refine((input) => !/[.,]\d{3,}\s*$/.test(input), "Le prix accepte au plus 2 décimales.")
    .transform(parseFrenchPrice)
    .pipe(
      z
        .number({ error: "Le prix doit être un nombre (exemple : 24,90)." })
        .refine((value) => !Number.isNaN(value), "Le prix doit être un nombre (exemple : 24,90).")
        .refine((value) => value >= 0, "Le prix doit être supérieur ou égal à 0."),
    ),
  description: z
    .string()
    .trim()
    .min(1, "La description est obligatoire.")
    .min(10, "La description doit contenir entre 10 et 1 000 caractères.")
    .max(1000, "La description doit contenir entre 10 et 1 000 caractères."),
  thumbnail: z
    .string()
    .trim()
    .min(1, "L'URL de la miniature est obligatoire.")
    .regex(/^https:\/\/\S+$/, "L'URL de la miniature doit être une adresse https:// absolue."),
});

/** Valeurs brutes du formulaire (tout est texte dans un champ HTML). */
export type ProductFormValues = z.input<typeof productFormSchema>;

/** Valeurs validées, prêtes à envoyer à l'API (prix converti en nombre). */
export type ProductFormData = z.output<typeof productFormSchema>;

export type ProductFormField = keyof ProductFormValues;
export type ProductFormErrors = Partial<Record<ProductFormField, string>>;

/** Valide et renvoie soit les données, soit un message par champ (le premier de chaque champ). */
export function validateProductForm(
  values: ProductFormValues,
): { success: true; data: ProductFormData } | { success: false; errors: ProductFormErrors } {
  const result = productFormSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: ProductFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ProductFormField;
    errors[field] ??= issue.message;
  }
  return { success: false, errors };
}

/** Prix (nombre) → texte affiché dans le champ (« 24,90 »). */
export function formatPriceInput(price: number): string {
  return price.toFixed(2).replace(".", ",");
}

/** Libellés des champs, pour le résumé d'erreurs (« 1 champ à corriger : Prix »). */
export const FIELD_LABELS: Record<ProductFormField, string> = {
  title: "Titre",
  price: "Prix",
  description: "Description",
  thumbnail: "URL de la miniature",
};

/**
 * Résultat renvoyé par les Server Actions au formulaire (via `useActionState`).
 *
 * En cas de succès, l'action ne renvoie rien : elle redirige vers la fiche produit.
 * Ce type ne décrit donc que l'échec : erreurs par champ et/ou message global.
 */
export interface ProductFormState {
  /** Erreurs par champ (validation serveur ou 400 de l'API). */
  errors?: ProductFormErrors;
  /** Erreur globale (API injoignable, produit supprimé entre-temps…). */
  message?: string;
  /** Valeurs envoyées, pour les réafficher telles quelles après l'échec. */
  values?: ProductFormValues;
}

/** FormData (envoi du formulaire) → valeurs brutes typées. */
export function readProductForm(formData: FormData): ProductFormValues {
  const text = (name: ProductFormField) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    title: text("title"),
    price: text("price"),
    description: text("description"),
    thumbnail: text("thumbnail"),
  };
}
