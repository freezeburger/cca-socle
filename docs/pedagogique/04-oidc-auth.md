# 04 — Authentification OIDC : Keycloak, Auth.js et Spring Security

Branche : `secure`. Prérequis : [02](02-nextjs-concepts-fondamentaux.md) (concepts Next.js, Server Actions, proxy).

## Objectifs

À la fin de ce chapitre, vous savez :

- expliquer le flux **Authorization Code + PKCE** et le rôle de chaque acteur ;
- dire pourquoi l'application **ne voit jamais le mot de passe** et pourquoi le navigateur **ne voit jamais les jetons** ;
- distinguer **authentification** (qui êtes-vous ?) et **autorisation** (avez-vous le droit ?) ;
- situer les contrôles d'accès : proxy Next.js, pages et Server Actions, API ;
- diagnostiquer le piège de l'adresse de Keycloak sous Docker.

## 1. Les acteurs

| Acteur | Rôle OIDC | Dans le socle |
|---|---|---|
| L'utilisateur et son navigateur | *User agent* | Suit des redirections ; ne garde qu'un cookie chiffré |
| Keycloak | *Authorization server* / fournisseur d'identité | Vérifie le mot de passe, émet les jetons |
| Serveur Next.js | *Client* (confidentiel) | Lance la connexion, échange le code, garde les jetons, appelle l'API |
| API Spring Boot | *Resource server* | Vérifie le jeton à chaque requête, applique les rôles |

## 2. Le flux, pas à pas

Le diagramme complet est dans [`frontend/src/lib/auth/README.md`](../../frontend/src/lib/auth/README.md).

1. **Garde** : `/products/12/edit` sans session → `proxy.ts` redirige vers `/login?callbackUrl=…`.
2. **Demande** : « Se connecter » → Auth.js redirige vers Keycloak avec trois valeurs aléatoires gardées côté serveur :
   - `state` : la réponse correspondra à CETTE demande (anti-CSRF) ;
   - `nonce` : l'`id_token` sera lié à CETTE connexion (anti-rejeu) ;
   - `code_challenge` (PKCE) : empreinte d'un secret, le `code_verifier`.
3. **Authentification** : l'utilisateur saisit son mot de passe sur la page de **Keycloak**.
4. **Code** : Keycloak renvoie le navigateur sur `/api/auth/callback/keycloak?code=…&state=…`.
5. **Échange** : le **serveur** Next.js envoie à Keycloak le code + le `code_verifier` + le secret du client. Un code intercepté est inutile sans ces deux éléments.
6. **Session** : les jetons sont rangés dans un cookie **chiffré** (`AUTH_SECRET`), `HttpOnly` (illisible en JavaScript), `SameSite=Lax`.
7. **Appels** : `api-client.ts` lit le jeton côté serveur et ajoute `Authorization: Bearer …`.
8. **Vérification** : Spring vérifie signature, expiration, émetteur, destinataire, puis le rôle.

## 3. Ce que l'on n'a PAS fait, et pourquoi

| Approche écartée | Problème |
|---|---|
| Formulaire de connexion dans l'application, `POST /auth/login` (maquette d'origine) | L'application manipule le mot de passe : elle peut le journaliser, le divulguer, et doit implémenter verrouillage, MFA, réinitialisation… |
| Grant « mot de passe » (ROPC) | Même problème, et déconseillé par la norme OAuth 2.1. Désactivé dans le royaume (`directAccessGrantsEnabled: false`) |
| Jeton dans `localStorage` | Lisible par tout script de la page : une faille XSS suffit à le voler |
| Bibliothèque OIDC côté navigateur (ex. `oidc-client-ts`) | Les jetons vivent dans le navigateur ; acceptable pour une SPA pure, inutile avec un serveur Next.js |

## 4. Authentification ≠ autorisation : trois niveaux

| Niveau | Fichier | Nature |
|---|---|---|
| Affichage | `roles.ts › canEditProducts` | Confort : le bouton « Modifier » n'apparaît pas pour un lecteur |
| Serveur Next.js | `proxy.ts`, `guards.ts › requireEditor` | Aiguillage et revérification dans chaque page et Server Action d'écriture |
| API | `SecurityConfig.java` | **Frontière de sécurité** : 401 / 403 |

> Exercice : connecté comme `viewer`, envoyez un `PUT` sur l'API en contournant l'écran. Quelle couche vous arrête ?

## 5. Durée de vie, rafraîchissement, déconnexion

- Le jeton d'accès dure **1 minute** dans le royaume de démonstration (5 min est un ordre de grandeur courant).
- Le callback `jwt` d'Auth.js le renouvelle avec le `refresh_token` avant expiration (`tokens.ts`).
- Si Keycloak refuse (session SSO expirée, fermée par un administrateur) : `error: "RefreshTokenError"` → `/login?error=SessionExpired`.
- **Déconnexion fédérée** (`actions/auth.ts › logout`) : supprimer le cookie de l'application ne suffit pas, la session SSO de Keycloak reconnecterait l'utilisateur sans mot de passe. On redirige donc vers `end_session_endpoint` avec `id_token_hint`.

## 6. Le piège de l'adresse de Keycloak sous Docker

Le navigateur joint Keycloak via `localhost:6090` ; un conteneur ne le peut pas (`localhost` = lui-même) et utilise `keycloak:6090`. Or le jeton ne porte qu'**un** émetteur (`iss`).

| Qui | Adresse publique `localhost:6090` | Adresse interne `keycloak:6090` |
|---|---|---|
| Keycloak | `KC_HOSTNAME` → `iss` des jetons | accepté grâce à `KC_HOSTNAME_BACKCHANNEL_DYNAMIC` |
| Auth.js | `issuer`, page de connexion, déconnexion | échange du code, rafraîchissement |
| Spring | `issuer-uri` (comparaison avec `iss`) | `jwk-set-uri` (téléchargement des clés) |

Symptôme classique si on se trompe : 401 « invalid issuer » côté API, ou `fetch failed` côté Next.js.

## 7. Conséquence sur le rendu : la fin du cache partagé

En `minimalist`, les lectures étaient mises en cache pour tous (`"use cache"`). En `secure`, chaque lecture porte le jeton de l'utilisateur : les pages produits deviennent **dynamiques**. La coquille (menu, en-têtes) reste prérendue.

```bash
git diff minimalist secure -- frontend/src/features/products/queries.ts
```

## 8. Deux habillages pour la page de connexion

Comparatif dans [`docker/keycloak/README.md`](../../docker/keycloak/README.md) : thème FreeMarker + CSS (A) ou React avec les composants du design system via Keycloakify (B). Même flux, même sécurité.

## Pour aller plus loin

- RFC 6749 (OAuth 2.0), RFC 7636 (PKCE), OAuth 2.1 (brouillon), OpenID Connect Core 1.0.
- Documentation Auth.js, documentation Spring Security « OAuth 2.0 Resource Server JWT ».
