# 02 — Lancer en local (sans Docker)

Pour développer : rechargement à chaud côté frontend, redémarrage rapide côté backend,
DevTools TanStack Query (branche `full`).

## Branche `minimalist`

Deux terminaux.

**1. Backend** (port 6080)

```bash
cd backend
./mvnw spring-boot:run          # Windows : mvnw.cmd spring-boot:run
```

Prêt quand le journal affiche `Started BackendApplication`. Essai : `curl http://localhost:6080/api/products?q=mascara`.

**2. Frontend** (port 6030)

```bash
cd frontend
cp .env.example .env.local      # une seule fois ; API_URL=http://localhost:6080 convient
npm ci                          # une seule fois (et après chaque changement de package-lock.json)
npm run dev
```

Ouvrir http://localhost:6030/products.

## Branches `secure` et `full`

Il faut en plus **Keycloak**. Le plus simple : le lancer seul avec Docker, le backend et le
frontend restant en local.

```bash
docker compose -f docker/docker-compose.yml up -d --build keycloak
```

Prêt en ~30 s (`docker compose -f docker/docker-compose.yml ps` → `healthy`). Puis :

1. Backend : `./mvnw spring-boot:run`. Les valeurs par défaut de `application.yml` visent déjà
   `http://localhost:6090/realms/atelier`.
2. Frontend : compléter `.env.local` à partir de `.env.example` :
   - `AUTH_SECRET` : une valeur aléatoire (`npx auth secret` ou `openssl rand -base64 32`) ;
   - `KEYCLOAK_INTERNAL_ISSUER` : **vide** hors Docker ;
   - les autres valeurs de l'exemple conviennent.
3. `npm run dev`, puis http://localhost:6030 → « Se connecter ».

Comptes de démonstration :

| E-mail | Mot de passe | Rôle |
|---|---|---|
| `viewer@atelier.local` | `viewer` | lecture seule |
| `editor@atelier.local` | `editor` | `product-editor` : création et modification |

Console d'administration Keycloak : http://localhost:6090 (`admin` / `admin`).

## Commandes utiles

| Commande | Où | Effet |
|---|---|---|
| `./mvnw test` | `backend/` | Tests de l'API (dont les règles de sécurité en `secure`) |
| `npm run lint` | `frontend/` | ESLint, dont l'interdiction d'importer MUI hors du design system |
| `npx tsc --noEmit` | `frontend/` | Vérification des types |
| `npm run build` | `frontend/` | Build de production (n'appelle jamais l'API) |
| `npm run dev` | `keycloak-theme/` | Branche `secure` : thème de connexion React seul, avec données fictives |

## Problèmes fréquents

| Symptôme | Cause probable |
|---|---|
| `API_URL n'est pas définie` | `.env.local` absent : `cp .env.example .env.local` |
| `/api/health` → `"backend":"down"` | Backend non démarré ou sur un autre port |
| Erreur `UnsupportedClassVersionError` | JDK < 21 : vérifier `java -version` |
| Après connexion : `fetch failed` | `KEYCLOAK_INTERNAL_ISSUER` renseigné hors Docker : le vider |
| `MissingSecret` (Auth.js) | `AUTH_SECRET` absent de `.env.local` |
| Changement de branche puis erreurs étranges | `npm ci` (dépendances différentes entre branches) ; supprimer `.next/` |
