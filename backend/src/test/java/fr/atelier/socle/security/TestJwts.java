package fr.atelier.socle.security;

import java.util.List;
import java.util.Map;

import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

/**
 * Jetons simulés pour les tests MockMvc.
 * <p>
 * {@code jwt()} place directement un utilisateur authentifié dans le contexte de sécurité :
 * aucun Keycloak, aucune signature. Ce qu'on teste ici, ce sont les RÈGLES D'ACCÈS et la
 * conversion des rôles, pas la cryptographie (déjà testée par Spring Security).
 * <p>
 * Les rôles sont placés dans {@code realm_access.roles}, exactement comme dans un vrai jeton
 * Keycloak, puis convertis par notre {@link KeycloakRealmRoleConverter} : le test couvre donc
 * aussi la conversion.
 */
public final class TestJwts {

    private TestJwts() {
    }

    /** Utilisateur avec le rôle {@code product-editor}. */
    public static JwtRequestPostProcessor editor() {
        return withRoles("editor@atelier.local", "default-roles-atelier", "product-editor");
    }

    /** Utilisateur connecté sans rôle d'écriture. */
    public static JwtRequestPostProcessor viewer() {
        return withRoles("viewer@atelier.local", "default-roles-atelier");
    }

    private static JwtRequestPostProcessor withRoles(String username, String... roles) {
        return jwt()
                .jwt(token -> token
                        .claim("preferred_username", username)
                        .claim("realm_access", Map.of("roles", List.of(roles))))
                .authorities(new KeycloakRealmRoleConverter());
    }
}
