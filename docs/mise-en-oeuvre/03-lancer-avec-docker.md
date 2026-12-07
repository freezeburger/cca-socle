# 03 — Lancer avec Docker

Une commande, depuis la racine du dépôt, quelle que soit la branche (sauf `start`).

```bash
docker compose -f docker/docker-compose.yml up -d --build
docker compose -f docker/docker-compose.yml ps     # attendre « healthy » partout
```

Arrêter : `docker compose -f docker/docker-compose.yml down` (la base H2 en mémoire est
réinitialisée au prochain démarrage, c'est voulu).

Détails des images et des choix : [`docker/README.md`](../../docker/README.md).

## Par branche

| Branche | Services | Images | Ouvrir |
|---|---|---|---|
| `start` | — (code de la session 1, sans Docker) | — | voir `frontend/README.md` de la branche |
| `minimalist` | backend, frontend | `atelier-socle/*:minimalist` | http://localhost:6030/products |
| `secure` | keycloak, backend, frontend | `atelier-socle/*:secure` | http://localhost:6030 → Se connecter |
| `full` | keycloak, backend, frontend | `atelier-socle/*:full` | http://localhost:6030/products, `/notifications`, `/pages-router-demo/products` |

Changer de branche : `down`, `git switch <branche>`, puis `up -d --build`. Les images de
chaque branche portent leur propre étiquette : revenir à une branche déjà construite est rapide.

## Durées du premier lancement

| Image | Premier build | Ensuite |
|---|---|---|
| backend | ~6 min (dépendances Maven) | quelques secondes (cache Maven) |
| frontend | ~2 min | ~1 min |
| keycloak (`secure`, `full`) | ~3 min (npm + Maven pour le thème React) | rapide si `keycloak-theme/` est inchangé |

Ordre de démarrage automatique : Keycloak prêt (~30 s) → backend prêt → frontend.

## Identifiants de démonstration (`secure`, `full`)

| Usage | Identifiant | Mot de passe |
|---|---|---|
| Lecteur | `viewer@atelier.local` | `viewer` |
| Éditeur | `editor@atelier.local` | `editor` |
| Console Keycloak (http://localhost:6090) | `admin` | `admin` |

Ces secrets sont des valeurs de **démonstration**, écrites en clair dans
`docker/docker-compose.yml` et `docker/keycloak/realm-export.json`. Hors poste de formation :
les remplacer par des variables d'environnement ou un gestionnaire de secrets.

## Changer de thème de connexion (`secure`, `full`)

```bash
KC_LOGIN_THEME=atelier-react docker compose -f docker/docker-compose.yml up -d keycloak   # thème React (B)
docker compose -f docker/docker-compose.yml up -d keycloak                                # thème CSS (A, défaut)
```

Sous PowerShell : `$env:KC_LOGIN_THEME="atelier-react"; docker compose … up -d keycloak`.

## Vérifier

```bash
curl -s http://localhost:6030/api/health          # {"status":"ok","backend":"up",…}
curl -s http://localhost:6080/actuator/health     # {"status":"UP"}
docker compose -f docker/docker-compose.yml logs -f backend
```

## Problèmes fréquents

| Symptôme | Cause probable |
|---|---|
| `port is already allocated` | Un service local tourne déjà sur 6030/6080/6090 : l'arrêter |
| Un service reste `starting` puis `unhealthy` | `docker compose … logs <service>` ; souvent un manque de mémoire pour Docker |
| 401 sur toute l'API après connexion | Adresse de Keycloak modifiée dans le compose : voir [`04-oidc-auth.md`](../pedagogique/04-oidc-auth.md#6-le-piège-de-ladresse-de-keycloak-sous-docker) |
| Connexion refusée après un changement de royaume | Le royaume n'est importé qu'à la création du conteneur : `down` puis `up` |
