import { z } from "zod";

/**
 * Paramètres d'URL de la recherche produits (maquette 02) : `/products?q=crème&sort=price,asc`.
 *
 * L'état de la recherche vit dans l'URL, pas dans un `useState` :
 * - le lien est partageable et le bouton « Précédent » du navigateur fonctionne ;
 * - le retour depuis une fiche produit restaure la recherche (exigence de la maquette) ;
 * - le Server Component de la page lit directement ces paramètres pour charger les données.
 *
 * Ce module est partagé : il est utilisé par le serveur (lecture) et par le client (écriture
 * de l'URL). Il ne contient donc rien de spécifique à l'un ou à l'autre.
 */

/** Tris acceptés par l'API (liste fermée, comme `ProductSort` côté Java). */
export const SORT_VALUES = ["relevance", "title,asc", "title,desc", "price,asc", "price,desc"] as const;
export type ProductSortValue = (typeof SORT_VALUES)[number];

/** Libellés de la liste « Trier par ». */
export const SORT_OPTIONS: readonly { value: ProductSortValue; label: string }[] = [
  { value: "relevance", label: "Pertinence" },
  { value: "title,asc", label: "Titre A → Z" },
  { value: "title,desc", label: "Titre Z → A" },
  { value: "price,asc", label: "Prix croissant" },
  { value: "price,desc", label: "Prix décroissant" },
];

export interface ProductSearch {
  q: string;
  sort: ProductSortValue;
}

/**
 * Valeurs reçues dans l'URL → recherche valide. Une valeur absente, multiple (`?q=a&q=b`) ou
 * inconnue est remplacée par la valeur par défaut plutôt que de provoquer une erreur : l'URL
 * est une saisie de l'utilisateur, on ne lui fait pas confiance.
 */
const searchSchema = z.object({
  q: z.string().trim().max(100).catch(""),
  sort: z.enum(SORT_VALUES).catch("relevance"),
});

type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseProductSearch(params: RawSearchParams): ProductSearch {
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  return searchSchema.parse({ q: first(params.q) ?? "", sort: first(params.sort) ?? "relevance" });
}

/** Recherche → chaîne de requête, sans les valeurs par défaut (`?q=crème`, ou `""`). */
export function toQueryString(search: ProductSearch): string {
  const params = new URLSearchParams();
  if (search.q) params.set("q", search.q);
  if (search.sort !== "relevance") params.set("sort", search.sort);
  return params.size > 0 ? `?${params}` : "";
}

/** Étiquette de cache commune à toutes les lectures de produits. */
export const PRODUCTS_TAG = "products";

/** Étiquette de cache d'un produit précis. */
export function productTag(id: number): string {
  return `product-${id}`;
}

/**
 * Lien « Retour à la liste » d'une fiche, à partir du paramètre `from` (`?q=crème&sort=…`).
 *
 * On ne réutilise pas `from` tel quel : il vient de l'URL, donc de l'utilisateur. Il est
 * relu puis reconstruit avec les seuls paramètres connus, ce qui interdit par construction
 * une redirection vers un autre site (`from=//pirate.example`).
 */
export function backToListHref(from: string | string[] | undefined): string {
  const raw = Array.isArray(from) ? from[0] : from;
  if (!raw) return "/products";
  const search = parseProductSearch(Object.fromEntries(new URLSearchParams(raw)));
  return `/products${toQueryString(search)}`;
}

/**
 * Segment dynamique `[id]` → identifiant numérique, ou `null` si la valeur n'en est pas un
 * (`/products/abc`, `/products/-3`). La page affiche alors « Produit introuvable » au lieu
 * d'interroger l'API avec une valeur absurde.
 */
export function parseProductId(raw: string): number | null {
  return /^[1-9]\d{0,15}$/.test(raw) ? Number(raw) : null;
}
