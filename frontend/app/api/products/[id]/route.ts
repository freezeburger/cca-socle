import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { deleteProduct, getProduct, updateProduct } from "@/lib/api-client";
import { parseProductId, productTag, PRODUCTS_TAG } from "@/features/products/search-params";
import { errorResponse, invalidBody, productPayloadSchema } from "../bff";

/**
 * BFF : `GET`, `PUT` et `DELETE /api/products/{id}` (voir `bff.ts`).
 *
 * `ctx.params` est une promesse, comme dans les pages : le type `RouteContext<"...">` est
 * généré par Next.js à partir du chemin du fichier.
 */
type Context = RouteContext<"/api/products/[id]">;

const notFound = () =>
  Response.json({ title: "Produit introuvable" }, { status: 404, headers: { "Content-Type": "application/problem+json" } });

/** Après une écriture : la fiche et toutes les listes sont périmées. */
function invalidate(id: number) {
  revalidateTag(productTag(id), { expire: 0 });
  revalidateTag(PRODUCTS_TAG, { expire: 0 });
}

export async function GET(_request: NextRequest, ctx: Context) {
  const id = parseProductId((await ctx.params).id);
  if (id === null) return notFound();
  try {
    return Response.json(await getProduct(id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: NextRequest, ctx: Context) {
  const id = parseProductId((await ctx.params).id);
  if (id === null) return notFound();
  const payload = productPayloadSchema.safeParse(await request.json().catch(() => null));
  if (!payload.success) return invalidBody();
  try {
    const product = await updateProduct(id, payload.data);
    invalidate(id);
    return Response.json(product);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, ctx: Context) {
  const id = parseProductId((await ctx.params).id);
  if (id === null) return notFound();
  try {
    await deleteProduct(id);
    invalidate(id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
