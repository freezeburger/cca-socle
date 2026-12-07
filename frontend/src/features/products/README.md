# Fonctionnalité « Produits » — côté frontend

Ce dossier rassemble la logique produits **indépendante des écrans**. Les écrans eux-mêmes
sont dans `app/(app)/products/`, car leur emplacement définit les URL (routage par fichiers).

Pendant côté backend : [`backend/src/main/java/fr/atelier/socle/product/README.md`](../../../../backend/src/main/java/fr/atelier/socle/product/README.md).

## Vue d'ensemble

```mermaid
flowchart LR
  subgraph Navigateur
    F[ProductFilter / ProductTable<br/>écrivent l'URL]
    TQ[ProductBrowser<br/>TanStack Query]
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

  F -- "?q=…&sort=…&page=…" --> TQ
  TQ -- "GET /api/products" --> BFF
  P -- "1re page (SSR)" --> TQ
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
| `search-params.ts` | Lecture et écriture de la recherche dans l'URL (`q`, `sort`, `page`, `size`), `nextSearch` (retour en page 1 quand le filtre change), lien de retour sécurisé | paramètres de route (`ActivatedRoute.queryParams`) |
| `queries.ts` | Lectures côté serveur (mises en cache en `minimalist`, par utilisateur en `secure`) | service (`@Cacheable` en `minimalist`) |
| `useProductsQuery.ts` | Branche `full` : la liste chargée dans le navigateur via le BFF, avec cache, annulation et page précédente conservée pendant le chargement | service + `HttpClient` + `shareReplay` |
| `../query/QueryProvider.tsx` | Branche `full` : client TanStack Query (durée de fraîcheur 30 s, pas de nouvel essai sur 401/403), outils de développement | `provideHttpClient()` |
| `product-form.ts` | Règles du formulaire (Zod), partagées navigateur / serveur | validateurs de `FormGroup` / `@Valid` |
| `useProductSearchNavigation.ts` | Modifie la recherche **en modifiant l'URL** : `router.replace` en `minimalist` ; en `full`, `history.pushState` (changement de page) ou `replaceState` (filtres), sans aller-retour serveur | `router.navigate([], { queryParams })` |
| `useUnsavedChangesGuard.ts` | Avertit avant de quitter une page modifiée | guard `CanDeactivate` |
| `../../actions/createProduct.ts`, `updateProduct.ts` | Server Actions : validation, appel API, invalidation du cache, redirection | contrôleur `@PostMapping` / `@PutMapping` |
| `../../actions/save-product.ts` | Étapes communes aux deux actions (non exposé au navigateur) | méthode de service privée |

## Les écrans (`app/(app)/products/`)

| URL | Fichier | Rendu |
|---|---|---|
| `/products?q=&sort=&page=&size=` | `page.tsx` (1re page) + `ProductBrowser.tsx` (TanStack Query) + `ProductFilter.tsx` + `ProductTable.tsx` | ◐ en-tête statique, 1re page en streaming, puis navigateur |
| `/notifications?status=&level=` | `../notifications/page.tsx` + `NotificationCenter.tsx` | ◐ (voir [`features/observable/README.md`](../observable/README.md)) |
| `/pages-router-demo/products` | `pages/pages-router-demo/products.tsx` | ƒ Page Router (`getServerSideProps`), pour comparaison |
| `/products/42` | `[id]/page.tsx` + `[id]/ProductDetailClient.tsx` | ◐ coquille statique, fiche en cache |
| `/products/42/edit` | `[id]/edit/page.tsx` + `ProductForm.tsx` | ◐ |
| `/products/new` | `new/page.tsx` + `ProductForm.tsx` | ○ entièrement statique |
| produit inconnu | `[id]/not-found.tsx` | déclenché par `notFound()` |
| en cours / en erreur | `loading.tsx`, `error.tsx` | toute la rubrique |
| démonstration | `layout.tsx`, `template.tsx`, `MountStamp.tsx` | heures de montage (développement uniquement) |

Le BFF (`app/api/products/`) et le diagnostic (`app/api/health/`) sont décrits dans leurs fichiers.

## Deux parcours commentés

### 1. Une recherche (branche `minimalist` et `secure`)

1. L'utilisateur tape « mascara ». `AppSearchField` attend 300 ms sans frappe.
2. `useProductSearchNavigation` remplace l'URL par `/products?q=mascara`, dans une transition.
3. Next.js demande au serveur la nouvelle page. `page.tsx › ProductSearchSection` lit
   `searchParams` et le transforme en `{ q: "mascara", sort: "relevance" }`.
4. Le `<Suspense key="mascara|relevance">` est nouveau : son squelette s'affiche.
5. `searchProductsCached` cherche dans le cache, sinon appelle `GET /api/products?q=mascara`.
6. Les résultats sont envoyés en streaming et remplacent le squelette.

L'URL est la seule source de vérité : rafraîchir la page, la partager ou revenir en arrière
donne exactement le même écran.

### 1 bis. Une recherche paginée (branche `full`)

1. Premier affichage : `page.tsx` lit `searchParams`, charge la page demandée **sur le serveur**
   et la passe à `ProductBrowser` (`initialPage`). Le HTML arrive complet.
2. Clic sur « page 3 » : `useProductSearchNavigation` fait `history.pushState(…?page=3)`. Next.js
   synchronise `useSearchParams` **sans** redemander la page au serveur.
3. La clé de requête change (`["products", {…, page: 3}]`) : `useProductsQuery` appelle le BFF
   `GET /api/products?page=3`. Pendant le chargement, la page 2 reste affichée, atténuée
   (`placeholderData: keepPreviousData`).
4. Le BFF ajoute le jeton (serveur) et appelle Spring Boot ; la réponse est validée par Zod.
5. Retour arrière : la page 2 est dans le cache TanStack (fraîche 30 s) : affichage immédiat,
   **aucun** appel réseau.
6. Frappe rapide dans la recherche : chaque nouvelle clé annule la requête précédente
   (`signal` d'`AbortController` transmis à `fetch`).

`minimalist` contre `full`, en une phrase : le serveur rend chaque état de la liste, ou le
serveur rend le premier et le navigateur gère les suivants.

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
7. Branche `full` : `SavedToast` invalide aussi le cache TanStack des listes
   (`invalidateQueries(["products"])`) et publie une notification « Produit enregistré » ;
   un échec publie une notification d'erreur (`ProductForm`).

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
# Pagination (branche full) : regarder l'onglet Réseau en changeant de page, puis revenir en arrière
open "http://localhost:6030/products?page=2&size=10"
# Page Router, pour comparer
open "http://localhost:6030/pages-router-demo/products"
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
