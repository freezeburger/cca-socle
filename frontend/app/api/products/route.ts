import type { NextRequest } from "next/server";
import { createProduct, searchProducts } from "@/lib/api-client";
import { toApiParams } from "@/features/products/queries";
import { parseProductSearch } from "@/features/products/search-params";
import { errorResponse, invalidBody, productPayloadSchema } from "./bff";

/**
 * BFF : `GET /api/products?q=&sort=` et `POST /api/products` (voir `bff.ts`).
 *
 * Un Route Handler exporte une fonction par méthode HTTP, comme un `@RestController` Spring
 * expose `@GetMapping` et `@PostMapping`.
 *
 * Branche secure : sans session, le proxy répond 401 avant d'arriver ici. Avec session,
 * `api-client` ajoute le jeton de l'utilisateur ; les droits (403 pour un lecteur qui écrit)
 * sont appliqués par l'API et relayés tels quels.
 */
/** `GET /api/products?q=&sort=&page=&size=` : appelé par TanStack Query depuis le navigateur (branche full). */
export async function GET(request: NextRequest) {
  // Lire la requête rend la réponse dynamique (calculée à chaque appel).
  const search = parseProductSearch(Object.fromEntries(request.nextUrl.searchParams));
  try {
    // Une page de résultats : { content, page, size, totalElements, totalPages }.
    return Response.json(await searchProducts(toApiParams(search)));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const payload = productPayloadSchema.safeParse(await request.json().catch(() => null));
  if (!payload.success) return invalidBody();

  try {
    const product = await createProduct(payload.data);
    return Response.json(product, { status: 201, headers: { Location: `/api/products/${product.id}` } });
  } catch (error) {
    return errorResponse(error);
  }
}
