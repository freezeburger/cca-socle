"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { updateProduct as updateProductApi } from "@/lib/api-client";
import { readProductForm, type ProductFormState } from "@/features/products/product-form";
import { productTag, PRODUCTS_TAG } from "@/features/products/search-params";
import { saveProduct } from "./save-product";

/**
 * Server Action « Modifier un produit » (maquette 04, mode édition).
 *
 * L'identifiant n'est pas un champ du formulaire : la page le fixe avec
 * `updateProduct.bind(null, product.id)`. Next.js le chiffre dans la requête, l'utilisateur
 * ne peut donc pas le remplacer par un autre en modifiant le HTML.
 *
 * Attention : chiffré ne veut pas dire autorisé. En branche secure, on vérifiera aussi que
 * l'utilisateur a le droit de modifier (rôle), ici et dans l'API.
 */
export async function updateProduct(
  id: number,
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const values = readProductForm(formData);
  const result = await saveProduct(values, (data) => updateProductApi(id, data));
  if ("failure" in result) return result.failure;

  // Deux caches concernés : la fiche de CE produit, et toutes les listes (titre ou prix
  // ont pu changer, donc l'ordre et le contenu des résultats aussi).
  updateTag(productTag(id));
  updateTag(PRODUCTS_TAG);

  redirect(`/products/${id}?saved=1`);
}
