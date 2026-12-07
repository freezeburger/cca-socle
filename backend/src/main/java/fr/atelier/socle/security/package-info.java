/**
 * Sécurité de l'API (branche secure) : l'API est un « Resource Server » OAuth2.
 * <p>
 * Elle ne connaît ni mot de passe ni écran de connexion. Chaque requête porte un jeton d'accès
 * (JWT) émis par Keycloak ; Spring Security vérifie sa signature, son émetteur, son destinataire
 * et sa date d'expiration, puis applique les règles d'accès de {@link fr.atelier.socle.security.SecurityConfig}.
 * <p>
 * Voir le {@code README.md} de ce paquet.
 */
package fr.atelier.socle.security;
