"use server";

import { redirect } from "next/navigation";
import { updateProduct as updateProductApi } from "@/lib/api-client";
import { readProductForm, type ProductFormState } from "@/features/products/product-form";
import { requireEditor } from "@/lib/auth/guards";
import { saveProduct } from "./save-product";

/**
 * Server Action « Modifier un produit » (maquette 04, mode édition).
 *
 * L'identifiant n'est pas un champ du formulaire : la page le fixe avec
 * `updateProduct.bind(null, product.id)`. Next.js le chiffre dans la requête, l'utilisateur
 * ne peut donc pas le remplacer par un autre en modifiant le HTML.
 *
 * Attention : chiffré ne veut pas dire autorisé. Le rôle est donc vérifié ici
 * (`requireEditor`), puis à nouveau par l'API.
 */
export async function updateProduct(
  id: number,
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireEditor(`/products/${id}/edit`, `/products/${id}`);
  const values = readProductForm(formData);
  const result = await saveProduct(values, (data) => updateProductApi(id, data));
  if ("failure" in result) return result.failure;

  // Pas de cache à invalider en branche secure (pages rendues à chaque requête).
  redirect(`/products/${id}?saved=1`);
}
