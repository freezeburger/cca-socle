# Documentation pédagogique — session 2

Ces chapitres accompagnent le code du socle. Chacun précise la **branche** où le concept
apparaît : `git switch <branche>` avant de suivre les exemples.

| Branche | Ce qu'elle ajoute |
|---|---|
| `start` | Point de départ : le code React/Vite de la session 1 et les maquettes fonctionnelles |
| `minimalist` | API Spring Boot, frontend Next.js avec design system, concepts fondateurs, Docker |
| `secure` | Connexion OIDC (Keycloak), rôles, API protégée |
| `full` | Pagination, TanStack Query, notifications (patron Observateur), démo Page Router |

## Sommaire

1. [Architecture du socle](01-architecture.md) — qui parle à qui, et pourquoi le navigateur ne parle qu'au serveur Next.js
2. [Concepts fondamentaux de Next.js](02-nextjs-concepts-fondamentaux.md) — Server / Client Components, Server Actions, Route Handlers, proxy, cache, streaming…
3. [App Router contre Page Router](03-nextjs-app-vs-page-router.md) — la même page écrite deux fois
4. [Authentification OIDC](04-oidc-auth.md) — Keycloak, Auth.js, Spring Security
5. [Pagination et cache](05-pagination-caching.md) — `PageResponse`, TanStack Query, l'URL comme état
6. [Le patron Observateur](06-pattern-observable.md) — notifications, `BehaviorSubject`, lien avec RxJS
7. [Migrations Flyway](07-migrations-flyway.md) — versionner le schéma de la base
8. [Design system MUI](08-design-system-mui.md) — encapsuler une bibliothèque d'interface

Pour **lancer** le socle : [`docs/mise-en-oeuvre/`](../mise-en-oeuvre/README.md).

Chaque dossier important du code a aussi son `README.md` local, plus détaillé (fichiers, parcours commentés).
