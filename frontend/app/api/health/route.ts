import { connection } from "next/server";

/**
 * `GET /api/health` : état du frontend et de sa connexion au backend.
 *
 * Utile pour Docker (healthcheck) et pour diagnostiquer « la page ne charge pas » en une
 * requête : `curl http://localhost:6030/api/health`.
 *
 * `await connection()` indique à Next.js que la réponse dépend de la requête : sans cela, un
 * `GET` qui ne lit pas la requête serait calculé UNE fois au build et figé.
 */
export async function GET() {
  await connection();

  let backend: "up" | "down" = "down";
  try {
    // Délai court : un healthcheck doit répondre vite, même si le backend est bloqué.
    const response = await fetch(`${process.env.API_URL}/actuator/health`, { signal: AbortSignal.timeout(2000) });
    backend = response.ok ? "up" : "down";
  } catch {
    backend = "down";
  }

  return Response.json(
    { status: backend === "up" ? "ok" : "degraded", backend, checkedAt: new Date().toISOString() },
    // 503 si le backend est indisponible : un orchestrateur sait ainsi que le service est dégradé.
    { status: backend === "up" ? 200 : 503 },
  );
}
