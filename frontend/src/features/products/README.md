# Fonctionnalité « Produits » — côté frontend

Ce dossier rassemble la logique produits **indépendante des écrans**. Les écrans eux-mêmes
sont dans `app/(app)/products/`, car leur emplacement définit les URL (routage par fichiers).

Pendant côté backend : [`backend/src/main/java/fr/atelier/socle/product/README.md`](../../../../backend/src/main/java/fr/atelier/socle/product/README.md).

## Vue d'ensemble

```mermaid
flowchart LR
  subgraph Navigateur
    F[ProductFilter / ProductTable<br/>écrivent l'URL]
    PF[ProductForm<br/>useActionState]
  end
  subgraph "Serveur Next.js"
    P[page.tsx<br/>Server Components]
    Q[queries.ts<br/>&quot;use cache&quot;]
    A[actions/*.ts<br/>Server Actions]
    BFF[app/api/products<br/>Route Handlers]
    C[lib/api-client.ts<br/>server-only]
  end
  API[(API Spring Boot<br/>:6080)]

  F -- "?q=…&sort=…" --> P
  P --> Q --> C
  PF -- POST --> A --> C
  A -. updateTag .-> Q
  BFF --> C
  C --> API
```

Le navigateur ne parle **jamais** directement à Spring Boot : tout passe par le serveur Next.js,
qui ajoute le jeton de l'utilisateur (branche `secure`, voir [`src/lib/auth/README.md`](../../lib/auth/README.md)).

## Les fichiers et leur rôle

| Fichier | Rôle | Équivalent Angular / Spring |
|---|---|---|
| `search-params.ts` | Lecture et écriture de la recherche dans l'URL (`q`, `sort`), étiquettes de cache, lien de retour sécurisé | paramètres de route (`ActivatedRoute.queryParams`) |
| `queries.ts` | Lectures côté serveur (mises en cache en `minimalist`, par utilisateur en `secure`) | service (`@Cacheable` en `minimalist`) |
| `product-form.ts` | Règles du formulaire (Zod), partagées navigateur / serveur | validateurs de `FormGroup` / `@Valid` |
| `useProductSearchNavigation.ts` | Modifie la recherche **en modifiant l'URL** (`router.replace` + `useTransition`) | `router.navigate([], { queryParams })` |
| `useUnsavedChangesGuard.ts` | Avertit avant de quitter une page modifiée | guard `CanDeactivate` |
| `../../actions/createProduct.ts`, `updateProduct.ts` | Server Actions : validation, appel API, invalidation du cache, redirection | contrôleur `@PostMapping` / `@PutMapping` |
| `../../actions/save-product.ts` | Étapes communes aux deux actions (non exposé au navigateur) | méthode de service privée |

## Les écrans (`app/(app)/products/`)

| URL | Fichier | Rendu |
|---|---|---|
| `/products?q=&sort=` | `page.tsx` + `ProductFilter.tsx` + `ProductTable.tsx` | ◐ en-tête statique, résultats en streaming |
| `/products/42` | `[id]/page.tsx` + `[id]/ProductDetailClient.tsx` | ◐ coquille statique, fiche en cache |
| `/products/42/edit` | `[id]/edit/page.tsx` + `ProductForm.tsx` | ◐ |
| `/products/new` | `new/page.tsx` + `ProductForm.tsx` | ○ entièrement statique |
| produit inconnu | `[id]/not-found.tsx` | déclenché par `notFound()` |
| en cours / en erreur | `loading.tsx`, `error.tsx` | toute la rubrique |
| démonstration | `layout.tsx`, `template.tsx`, `MountStamp.tsx` | heures de montage (développement uniquement) |

Le BFF (`app/api/products/`) et le diagnostic (`app/api/health/`) sont décrits dans leurs fichiers.

## Deux parcours commentés

### 1. Une recherche

