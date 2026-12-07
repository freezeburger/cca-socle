import "server-only";

import { z } from "zod";
import { productPageSchema, productSchema, type Product, type ProductPage } from "@/types/product";
import { getAccessToken } from "@/lib/auth/access-token";

/**
 * Client HTTP de l'API Spring Boot — utilisable UNIQUEMENT côté serveur.
 *
 * `import "server-only"` fait échouer le build si un Client Component importe ce fichier,
 * même indirectement. C'est la garantie que :
 *  - l'adresse du backend (`API_URL`) n'est jamais envoyée au navigateur ;
 *  - plus tard (branche secure), le jeton d'accès ajouté ici ne quitte jamais le serveur.
 *
 * Tous les appels passent par ce fichier : Server Components, Server Actions et Route
 * Handlers. C'est l'équivalent de l'« interceptor » HTTP d'Angular ou d'une instance Axios
 * configurée, en version minimale.
 *
 * Branche secure : chaque appel porte le jeton d'accès de l'utilisateur connecté
 * (`Authorization: Bearer …`), lu dans le cookie de session côté serveur. Sans session, l'appel
 * n'est même pas tenté : `ApiError` 401.
 */

/** Adresse du backend : http://localhost:6080 en local, http://backend:6080 dans Docker. */
function apiUrl(): string {
  const url = process.env.API_URL;
  if (!url) {
    throw new Error("La variable d'environnement API_URL n'est pas définie (voir .env.example).");
  }
  return url;
}

/** Erreur HTTP renvoyée par l'API, avec son statut (404, 400, 500…). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    /** Corps Problem Details renvoyé par Spring (title, detail, errors…), s'il existe. */
    public readonly problem?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Appel générique : construit l'URL, envoie la requête, vérifie le statut puis valide le
 * corps JSON avec le schéma Zod fourni.
 */
async function request<T>(path: string, schema: z.ZodType<T>, init?: ApiInit): Promise<T> {
  const response = await authorizedFetch(path, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
  });

  if (!response.ok) {
    // Spring renvoie ses erreurs au format Problem Details (application/problem+json).
    const problem = await response.json().catch(() => undefined);
    throw new ApiError(response.status, `${init?.method ?? "GET"} ${path} → ${response.status}`, problem);
  }

  return schema.parse(await response.json());
}

/**
 * `fetch` vers l'API avec le jeton de l'utilisateur courant.
 *
 * `init.accessToken` : jeton fourni explicitement. Sert au Page Router
 * (`getServerSideProps`), où `headers()` de l'App Router n'existe pas ; partout ailleurs, le
 * jeton est lu automatiquement dans le cookie de session.
 */
type ApiInit = RequestInit & { accessToken?: string | null };

async function authorizedFetch(path: string, { accessToken: given, ...init }: ApiInit = {}): Promise<Response> {
  const accessToken = given === undefined ? await getAccessToken() : given;
  if (!accessToken) {
    throw new ApiError(401, `${init.method ?? "GET"} ${path} → pas de session`);
  }
  return fetch(`${apiUrl()}${path}`, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${accessToken}` },
  });
}

/** Recherche paginée : `GET /api/products?q=&sort=&page=&size=` (branche full). */
export function searchProducts(
  params: { q?: string; sort?: string; page?: number; size?: number } = {},
  options: { accessToken?: string | null } = {},
): Promise<ProductPage> {
  const query = new URLSearchParams();
  if (params.q) query.set("q", params.q);
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", String(params.page));
  if (params.size) query.set("size", String(params.size));
  const suffix = query.size > 0 ? `?${query}` : "";
  return request(`/api/products${suffix}`, productPageSchema, options);
}

/** Détail d'un produit : `GET /api/products/{id}`. Lève `ApiError` (404) s'il n'existe pas. */
export function getProduct(id: number): Promise<Product> {
  return request(`/api/products/${id}`, productSchema);
}

/** Données envoyées en création et en modification (même forme que `ProductInput` côté Java). */
export interface ProductPayload {
  title: string;
  description: string;
  price: number;
  thumbnail: string;
}

/** Création : `POST /api/products`. Lève `ApiError` (400) si le backend refuse les données. */
export function createProduct(payload: ProductPayload): Promise<Product> {
  return request("/api/products", productSchema, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/** Modification : `PUT /api/products/{id}`. Lève `ApiError` (400 ou 404). */
export function updateProduct(id: number, payload: ProductPayload): Promise<Product> {
  return request(`/api/products/${id}`, productSchema, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/** Suppression : `DELETE /api/products/{id}` (réponse 204 sans corps). */
export async function deleteProduct(id: number): Promise<void> {
  const response = await authorizedFetch(`/api/products/${id}`, { method: "DELETE" });
  if (!response.ok) {
    throw new ApiError(response.status, `DELETE /api/products/${id} → ${response.status}`);
  }
}

/**
 * Erreurs par champ renvoyées par Spring en cas de 400 (`errors: { title: "…" }`), si présentes.
 * Le formulaire les affiche directement sous les champs concernés (maquette 04).
 */
export function fieldErrorsOf(error: unknown): Record<string, string> | undefined {
  if (!(error instanceof ApiError) || error.status !== 400) return undefined;
  const parsed = z.object({ errors: z.record(z.string(), z.string()) }).safeParse(error.problem);
  return parsed.success ? parsed.data.errors : undefined;
}
