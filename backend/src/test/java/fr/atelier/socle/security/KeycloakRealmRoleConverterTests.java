package fr.atelier.socle.security;

import java.time.Instant;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;

import static org.assertj.core.api.Assertions.assertThat;

/** Test unitaire pur (sans Spring) de la conversion des rôles Keycloak. */
class KeycloakRealmRoleConverterTests {

    private final KeycloakRealmRoleConverter converter = new KeycloakRealmRoleConverter();

    @Test
    void realmRolesBecomePrefixedAuthorities() {
        Jwt jwt = token(Map.of("realm_access", Map.of("roles", List.of("product-editor", "offline_access"))));

        assertThat(converter.convert(jwt))
                .extracting(GrantedAuthority::getAuthority)
                .containsExactly("ROLE_product-editor", "ROLE_offline_access");
    }

    @Test
    void tokenWithoutRealmAccessHasNoAuthority() {
        assertThat(converter.convert(token(Map.of("scope", "openid")))).isEmpty();
    }

    private static Jwt token(Map<String, Object> claims) {
        return Jwt.withTokenValue("token")
                .header("alg", "none")
                .claims(c -> c.putAll(claims))
                .issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(60))
                .build();
    }
}
