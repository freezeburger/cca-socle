# Socle Next.js / Spring Boot — Session 2

Dépôt de l'atelier. Chaque branche correspond à une étape et contient la précédente :

| Branche | Contenu |
|---|---|
| `start` | Point de départ : le code React/Vite réalisé en session 1 (`frontend/`) et les maquettes fonctionnelles (`maquette/`). |
| `minimalist` | API Spring Boot (`backend/`), frontend Next.js 16 avec design system, concepts fondateurs de Next.js sur le domaine Produits, orchestration Docker (`docker/`). |
| `secure` | `minimalist` + authentification OIDC avec Keycloak (Auth.js côté Next.js, Resource Server côté Spring), deux thèmes de connexion. |
| `full` | `secure` + pagination (API et écran), TanStack Query via le BFF, notifications temps réel (patron Observateur, maquette 05), démo Page Router. |

## Ports

| Service | Port |
|---|---|
| Frontend Next.js | `6030` |
| Backend Spring Boot | `6080` |
| Keycloak (branches `secure`, `full`) | `6090` |

## Comptes de démonstration (branches `secure`, `full`)

| Compte | Mot de passe | Droits |
|---|---|---|
| `viewer@atelier.local` | `viewer` | lecture seule |
| `editor@atelier.local` | `editor` | lecture et écriture |
| Console Keycloak : `admin` | `admin` | administration |

## Lancer avec Docker (recommandé)

Prérequis : Docker Desktop (Compose v2). Ni Node ni Java ne sont nécessaires.

```bash
docker compose -f docker/docker-compose.yml up --build
```

- Application : <http://localhost:6030> (connexion avec un compte ci-dessus)
- Keycloak : <http://localhost:6090>
- API : <http://localhost:6080/api/products> (jeton requis : 401 sans)
- Diagnostic : <http://localhost:6030/api/health>
- Branche `full` : <http://localhost:6030/notifications>, <http://localhost:6030/pages-router-demo/products>

Thème de connexion React (variante B) : `KC_LOGIN_THEME=atelier-react docker compose -f docker/docker-compose.yml up --build`.

Arrêt : `docker compose -f docker/docker-compose.yml down`. Détails dans [`docker/README.md`](docker/README.md).

## Lancer sans Docker (développement)

Prérequis : JDK 21 et Node.js 24. Keycloak reste dans Docker.

```bash
# Terminal 0 — Keycloak sur :6090
docker compose -f docker/docker-compose.yml up -d --build keycloak

# Terminal 1 — API sur :6080 (base H2 en mémoire, rechargée à chaque démarrage)
cd backend
./mvnw spring-boot:run

# Terminal 2 — frontend sur :6030
cd frontend
cp .env.example .env.local   # API_URL et variables AUTH_* (voir le fichier)
npm ci
npm run dev
```

## Où lire la suite

| Sujet | Document |
|---|---|
| Cours : concepts, architecture, choix | [`docs/pedagogique/`](docs/pedagogique/README.md) |
| Lancer le socle pas à pas, par branche | [`docs/mise-en-oeuvre/`](docs/mise-en-oeuvre/README.md) |
| API Produits (couches, routes, parcours) | [`backend/src/main/java/fr/atelier/socle/product/README.md`](backend/src/main/java/fr/atelier/socle/product/README.md) |
| Écrans Produits et concepts Next.js | [`frontend/src/features/products/README.md`](frontend/src/features/products/README.md) |
| Design system | [`frontend/src/design-system/README.md`](frontend/src/design-system/README.md) |
| Images Docker et orchestration | [`docker/README.md`](docker/README.md) |
| Authentification côté Next.js | [`frontend/src/lib/auth/README.md`](frontend/src/lib/auth/README.md) |
| Sécurité de l'API | [`backend/src/main/java/fr/atelier/socle/security/README.md`](backend/src/main/java/fr/atelier/socle/security/README.md) |
| Keycloak, royaume et thèmes | [`docker/keycloak/README.md`](docker/keycloak/README.md), [`keycloak-theme/README.md`](keycloak-theme/README.md) |
| Patron Observateur et notifications | [`frontend/src/features/observable/README.md`](frontend/src/features/observable/README.md), [`frontend/src/features/notifications/README.md`](frontend/src/features/notifications/README.md) |
