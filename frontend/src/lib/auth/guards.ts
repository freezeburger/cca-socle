import "server-only";

import { redirect } from "next/navigation";
import { auth } from "./auth";
import { canEditProducts } from "./roles";

/**
 * Contrôles d'accès côté serveur, à appeler dans les pages et les Server Actions.
 *
 * Le proxy (`proxy.ts`) fait déjà ces vérifications avant le rendu. Pourquoi les refaire ?
 * Le proxy est un filtre d'adresses : une Server Action, par exemple, est un POST vers la page
 * qui l'affiche, et une erreur de `matcher` suffit à laisser passer une route. Chaque point
 * d'entrée revérifie donc lui-même (défense en profondeur). L'API, enfin, applique ses propres
 * règles : c'est la frontière qui fait autorité.
 */

/** Session obligatoire, sinon page de connexion (avec retour prévu vers `callbackPath`). */
export async function requireSession(callbackPath: string) {
  const session = await auth();
  if (!session || session.error) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);
  }
  return session;
}

/** Rôle d'écriture obligatoire, sinon retour vers `fallbackPath` (lecture seule). */
export async function requireEditor(callbackPath: string, fallbackPath: string) {
  const session = await requireSession(callbackPath);
  if (!canEditProducts(session)) redirect(fallbackPath);
  return session;
}
