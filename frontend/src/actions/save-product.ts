import "server-only";

import { ApiError, fieldErrorsOf } from "@/lib/api-client";
import {
  validateProductForm,
  type ProductFormErrors,
  type ProductFormState,
  type ProductFormValues,
} from "@/features/products/product-form";
import type { Product } from "@/types";

/**
 * Étapes communes à la création et à la modification, appelées par les deux Server Actions.
 *
 * Ce fichier n'est PAS marqué "use server" : ses fonctions ne sont pas exposées au navigateur.
 * Seules `createProduct` et `updateProduct` le sont, ce qui limite la surface d'attaque.
 *
 * Déroulé :
 * 1. revalider les données (le navigateur a pu être contourné : une Server Action est un
 *    point d'entrée HTTP public, comme un contrôleur Spring) ;
 * 2. appeler l'API ;
 * 3. traduire un refus de l'API (400) en erreurs par champ, et toute autre panne en message.
 *
 * Renvoie le produit enregistré, ou l'état d'échec à transmettre au formulaire.
 */
export async function saveProduct(
  values: ProductFormValues,
  send: (data: { title: string; description: string; price: number; thumbnail: string }) => Promise<Product>,
): Promise<{ product: Product } | { failure: ProductFormState }> {
  const validation = validateProductForm(values);
  if (!validation.success) {
    return { failure: { errors: validation.errors, values } };
  }

  try {
    return { product: await send(validation.data) };
  } catch (error) {
    const apiErrors = fieldErrorsOf(error);
    if (apiErrors) {
      // Le backend a le dernier mot : ses messages s'affichent sous les champs concernés.
      return { failure: { errors: apiErrors as ProductFormErrors, values } };
    }
    if (error instanceof ApiError && error.status === 401) {
      return { failure: { message: "Votre session a expiré : reconnectez-vous, puis renvoyez le formulaire.", values } };
    }
    if (error instanceof ApiError && error.status === 403) {
      // Le rôle a pu être retiré dans Keycloak depuis l'affichage du formulaire.
      return { failure: { message: "Votre profil ne permet pas de modifier les produits.", values } };
    }
    if (error instanceof ApiError && error.status === 404) {
      return { failure: { message: "Ce produit n'existe plus : il a peut-être été supprimé.", values } };
    }
    // Erreur technique : on la journalise côté serveur, sans détailler à l'utilisateur.
    console.error("Enregistrement du produit impossible", error);
    return {
      failure: { message: "L'enregistrement a échoué. Vos saisies sont conservées : réessayez.", values },
    };
  }
}
