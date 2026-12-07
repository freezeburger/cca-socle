# Authentification — côté frontend (branche `secure`)

Connexion OIDC « Authorization Code + PKCE » avec Keycloak, réalisée **par le serveur Next.js**
grâce à Auth.js (`next-auth` v5). Le navigateur ne voit jamais ni le mot de passe, ni les jetons.

Pendant côté API : [`backend/src/main/java/fr/atelier/socle/security/README.md`](../../../../backend/src/main/java/fr/atelier/socle/security/README.md).
Keycloak (royaume, thèmes) : [`docker/keycloak/README.md`](../../../../docker/keycloak/README.md).

## Le parcours complet

```mermaid
sequenceDiagram
  actor U as Navigateur
  participant N as Next.js (serveur)
  participant K as Keycloak
  participant B as API Spring Boot
  U->>N: GET /products/12/edit (sans session)
  N-->>U: 307 /login?callbackUrl=/products/12/edit (proxy.ts)
  U->>N: « Se connecter » (Server Action login)
  N-->>U: 302 Keycloak /auth (state, nonce, défi PKCE)
  U->>K: e-mail + mot de passe (thème atelier ou atelier-react)
  K-->>U: 302 /api/auth/callback/keycloak?code=…
  U->>N: callback
  N->>K: POST /token (code + vérificateur PKCE + secret client) — adresse interne
  K-->>N: access_token, refresh_token, id_token
  N-->>U: cookie de session chiffré HttpOnly + 302 /products/12/edit
  U->>N: GET /products/12/edit (cookie)
  N->>B: GET /api/products/12 + Authorization: Bearer access_token
  B-->>N: 200
  N-->>U: HTML
```

## Les fichiers

| Fichier | Rôle |
|---|---|
| `auth.ts` | Configuration Auth.js : fournisseur Keycloak, contrôles `pkce`/`state`/`nonce`, callbacks `jwt` (rangement et rafraîchissement des jetons), `session` (ce que voit le navigateur : nom, e-mail, rôles, **aucun jeton**), `redirect` (anti open-redirect) |
| `keycloak.ts` | Adresses publiques (navigateur) et internes (serveur) de Keycloak, lues à l'exécution |
| `tokens.ts` | Lecture des rôles dans le jeton, détection d'expiration, rafraîchissement (`refresh_token`) |
| `access-token.ts` | `getAccessToken()` : jeton de l'utilisateur courant pour appeler l'API (utilisé par `lib/api-client.ts`) |
| `guards.ts` | `requireSession`, `requireEditor` : contrôles dans les pages et Server Actions |
| `roles.ts` | `canEditProducts(session)` : affichage du bouton « Modifier » |
| `redirect.ts` | `safeCallbackPath` : seule une route interne est acceptée après connexion |
| `../../../proxy.ts` | Aiguillage avant rendu : guestGuard, authGuard, rôle d'écriture, 401 pour le BFF |
| `../../actions/auth.ts` | Server Actions `login` et `logout` (déconnexion fédérée Keycloak) |
| `../../../app/(public)/login/` | Page de connexion : un bouton, les erreurs de retour |
| `../../../app/(app)/UserMenu.tsx` | Nom, profil, « Déconnexion » dans la barre supérieure |

## Défense en profondeur : trois niveaux

| Niveau | Où | Rôle | Contournable ? |
|---|---|---|---|
| Affichage | `canEditProducts` (bouton « Modifier ») | Confort : ne pas proposer l'impossible | Oui (outils de développement) |
| Serveur Next.js | `proxy.ts`, puis `requireEditor` dans pages et Server Actions | Redirection propre, pas d'appel inutile | Non pour l'utilisateur, mais une erreur de configuration est vite arrivée |
| **API** | `SecurityConfig.java` | **Frontière de sécurité** : 401 sans jeton, 403 sans rôle | Non |

## Points d'attention

- **Variables d'environnement** : voir `frontend/.env.example`. `AUTH_SECRET` chiffre le cookie : le changer déconnecte tout le monde.
- **Rafraîchissement** : le jeton d'accès dure 1 minute dans le royaume de démonstration. Le
  proxy le renouvelle et met à jour le cookie dans la réponse ; la requête en cours le
  renouvelle en mémoire si besoin (`access-token.ts`). Si Keycloak refuse (session fermée),
  retour sur `/login?error=SessionExpired`.
- **Pages dynamiques** : les lectures portent le jeton de l'utilisateur, il n'y a donc plus de
  cache partagé (`"use cache"` retiré de `features/products/queries.ts`). Comparer avec la
  branche `minimalist`.
- **next-auth v5 est en bêta** (`5.0.0-beta.32`, version épinglée). Particularité rencontrée :
  avec une configuration paresseuse, `auth(callback)` renvoie une promesse de fonction (voir
  `proxy.ts`).

## Essayer

| Compte | Mot de passe | Droits |
|---|---|---|
| `viewer@atelier.local` | `viewer` | lecture |
| `editor@atelier.local` | `editor` | lecture + écriture (`product-editor`) |

```bash
curl -s http://localhost:6030/api/auth/session        # {} sans session, jamais de jeton
curl -s -i http://localhost:6030/api/products | head -1  # 401 sans session
curl -s -i "http://localhost:6030/products" | grep -i location  # → /login?callbackUrl=%2Fproducts
```
