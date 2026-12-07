import "server-only";

/**
 * Adresses de Keycloak vues par le serveur Next.js.
 *
 * Keycloak a deux adresses en Docker (voir docker/docker-compose.yml) :
 * - PUBLIQUE (`AUTH_KEYCLOAK_ISSUER`, http://localhost:6090/…) : celle que le navigateur suit
 *   (page de connexion, déconnexion), et celle écrite dans les jetons (`iss`) ;
 * - INTERNE (`KEYCLOAK_INTERNAL_ISSUER`, http://keycloak:6090/…) : celle que le serveur
 *   Next.js utilise pour lui-même (échange du code, rafraîchissement). Depuis un conteneur,
 *   localhost désigne le conteneur, pas Keycloak.
 * Hors Docker, les deux sont identiques : la variable interne est alors facultative.
 *
 * Fonctions (et non constantes) : les variables d'environnement sont lues à l'exécution, pas
 * au `next build` (l'image Docker est construite sans connaître ces valeurs).
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name} (voir .env.example).`);
  return value;
}

export function keycloakConfig() {
  const publicIssuer = required("AUTH_KEYCLOAK_ISSUER");
  const internalIssuer = process.env.KEYCLOAK_INTERNAL_ISSUER || publicIssuer;
  const publicOidc = `${publicIssuer}/protocol/openid-connect`;
  const internalOidc = `${internalIssuer}/protocol/openid-connect`;

  return {
    clientId: required("AUTH_KEYCLOAK_ID"),
    clientSecret: required("AUTH_KEYCLOAK_SECRET"),
    issuer: publicIssuer,
    /** Navigateur → Keycloak : page de connexion. */
    authorizationEndpoint: `${publicOidc}/auth`,
    /** Navigateur → Keycloak : déconnexion (fin de la session SSO). */
    endSessionEndpoint: `${publicOidc}/logout`,
    /** Serveur → Keycloak : échange du code, rafraîchissement des jetons. */
    tokenEndpoint: `${internalOidc}/token`,
    /** Serveur → Keycloak : profil de l'utilisateur. */
    userinfoEndpoint: `${internalOidc}/userinfo`,
  };
}