1. L'utilisateur tape « mascara ». `AppSearchField` attend 300 ms sans frappe.
2. `useProductSearchNavigation` remplace l'URL par `/products?q=mascara`, dans une transition.
3. Next.js demande au serveur la nouvelle page. `page.tsx › ProductSearchSection` lit
   `searchParams` et le transforme en `{ q: "mascara", sort: "relevance" }`.
4. Le `<Suspense key="mascara|relevance">` est nouveau : son squelette s'affiche.
5. `searchProductsCached` cherche dans le cache, sinon appelle `GET /api/products?q=mascara`.
6. Les résultats sont envoyés en streaming et remplacent le squelette.

L'URL est la seule source de vérité : rafraîchir la page, la partager ou revenir en arrière
donne exactement le même écran.

### 2. Une modification

1. `[id]/edit/page.tsx` charge le produit et passe au formulaire `updateProduct.bind(null, 42)`.
2. À chaque frappe, `ProductForm` revalide avec `validateProductForm`. Les erreurs ne
   s'affichent qu'après la sortie du champ. Le bouton reste désactivé tant que le formulaire est invalide ou inchangé.
3. À l'envoi, `useActionState` appelle la Server Action **sur le serveur** et passe `isPending` à `true`.
4. `updateProduct` revalide (le navigateur peut être contourné), appelle `PUT /api/products/42`,
   puis traduit un éventuel 400 en erreurs par champ.
5. En cas de succès : `redirect("/products/42?saved=1")`. (En `minimalist`, `updateTag`
   invalidait d'abord le cache de la fiche et des listes.) En `secure`, l'action vérifie aussi
   le rôle `product-editor` (`requireEditor`) avant tout.
6. La fiche s'affiche déjà à jour, avec le toast « Produit enregistré. ».

## Le cache : `minimalist` contre `secure`

| | Branche `minimalist` | Branche `secure` (ici) |
|---|---|---|
| Lectures | `"use cache"` + `cacheLife("minutes")` + `cacheTag` | Rendues à chaque requête, avec le jeton de l'utilisateur ; `cache()` de React évite le double appel métadonnées/page |
| Après une écriture | `updateTag` (Server Action), `revalidateTag(…, { expire: 0 })` (BFF) | Rien à invalider |
| Pourquoi | Données identiques pour tous, aucun droit en jeu | Un cache partagé ne lit pas la session, et partager une réponse obtenue avec les droits d'un utilisateur est une fuite classique |

`git diff minimalist secure -- frontend/src/features/products/queries.ts` montre le changement.
Dans les deux cas, `next build` n'appelle jamais l'API.

## Essayer

```bash
# Recherche et tri pilotés par l'URL
open "http://localhost:6030/products?q=mascara&sort=price,asc"
# Erreur simulée → error.tsx et bouton « Réessayer »
open "http://localhost:6030/products?simulateError=1"
# Produit inconnu → not-found.tsx
open "http://localhost:6030/products/9999"
# Proxy : ancienne adresse redirigée, en-tête de démonstration
curl -sI http://localhost:6030/produits/1 | grep -i location
curl -sI http://localhost:6030/products | grep -i x-demo-proxy
# BFF et diagnostic
curl -s "http://localhost:6030/api/products?q=mascara"
curl -s http://localhost:6030/api/health
```

## Ajouter un champ (par exemple « stock »)

1. Backend : suivre « Ajouter un champ » du README backend (migration, entité, DTO, entrée).
2. `src/types/product.ts` : ajouter le champ au schéma `productSchema`.
3. `src/lib/api-client.ts` : l'ajouter à `ProductPayload`.
4. `product-form.ts` : règle Zod, `FIELD_LABELS`, `readProductForm`.
5. `app/(app)/products/ProductForm.tsx` : un `AppTextField` de plus et sa valeur initiale
   dans `new/page.tsx` et `[id]/edit/page.tsx`.
6. Facultatif : une colonne dans `ProductTable.tsx`, une ligne dans la fiche `[id]/page.tsx`.

TypeScript signale chaque endroit oublié à partir de l'étape 2.
