import { z } from "zod";

/**
 * Schéma d'un produit, tel que renvoyé par l'API Spring Boot (`ProductDto` côté backend).
 *
 * Pourquoi valider une réponse qui vient de « notre » API ?
 * TypeScript ne vérifie rien à l'exécution : `await res.json()` est de type `any`, et un cast
 * `as Product` ne fait que faire taire le compilateur. Zod vérifie réellement la forme des
 * données reçues. Si le backend change (champ renommé, type différent), l'erreur apparaît ici,
 * clairement, au lieu d'un `undefined` affiché quelque part dans l'interface.
 */
export const productSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  description: z.string(),
  price: z.number().nonnegative(),
  thumbnail: z.url(),
});

/** Liste de produits (réponse de `GET /api/products`). */
export const productListSchema = z.array(productSchema);

/**
 * Type TypeScript déduit du schéma : une seule source de vérité, pas de type écrit à la main
 * qui risquerait de diverger du schéma.
 */
export type Product = z.infer<typeof productSchema>;

/**
 * Une page de résultats (branche full), même forme que `PageResponse.java` :
 * `page` commence à 1, comme dans l'URL de l'écran.
 */
export const productPageSchema = z.object({
  content: productListSchema,
  page: z.number().int().positive(),
  size: z.number().int().positive(),
  totalElements: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export type ProductPage = z.infer<typeof productPageSchema>;
