# Socle Next.js / Spring Boot — Session 2

Dépôt de l'atelier. Chaque branche correspond à une étape et contient la précédente :

| Branche | Contenu |
|---|---|
| `start` | Point de départ : le code React/Vite réalisé en session 1 (`frontend/`) et les maquettes fonctionnelles (`maquette/`). |
| `minimalist` | API Spring Boot (`backend/`), frontend Next.js 16 avec design system, concepts fondateurs de Next.js sur le domaine Produits, orchestration Docker (`docker/`). |
| `secure` | `minimalist` + authentification OIDC avec Keycloak *(en cours)*. |

## Ports

| Service | Port |
|---|---|
| Frontend Next.js | `6030` |
| Backend Spring Boot | `6080` |
| Keycloak (branche `secure`) | `6090` |

## Lancer avec Docker (recommandé)

Prérequis : Docker Desktop (Compose v2). Ni Node ni Java ne sont nécessaires.

```bash
docker compose -f docker/docker-compose.yml up --build
```

- Application : <http://localhost:6030>
- API : <http://localhost:6080/api/products>
- Diagnostic : <http://localhost:6030/api/health>

Arrêt : `docker compose -f docker/docker-compose.yml down`. Détails dans [`docker/README.md`](docker/README.md).

## Lancer sans Docker (développement)

Prérequis : JDK 21 et Node.js 24.

```bash
# Terminal 1 — API sur :6080 (base H2 en mémoire, rechargée à chaque démarrage)
cd backend
./mvnw spring-boot:run

# Terminal 2 — frontend sur :6030
cd frontend
cp .env.example .env.local   # API_URL=http://localhost:6080
npm install
npm run dev
```

## Où lire la suite

| Sujet | Document |
|---|---|
| API Produits (couches, routes, parcours) | [`backend/src/main/java/fr/atelier/socle/product/README.md`](backend/src/main/java/fr/atelier/socle/product/README.md) |
| Écrans Produits et concepts Next.js | [`frontend/src/features/products/README.md`](frontend/src/features/products/README.md) |
| Design system | [`frontend/src/design-system/README.md`](frontend/src/design-system/README.md) |
| Images Docker et orchestration | [`docker/README.md`](docker/README.md) |
