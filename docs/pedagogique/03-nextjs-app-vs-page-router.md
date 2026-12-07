# 03 — App Router contre Page Router

Branche : `full`.

## Objectifs

- Reconnaître un projet Page Router (`pages/`) et un projet App Router (`app/`).
- Comparer le chargement des données : `getServerSideProps` contre Server Components.
- Savoir ce qui ne se transpose pas d'un routeur à l'autre.

## 1. La même page, deux fois

| | App Router | Page Router |
|---|---|---|
| Fichier | `app/(app)/products/page.tsx` | `pages/pages-router-demo/products.tsx` |
| URL | `/products` | `/pages-router-demo/products` |
| Données | composant `async`, `await` dans le rendu | `getServerSideProps`, puis props |
| Composants | Server + Client Components | Tout le composant est envoyé et hydraté |
| Attente | `<Suspense>`, `loading.tsx`, streaming | La page entière attend toutes les données |
| Gabarit | `layout.tsx` imbriqués | `_app.tsx` unique |
| Requête | `cookies()`, `headers()` | `context.req` |
| Pagination | `pushState` + TanStack Query, sans aller-retour serveur | Liens : chaque page redemande le HTML |

Les deux routeurs cohabitent dans un même projet ; une URL appartient à l'un **ou** à l'autre.
Le proxy (`proxy.ts`) s'applique aux deux.

## 2. Le Page Router en code

```tsx
export const getServerSideProps = (async (context) => {
  const token = await getToken({ req: { headers: context.req.headers }, secret: process.env.AUTH_SECRET });
  const response = await fetch(`${process.env.API_URL}/api/products?page=1&size=10`, {
    headers: { Authorization: `Bearer ${token.accessToken}` },
  });
  return { props: { result: productPageSchema.parse(await response.json()) } };
}) satisfies GetServerSideProps;

export default function Page({ result }) { /* rendu */ }
```

Deux temps séparés : **charger** (serveur), puis **afficher** (serveur et navigateur).
Les props doivent être sérialisables en JSON : elles sont envoyées au navigateur.

## 3. Ce qui ne se transpose pas

Observé en construisant la démo :

- **`import "server-only"` est refusé** dans le Page Router (erreur au build). Le client API
  et l'aide sur les jetons du socle ne sont donc pas réutilisables tels quels : la démo fait
  son propre `fetch`.
- **`headers()`/`cookies()`** de `next/headers` n'existent pas : la requête est dans `context.req`.
- La présence d'un dossier `pages/` rend `useSearchParams()` et `usePathname()` typés
  « peut-être `null` » dans **tout** le projet (ils renvoient `null` sous le Page Router).
- Le design system (MUI + Emotion) est branché pour l'App Router (`ThemeRegistry`). Côté
  Page Router, il faudrait un `_app.tsx` et un `_document.tsx` dédiés : la démo reste en HTML brut.

## 4. Lequel choisir ?

Pour un nouveau projet : **App Router**, c'est le routeur sur lequel portent les évolutions
de Next.js. Le Page Router reste pris en charge ; on le rencontre dans les projets existants,
et une migration peut se faire page par page grâce à la cohabitation.

## Points de vigilance

- Une page du Page Router est toujours un composant « client » au sens App Router : tout son code part dans le navigateur.
- `getServerSideProps` s'exécute à **chaque** requête ; `getStaticProps` à la construction (équivalent ancien de l'ISR).
