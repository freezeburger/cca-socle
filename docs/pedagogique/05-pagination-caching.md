# 05 — Pagination et cache

Branche : `full` (le cache serveur `"use cache"` est en `minimalist`, voir [02](02-nextjs-concepts-fondamentaux.md#6-cache-components--le--isr-moderne-)).

## Objectifs

- Concevoir une réponse paginée stable côté API.
- Garder l'URL comme **seule source de vérité** de l'écran.
- Utiliser TanStack Query : clés, fraîcheur, invalidation, annulation.
- Combiner rendu serveur (premier affichage) et chargement navigateur (suivants).

## 1. Côté API : `PageResponse`

`GET /api/products?q=&sort=&page=2&size=20`

```json
{ "content": [ … ], "page": 2, "size": 20, "totalElements": 194, "totalPages": 10 }
```

- `page` commence à **1** comme dans l'URL de l'écran ; Spring Data compte à partir de 0, la
  conversion est faite à un seul endroit (`ProductService`, `PageResponse.from`).
- `size` est borné (`@Max(100)`) : un client ne peut pas demander toute la base d'un coup.
- On n'expose pas l'objet `Page` de Spring Data : sa forme JSON est interne et peut changer.

## 2. L'URL comme état

`/products?q=mascara&sort=price,asc&page=2&size=10` décrit entièrement l'écran : on peut
la partager, la mettre en favori, revenir en arrière.

| Action | Effet sur l'URL | Historique |
|---|---|---|
| Changer de page | `page=3` | `pushState` : le bouton Retour revient à la page 2 |
| Taper une recherche, trier, changer la taille | `q`, `sort`, `size` ; `page` revient à 1 | `replaceState` : pas une entrée par lettre tapée |

`search-params.ts › nextSearch` applique la règle « filtre modifié → page 1 ».

## 3. TanStack Query

```mermaid
sequenceDiagram
  participant U as Utilisateur
  participant B as ProductBrowser (navigateur)
  participant C as Cache TanStack
  participant F as BFF /api/products
  participant A as API Spring
  U->>B: page 2
  B->>C: clé ["products","search",{…page:2}]
  C-->>B: absente
  B->>F: GET ?page=2 (signal)
  F->>A: GET ?page=2 + Bearer
  A-->>F: PageResponse
  F-->>B: JSON
  B->>C: mémorise (frais 30 s)
  U->>B: Retour (page 1)
  B->>C: clé page 1
  C-->>B: présente et fraîche → aucun appel
```

| Réglage | Valeur | Effet |
|---|---|---|
| `queryKey` | `["products", "search", {q, sort, page, size}]` | Une entrée de cache par combinaison |
| `staleTime` | 30 s | Pendant 30 s, la donnée est servie sans appel |
| `initialData` | 1re page rendue par le serveur | Pas de double chargement au premier affichage |
| `placeholderData: keepPreviousData` | — | La page précédente reste visible (atténuée) pendant le chargement |
| `signal` | transmis à `fetch` | Une recherche remplacée est **annulée** |
| `retry` | pas sur 401/403 | Inutile de réessayer sans droits |

**Invalidation** : après un enregistrement, `invalidateQueries({ queryKey: ["products"] })`
marque toutes les listes comme périmées (préfixe commun des clés).

## 4. Deux caches, deux rôles

| | Cache serveur Next.js (`"use cache"`) | Cache TanStack Query |
|---|---|---|
| Où | Serveur, partagé entre utilisateurs | Navigateur, propre à un onglet |
| Branche | `minimalist` | `full` |
| Compatible avec des données par utilisateur ? | Non (retiré en `secure`) | Oui |
| Invalidation | `updateTag` / `revalidateTag` | `invalidateQueries` |

## Points de vigilance

- Ne jamais appeler l'API Spring depuis le navigateur : TanStack Query appelle le **BFF**.
- Les DevTools TanStack (en `npm run dev`) montrent les clés et leur état : fresh, stale, fetching.
- Une pagination par numéro de page peut « sauter » ou répéter des éléments si les données changent entre deux pages ; une pagination par curseur règle ce cas, au prix d'URL moins lisibles.
