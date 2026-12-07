"use server";

import { redirect } from "next/navigation";
import { createProduct as createProductApi } from "@/lib/api-client";
import { readProductForm, type ProductFormState } from "@/features/products/product-form";
import { requireEditor } from "@/lib/auth/guards";
import { saveProduct } from "./save-product";

/**
 * Server Action « Créer un produit » (maquette 04, mode création).
 *
 * "use server" transforme chaque fonction exportée en point d'entrée appelable depuis le
 * navigateur : le formulaire l'utilise comme `action`, Next.js envoie un POST et exécute
 * cette fonction SUR LE SERVEUR. Pas de route d'API à écrire, pas de `fetch` côté client.
 *
 * Signature imposée par `useActionState` : (état précédent, données du formulaire) → nouvel
 * état. L'état renvoyé (erreurs) est transmis au formulaire, qui l'affiche.
 */
export async function createProduct(
  _previous: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  // Une Server Action est un point d'entrée HTTP public : on revérifie le rôle ici.
  await requireEditor("/products/new", "/products");
  const values = readProductForm(formData);
  const result = await saveProduct(values, createProductApi);
  if ("failure" in result) return result.failure;

  // Pas de cache à invalider en branche secure : les pages produits sont rendues à chaque
  // requête (voir features/products/queries.ts). La fiche affichée après redirection est à jour.
  // `redirect` interrompt l'action (il lève une exception spéciale) : rien après ne s'exécute.
  redirect(`/products/${result.product.id}?saved=1`);
}
