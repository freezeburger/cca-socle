import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { createProduct, searchProducts } from "@/lib/api-client";
import { parseProductSearch, PRODUCTS_TAG } from "@/features/products/search-params";
import { errorResponse, invalidBody, productPayloadSchema } from "./bff";

/**
 * BFF : `GET /api/products?q=&sort=` et `POST /api/products` (voir `bff.ts`).
 *
 * Un Route Handler exporte une fonction par méthode HTTP, comme un `@RestController` Spring
 * expose `@GetMapping` et `@PostMapping`.
 */
export async function GET(request: NextRequest) {
  // Lire la requête rend la réponse dynamique (calculée à chaque appel).
  const search = parseProductSearch(Object.fromEntries(request.nextUrl.searchParams));
  try {
    const products = await searchProducts({
      q: search.q || undefined,
      sort: search.sort === "relevance" ? undefined : search.sort,
    });
    return Response.json(products);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  const payload = productPayloadSchema.safeParse(await request.json().catch(() => null));
  if (!payload.success) return invalidBody();

  try {
    const product = await createProduct(payload.data);
    // Hors Server Action, `updateTag` n'est pas disponible : `revalidateTag` avec
    // `expire: 0` vide le cache immédiatement, les pages relisent l'API au prochain affichage.
    revalidateTag(PRODUCTS_TAG, { expire: 0 });
    return Response.json(product, { status: 201, headers: { Location: `/api/products/${product.id}` } });
  } catch (error) {
    return errorResponse(error);
  }
}
