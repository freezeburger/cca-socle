# 01 — Architecture du socle

Branches : toutes (la sécurité arrive en `secure`, TanStack Query en `full`).

## Objectifs

- Situer Next.js dans une architecture avec un backend Java existant.
- Expliquer pourquoi le navigateur ne parle **qu'au serveur Next.js** (modèle « BFF »).
- Lire l'arborescence du monorepo et savoir où chercher.

## 1. Vue d'ensemble

```mermaid
flowchart LR
  B[Navigateur] -- "HTML, Server Actions,<br/>/api/* (BFF)" --> N["Serveur Next.js<br/>:6030"]
  N -- "REST + Bearer" --> S["API Spring Boot<br/>:6080"]
  S --> DB[(H2 / Flyway)]
  B -. "page de connexion" .-> K["Keycloak<br/>:6090"]
  N -. "échange du code,<br/>rafraîchissement" .-> K
  S -. "clés publiques (JWKS)" .-> K
```

| Brique | Rôle | Technologie |
|---|---|---|
| Navigateur | Affiche, interagit, garde un cookie de session chiffré | React (hydraté), MUI |
| Serveur Next.js | Rend les pages, exécute les Server Actions, relaie les appels API (BFF), détient les jetons | Next.js 16, App Router |
| API | Règles métier, validation finale, sécurité | Spring Boot 4, Spring Data JPA, Spring Security |
| Base | Données Produits | H2 en mémoire, schéma versionné par Flyway |
| Fournisseur d'identité | Mots de passe, sessions SSO, jetons | Keycloak 26 (branche `secure`) |

## 2. Pourquoi un « BFF » ?

*Backend For Frontend* : un serveur dédié à l'interface, placé entre le navigateur et les API.
Ici, c'est le serveur Next.js lui-même.

| Sans BFF (SPA classique) | Avec BFF (ce socle) |
|---|---|
| Le navigateur appelle l'API directement | Le navigateur appelle le serveur Next.js |
| Jetons stockés dans le navigateur | Jetons dans un cookie chiffré `HttpOnly`, lus côté serveur uniquement |
| CORS à configurer sur l'API | Pas de CORS : même origine |
| Adresse de l'API publique | `API_URL` connue du serveur seul (`import "server-only"`) |

Toutes les lectures et écritures passent par [`frontend/src/lib/api-client.ts`](../../frontend/src/lib/api-client.ts) :
Server Components, Server Actions et Route Handlers (`app/api/products/`).

## 3. Le monorepo

```
session-2/
├── backend/            API Spring Boot (Java 21, Maven)
├── frontend/           Next.js : app/ (écrans), src/ (logique, design system), pages/ (démo full)
├── keycloak-theme/     Thème de connexion React (Keycloakify), branche secure
├── docker/             docker-compose.yml, image Keycloak, royaume de démonstration
└── docs/               cette documentation
```

Repères dans `frontend/` :

| Dossier | Contenu |
|---|---|
| `app/` | Routage par fichiers : un dossier = un segment d'URL. `(app)` et `(public)` sont des groupes de routes (absents de l'URL) |
| `src/features/` | Logique par fonctionnalité (produits, notifications…), indépendante des écrans |
| `src/actions/` | Server Actions |
| `src/lib/` | Client API, authentification |
| `src/design-system/` | Composants d'interface (MUI encapsulé) |

## 4. Ports

| Service | Port |
|---|---|
| Frontend Next.js | 6030 |
| API Spring Boot | 6080 |
| Keycloak | 6090 (santé : 9000, interne au conteneur) |

## Points de vigilance

- « Server » dans Next.js désigne le **serveur Next.js**, pas Spring Boot. Deux serveurs, deux rôles.
- Le serveur Next.js ne contient **aucune règle métier** : il présente et relaie. La validation qui fait foi est celle de l'API.
- Dans Docker, `localhost` désigne le conteneur lui-même : les services se joignent par leur nom (`http://backend:6080`).
