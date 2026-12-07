# Keycloak — fournisseur d'identité de l'atelier

Keycloak 26.8.2 (image officielle `quay.io/keycloak/keycloak`), en mode développement.
Console d'administration : <http://localhost:6090> (`admin` / `admin`).

## Contenu de ce dossier

| Fichier | Rôle |
|---|---|
| `Dockerfile` | Image : thème A copié, thème B compilé (étape Node + JDK + Maven), royaume importé |
| `Dockerfile.dockerignore` | Le contexte est la racine du dépôt : seuls les dossiers utiles sont envoyés |
| `realm-export.json` | Royaume `atelier`, importé au premier démarrage |
| `themes/atelier/login/` | Variante A : thème FreeMarker + CSS, hérite de `keycloak.v2` |

La variante B (Keycloakify) est dans [`keycloak-theme/`](../../keycloak-theme/README.md).

## Le royaume `atelier` (realm-export.json)

Le JSON n'accepte pas de commentaires : les choix sont expliqués ici.

| Réglage | Valeur | Pourquoi |
|---|---|---|
| `loginTheme` | `${KC_LOGIN_THEME:atelier}` | Variable d'environnement lue à l'import, `atelier` par défaut |
| `registrationEmailAsUsername`, `loginWithEmailAllowed` | `true` | L'identifiant est l'adresse e-mail (maquette 01) |
| `rememberMe` | `true` | Case « Rester connecté sur cet appareil » : session SSO longue (7 j d'inactivité) au lieu de 30 min |
| `resetPasswordAllowed`, `registrationAllowed` | `false` | Hors périmètre de l'itération ; activables sans toucher à l'application |
| `bruteForceProtected` | `true`, 5 échecs | Verrouillage progressif après échecs répétés |
| `accessTokenLifespan` | `60` s | Volontairement court, pour **voir** le rafraîchissement pendant la séance |
| Rôle `product-editor` | — | Écriture des produits (vérifié par l'API) |
| Client `atelier-frontend` | confidentiel, PKCE S256 | Secret connu du seul serveur Next.js ; PKCE en plus (défense en profondeur) |
| `directAccessGrantsEnabled` | `false` | Interdit le grant « mot de passe » (ROPC) : l'application ne doit jamais recevoir de mot de passe |
| `redirectUris`, `post.logout.redirect.uris` | adresses exactes | Keycloak refuse toute autre adresse de retour |
| Mapper « audience atelier-api » | `aud: atelier-api` | L'API vérifie que le jeton lui est destiné |
| Utilisateurs | `viewer@…` / `editor@…` | Mots de passe de démonstration : `viewer`, `editor` |

`--import-realm` n'importe que si le royaume n'existe pas : après modification du JSON,
recréer le conteneur (`docker compose … up -d --force-recreate keycloak`).

## Choisir le thème de connexion

```bash
# Variante A (défaut)
docker compose -f docker/docker-compose.yml up -d keycloak
# Variante B
KC_LOGIN_THEME=atelier-react docker compose -f docker/docker-compose.yml up -d keycloak
```

Démonstration à chaud : console d'administration → *Realm settings* → *Themes* → *Login theme*.

| | Variante A — `atelier` | Variante B — `atelier-react` |
|---|---|---|
| Technologie | FreeMarker + CSS, hérite de `keycloak.v2` | React + MUI, compilé par Keycloakify |
| Fidélité au design system | Bonne (valeurs des jetons recopiées en CSS) | Identique (mêmes composants importés) |
| Build | Aucun | Node + JDK + Maven (dans l'image) |
| Montée de version Keycloak | Comparer `login.ftl` avec celui de `keycloak.v2` | Suivre les versions de Keycloakify |
| Message | « Le login appartient au fournisseur d'identité : on l'habille. » | « UX 100 % maison, sans que l'application voie le mot de passe. » |

Dans les deux cas, le flux est le même et le mot de passe est envoyé **directement à Keycloak**.

## Adresse publique et adresse interne

```
KC_HOSTNAME=http://localhost:6090        # émetteur des jetons, adresse du navigateur
KC_HOSTNAME_BACKCHANNEL_DYNAMIC=true     # les conteneurs peuvent l'appeler via keycloak:6090
```

Voir aussi les commentaires de `docker/docker-compose.yml`.

## Vers la production

`start-dev` est réservé au développement. En production : `kc.sh build` puis `start`, TLS, base
PostgreSQL, secrets hors du dépôt, pas de compte `admin/admin`, durée de jeton de 5 minutes environ.
