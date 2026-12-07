import "server-only";

import { z } from "zod";
import { ApiError } from "@/lib/api-client";

/**
 * Outils communs aux Route Handlers du BFF (« Backend For Frontend »).
 *
 * Le BFF est une API HTTP servie par Next.js, à destination du navigateur. Elle relaie les
 * appels vers Spring Boot. Intérêt : le navigateur ne connaît que Next.js. L'adresse du
 * backend, et plus tard (branche secure) le jeton d'accès, restent sur le serveur.
 *
 * En branche minimalist, aucun écran ne l'utilise encore : les pages passent par les Server
 * Components et les Server Actions. Il servira à TanStack Query (branche full) et se teste
 * dès maintenant avec curl.
 */

/** Corps JSON attendu en création et en modification (contrôle de forme seulement). */
export const productPayloadSchema = z.object({
  title: z.string(),
  description: z.string(),
  price: z.number(),
  thumbnail: z.string(),
});

/**
 * Erreur → réponse HTTP. Les erreurs de l'API sont relayées avec leur statut et leur corps
 * Problem Details ; toute autre erreur devient un 502 (« passerelle en échec »), sans détail.
 */
export function errorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(error.problem ?? { title: error.message }, {
      status: error.status,
      headers: { "Content-Type": "application/problem+json" },
    });
  }
  console.error("BFF : appel au backend impossible", error);
  return Response.json({ title: "Service indisponible" }, { status: 502, headers: { "Content-Type": "application/problem+json" } });
}

/** Corps de requête invalide → 400 au format Problem Details, comme Spring. */
export function invalidBody(): Response {
  return Response.json(
    { title: "Données invalides", detail: "Corps JSON attendu : { title, description, price, thumbnail }." },
    { status: 400, headers: { "Content-Type": "application/problem+json" } },
  );
}
