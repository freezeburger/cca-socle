# Orchestration Docker

```mermaid
flowchart LR
  B[Navigateur] -- ":6030" --> F
  B -- ":6090 (page de connexion)" --> K
  B -. ":6080 (curl, démo)" .-> A
  subgraph "Réseau Compose atelier-socle_default"
    F[frontend<br/>node server.js] -- "http://backend:6080<br/>+ Bearer" --> A[backend<br/>java -jar app.jar]
    F -- "http://keycloak:6090<br/>(jetons)" --> K[keycloak]
    A -- "http://keycloak:6090<br/>(clés publiques)" --> K
  end
```

Branche `secure` : Keycloak est joint par le **navigateur** via `localhost:6090` et par les
**conteneurs** via `keycloak:6090`. Voir [`keycloak/README.md`](keycloak/README.md).

Le navigateur ne parle qu'au frontend. Le frontend joint le backend par son **nom de service**
(`backend`), résolu par le DNS interne de Compose : c'est pourquoi `API_URL` vaut
`http://backend:6080` dans le conteneur et `http://localhost:6080` sur le poste.

## Commandes

```bash
# Construire et démarrer (premier lancement : quelques minutes, téléchargement des dépendances Maven)
docker compose -f docker/docker-compose.yml up --build -d

# État : les deux services doivent être « healthy »
docker compose -f docker/docker-compose.yml ps

# Journaux d'un service
docker compose -f docker/docker-compose.yml logs -f frontend

# Arrêter et supprimer les conteneurs (la base H2 en mémoire est perdue, c'est voulu)
docker compose -f docker/docker-compose.yml down
```

## Les images

| Service | Fichier | Build | Exécution | Utilisateur |
|---|---|---|---|---|
| backend | [`backend/Dockerfile`](../backend/Dockerfile) | `maven:3.9-eclipse-temurin-21-alpine` | `eclipse-temurin:21-jre-alpine` | `app` |
| frontend | [`frontend/Dockerfile`](../frontend/Dockerfile) | `node:24-alpine` | `node:24-alpine` | `node` |
| keycloak | [`keycloak/Dockerfile`](keycloak/Dockerfile) | `node:24-alpine` + `openjdk21-jdk` + `maven` (thème B) | `quay.io/keycloak/keycloak:26.8.2` (UBI, pas d'Alpine) | `keycloak` (uid 1000) |

Règles appliquées, et pourquoi :

| Règle | Gain |
|---|---|
| Images officielles uniquement | Provenance connue, correctifs de sécurité suivis par l'éditeur |
| Variante Alpine | Image de base de quelques Mo : moins de paquets, donc moins de failles potentielles |
| Multi-stage (build ≠ exécution) | Ni Maven, ni JDK, ni sources, ni dépendances de développement dans l'image finale |
| Versions épinglées dans des `ARG` | Builds reproductibles ; une montée de version = une ligne |
| Utilisateur non-root | Une application compromise n'a pas les droits root dans le conteneur |
| `.dockerignore` | Contexte de build réduit ; jamais de `node_modules` local ni de `.env` dans l'image |
| `HEALTHCHECK` | Ordre de démarrage garanti : Keycloak prêt → backend prêt (`/actuator/health`) → frontend |

### Frontend : le mode `standalone`

`output: "standalone"` (voir `frontend/next.config.ts`) fait produire à `next build` un
dossier `.next/standalone` contenant `server.js` et **seulement** les modules utilisés.
L'image démarre donc avec `node server.js`, pas `next start` (la CLI Next.js n'est pas embarquée).
Les fichiers `.next/static` et `public/` sont copiés à part, le mode standalone ne les
incluant pas.

Le build n'appelle jamais l'API : l'image se construit même si le backend est arrêté.

### Backend : le cache Maven

`RUN --mount=type=cache,target=/root/.m2` conserve les dépendances Maven entre deux builds,
hors de l'image. Après le premier build, une modification du code se reconstruit en
quelques secondes.

## Vérifier

```bash
docker compose -f docker/docker-compose.yml exec backend id    # uid=100(app)
docker compose -f docker/docker-compose.yml exec frontend id   # uid=1000(node)
curl -s http://localhost:6030/api/health                       # {"status":"ok","backend":"up",…}
```

## Problèmes fréquents

| Symptôme | Cause probable |
|---|---|
| `port is already allocated` | Un `npm run dev` ou `mvnw spring-boot:run` local occupe 6030/6080 : l'arrêter |
| frontend `unhealthy`, `/api/health` → `degraded` | Backend pas encore prêt ou arrêté : `docker compose … logs backend` |
| Miniatures « Image indisponible » | Le conteneur n'a pas d'accès Internet (proxy d'entreprise) : `next/image` télécharge les images côté serveur |
