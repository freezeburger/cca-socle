# Paquet `security` — l'API comme « Resource Server » OAuth2

L'API ne gère **ni connexion, ni mot de passe, ni session**. Chaque requête porte un jeton
d'accès (JWT) émis par Keycloak, ajouté par le serveur Next.js :
`Authorization: Bearer eyJhbGciOi…`. Spring Security le vérifie puis applique les règles.

Pendant côté frontend : [`frontend/src/lib/auth/README.md`](../../../../../../../../frontend/src/lib/auth/README.md).

## Ce que vérifie Spring Security, dans l'ordre

| Vérification | Configuration | Échec |
|---|---|---|
| Présence du jeton | automatique | 401 |
| Signature (clés publiques de Keycloak, mises en cache) | `jwk-set-uri` | 401 |
| Expiration (`exp`) | automatique | 401 |
| Émetteur (`iss` = Keycloak attendu) | `issuer-uri` | 401 |
| Destinataire (`aud` contient `atelier-api`) | `audiences` | 401 |
| Règle d'accès de la route (rôle) | `SecurityConfig` | 403 |

Toutes ces valeurs sont dans `application.yml` (variables `KEYCLOAK_ISSUER_URI`,
`KEYCLOAK_JWK_SET_URI`).

## Les classes

| Classe | Rôle | Équivalent côté frontend |
|---|---|---|
| `SecurityConfig` | Règles d'accès par route et méthode HTTP, API sans état, CSRF désactivé (pas de cookie) | `proxy.ts` + `guards.ts` (mais ici, c'est la frontière qui fait autorité) |
| `KeycloakRealmRoleConverter` | `realm_access.roles` → `ROLE_product-editor` | `realmRolesOf` dans `tokens.ts` |
| `ProblemDetailsSecurityHandlers` | 401/403 au format Problem Details, comme les autres erreurs | `fieldErrorsOf`, messages de `save-product.ts` |
| `H2ConsoleSecurityConfig` | Console H2 ouverte en profil `dev` uniquement | — |

## Règles d'accès

| Requête | Accès |
|---|---|
| `GET /actuator/health` | public (healthcheck Docker) |
| `GET /api/**` | utilisateur connecté |
| `POST`, `PUT`, `DELETE /api/products/**` | rôle `product-editor` |
| tout le reste | refusé (`denyAll`) |

## Point d'attention : l'adresse de Keycloak en Docker

Le jeton contient `iss = http://localhost:6090/realms/atelier` (l'adresse vue par le
navigateur). Depuis le conteneur backend, `localhost` désigne le backend lui-même. D'où deux
propriétés distinctes :

- `issuer-uri` : l'adresse **publique**, uniquement **comparée** au champ `iss` ;
- `jwk-set-uri` : l'adresse **interne** (`http://keycloak:6090/…/certs`), réellement **appelée**
  pour télécharger les clés.

## Tests

```bash
./mvnw test
```

- `ApiSecurityTests` : une méthode par règle (401 sans jeton, lecteur, éditeur, route non listée, santé).
- `KeycloakRealmRoleConverterTests` : test unitaire pur de la conversion des rôles.
- `TestJwts` : jetons simulés avec `jwt()` de `spring-security-test` : rôles placés dans
  `realm_access.roles` comme un vrai jeton Keycloak, puis convertis par notre convertisseur.

La vérification cryptographique (signature, `iss`, `aud`) n'est pas simulée : elle est
validée de bout en bout avec le vrai Keycloak (`docker compose up`).
