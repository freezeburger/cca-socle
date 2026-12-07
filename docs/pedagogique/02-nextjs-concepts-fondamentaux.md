# 02 — Concepts fondamentaux de Next.js (App Router)

Branche : `minimalist` (sauf mention). Tous les exemples portent sur le même domaine : les Produits.

## Objectifs

- Distinguer **Server Component** et **Client Component**, et placer la frontière au bon endroit.
- Écrire une mutation avec une **Server Action**, une API avec un **Route Handler**.
- Comprendre le **cache** et le **streaming** de Next.js 16 (Cache Components).
- Reconnaître les fichiers spéciaux : `layout`, `template`, `loading`, `error`, `not-found`, `proxy`.

## 1. Server Component (par défaut)

Fichier : `app/(app)/products/page.tsx`

Un composant de `app/` s'exécute **sur le serveur** sauf indication contraire. Il peut être
`async` et attendre des données directement ; son code n'est pas envoyé au navigateur.

```tsx
export default async function ProductDetailPage({ params }: PageProps<"/products/[id]">) {
  const product = await getProduct(Number((await params).id)); // exécuté sur le serveur
  return <h1>{product.title}</h1>;
}
```

**Pourquoi c'est important** : moins de JavaScript envoyé, accès direct aux secrets serveur
(adresse de l'API, jetons), premier affichage complet.

## 2. Client Component (`"use client"`)

Fichier : `app/(app)/products/ProductFilter.tsx`

Nécessaire dès qu'il faut un état (`useState`), un effet, un gestionnaire d'événement ou une
API du navigateur. `"use client"` marque une **frontière** : ce fichier et ce qu'il importe
partent dans le bundle du navigateur.

Règle pratique : garder les Client Components **petits et en feuille** de l'arbre. Une page
serveur peut afficher un Client Component et lui passer des données sérialisables — pas de
fonctions (voir `ProductTable.tsx`).

## 3. Server Action

Fichiers : `src/actions/createProduct.ts`, `updateProduct.ts`, utilisées par `ProductForm.tsx`

Une fonction marquée `"use server"`, appelée depuis un formulaire comme une fonction locale.
Next.js crée l'appel réseau (POST) à votre place.

```tsx
const [state, formAction, isPending] = useActionState(updateProduct.bind(null, id), initialState);
<form action={formAction}>…</form>
```

**Pourquoi** : pas de route API à écrire pour une mutation, validation côté serveur
obligatoire et naturelle, fonctionne même avant le chargement du JavaScript.

**Vigilance** : une Server Action est un point d'entrée public. Elle revalide toujours les
données et, en `secure`, vérifie les droits (`requireEditor`).

## 4. Route Handler (API Route)

Fichiers : `app/api/health/route.ts`, `app/api/products/route.ts` (le BFF)

Un fichier `route.ts` exporte des fonctions `GET`, `POST`… et répond avec un objet `Response`.
Utile quand un client a besoin d'une **API HTTP** : TanStack Query en `full`, une sonde de
santé pour Docker, un webhook.

## 5. Routes dynamiques et métadonnées

Fichier : `app/(app)/products/[id]/page.tsx`

`[id]` capture un segment d'URL. `generateMetadata` calcule le titre de l'onglet à partir du produit.

## 6. Cache Components : le « ISR moderne »

Fichier : `src/features/products/queries.ts` (branche `minimalist`)

Avec `cacheComponents: true` (Next.js 16), rien n'est mis en cache implicitement. On choisit :

```ts
async function getProductCached(id: number) {
  "use cache";
  cacheLife("minutes");   // durée de vie
  cacheTag(PRODUCTS_TAG, productTag(id)); // étiquettes pour invalider
  return getProduct(id);
}
```

Après une écriture, la Server Action appelle `updateTag(...)` : la prochaine lecture est fraîche.
La page devient une **coquille statique** (menu, en-têtes) + des **trous dynamiques** remplis
en streaming (*Partial Prerendering*, symbole ◐ dans la sortie de `next build`).

En `secure`, chaque lecture porte le jeton de l'utilisateur : le cache partagé est retiré
(voir [04](04-oidc-auth.md#7-conséquence-sur-le-rendu--la-fin-du-cache-partagé)).

## 7. Streaming et `<Suspense>`

Fichier : `app/(app)/products/page.tsx`

L'en-tête s'affiche immédiatement ; les résultats arrivent quand ils sont prêts, à la place
du `fallback`. Avec Cache Components, lire une donnée « de requête » (`searchParams`, cookies)
**doit** se faire sous un `<Suspense>` : c'est ce qui délimite la partie dynamique.

## 8. `loading.tsx`, `error.tsx`, `not-found.tsx`

| Fichier | Rôle |
|---|---|
| `products/loading.tsx` | Squelette pendant le chargement d'une page de la rubrique (un `<Suspense>` automatique) |
| `products/error.tsx` | Client Component affiché si le rendu échoue ; reçoit `{ error, retry }`. Essai : `/products?simulateError=1` |
| `products/[id]/not-found.tsx` | Affiché par `notFound()`. Sous streaming, le statut HTTP reste 200 (avec `noindex`) |

## 9. Layout contre template

Fichiers : `app/(app)/products/layout.tsx`, `template.tsx`

| | `layout.tsx` | `template.tsx` |
|---|---|---|
| Entre deux pages de la rubrique | **conservé** (état, focus, abonnements) | **recréé** |
| Usage typique | Structure, menus, fournisseurs de contexte | Animation d'entrée, mesure par page |

Démonstration (en `npm run dev`) : l'heure de montage du layout reste fixe en naviguant, celle du template change.

## 10. Proxy (ex-« middleware »)

Fichier : `frontend/proxy.ts`

Next.js 16 a renommé `middleware.ts` en `proxy.ts`. Il s'exécute **avant** le rendu de chaque
requête : redirections, en-têtes, et en `secure` la **garde d'authentification**.

- `minimalist` : `/produits/1` → redirection 308 vers `/products/1` ; en-tête `x-demo-proxy`.
- `secure` : sans session → `/login?callbackUrl=…` ; `/products/1/edit` sans rôle éditeur → fiche en lecture.

**Vigilance** : le proxy aiguille, il ne protège pas seul. Les pages, Server Actions et
l'API revérifient.

## 11. App Router contre Page Router

Voir [03](03-nextjs-app-vs-page-router.md) (branche `full`).

## Points de vigilance

- `"use client"` ne veut pas dire « rendu uniquement dans le navigateur » : un Client Component est aussi rendu en HTML sur le serveur, puis **hydraté**.
- Une fonction ne traverse pas la frontière serveur → client (sauf une Server Action).
- `next build` ne doit jamais appeler l'API : tout ce qui dépend des données est dynamique ou en cache à la demande.
