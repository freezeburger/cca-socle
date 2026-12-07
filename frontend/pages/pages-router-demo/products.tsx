import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import Link from "next/link";
import { getToken } from "next-auth/jwt";
import { productPageSchema, type ProductPage } from "@/types/product";

/**
 * Démonstration Page Router : `/pages-router-demo/products`.
 *
 * Le même écran « liste des produits », écrit avec l'ANCIEN routeur de Next.js (dossier
 * `pages/`), pour comparer avec `app/(app)/products/page.tsx` :
 *
 * | App Router (app/)                         | Page Router (pages/)                        |
 * |-------------------------------------------|---------------------------------------------|
 * | composant `async`, `await` dans le rendu  | `getServerSideProps` puis props sérialisées |
 * | Server + Client Components                | tout le composant est hydraté côté client   |
 * | `loading.tsx`, `<Suspense>`, streaming    | page entière rendue puis envoyée            |
 * | `layout.tsx` imbriqués                    | `_app.tsx` unique (absent ici)              |
 * | `cookies()` / `headers()`                 | `context.req`                               |
 *
 * Les deux routeurs cohabitent dans le même projet ; une URL appartient à l'un OU à l'autre.
 * Le proxy (`proxy.ts`) protège aussi cette page : sans session, redirection vers /login.
 *
 * Limite instructive : les modules marqués `import "server-only"` (`api-client.ts`, `tokens.ts`)
 * sont REFUSÉS par le Page Router au build (« only available in Server Components »). Cette page
 * fait donc son propre appel `fetch`, avec le même schéma Zod.
 *
 * Volontairement en HTML brut : le design system (MUI + Emotion) est branché sur l'App Router
 * (`ThemeRegistry`), le brancher ici demanderait un `_app.tsx` et un `_document.tsx` dédiés.
 */
export const getServerSideProps = (async (context) => {
  // `headers()` de l'App Router n'existe pas ici : le cookie de session se lit dans `context.req`.
  const token = await getToken({
    req: { headers: context.req.headers as Record<string, string> },
    secret: process.env.AUTH_SECRET,
    secureCookie: process.env.AUTH_URL?.startsWith("https://") ?? false,
  });
  if (!token?.accessToken || token.error) {
    return { redirect: { destination: "/login?callbackUrl=/pages-router-demo/products", permanent: false } };
  }

  // Jeton périmé : le proxy vient de le rafraîchir, mais le nouveau cookie est dans la RÉPONSE.
  // On renvoie le navigateur sur la même URL : il reviendra avec le cookie à jour.
  if (token.expiresAt && token.expiresAt * 1000 < Date.now() + 10_000) {
    return { redirect: { destination: context.resolvedUrl, permanent: false } };
  }

  const page = Math.max(1, Number(context.query.page) || 1);
  const response = await fetch(`${process.env.API_URL}/api/products?page=${page}&size=10`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token.accessToken}` },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`GET /api/products → ${response.status}`);

  const result = productPageSchema.parse(await response.json());
  return { props: { result, user: token.name ?? token.email ?? "" } };
}) satisfies GetServerSideProps<{ result: ProductPage; user: string }>;

export default function PagesRouterProducts({ result, user }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 800, margin: "2rem auto", padding: "0 1rem" }}>
      <Head>
        <title>Produits (Page Router)</title>
      </Head>
      <p>
        <Link href="/products">← Retour à l&apos;application (App Router)</Link>
      </p>
      <h1>Produits — version Page Router</h1>
      <p>
        Connecté : {user}. Page {result.page} sur {Math.max(result.totalPages, 1)}, {result.totalElements} produits.
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left" }}>N°</th>
            <th style={{ textAlign: "left" }}>Produit</th>
            <th style={{ textAlign: "right" }}>Prix</th>
          </tr>
        </thead>
        <tbody>
          {result.content.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td>{product.title}</td>
              <td style={{ textAlign: "right" }}>
                {product.price.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <nav aria-label="Pagination" style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
        {/* Liens simples : chaque clic redemande la page au serveur (getServerSideProps). */}
        {result.page > 1 && <a href={`?page=${result.page - 1}`}>← Précédente</a>}
        {result.page < result.totalPages && <a href={`?page=${result.page + 1}`}>Suivante →</a>}
      </nav>
    </main>
  );
}
