package fr.atelier.socle.security;

import java.util.Collection;
import java.util.List;
import java.util.Map;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Traduit les rôles Keycloak du jeton en autorités Spring Security.
 * <p>
 * Keycloak place les rôles du royaume dans un champ imbriqué :
 * <pre>{@code
 * "realm_access": { "roles": ["default-roles-atelier", "product-editor"] }
 * }</pre>
 * Spring Security, lui, attend des autorités préfixées par {@code ROLE_} pour
 * {@code hasRole("product-editor")}. Ce convertisseur fait le lien :
 * {@code product-editor} devient {@code ROLE_product-editor}.
 * <p>
 * Sans lui, Spring ne lirait que le champ standard {@code scope} et ne verrait aucun rôle :
 * toutes les écritures seraient refusées (403), même pour un éditeur.
 */
public class KeycloakRealmRoleConverter implements Converter<Jwt, Collection<GrantedAuthority>> {

    static final String ROLE_PREFIX = "ROLE_";

    @Override
    public Collection<GrantedAuthority> convert(Jwt jwt) {
        Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
        if (realmAccess == null || !(realmAccess.get("roles") instanceof List<?> roles)) {
            return List.of();
        }
        return roles.stream()
                .filter(String.class::isInstance)
                .map(role -> (GrantedAuthority) new SimpleGrantedAuthority(ROLE_PREFIX + role))
                .toList();
    }
}
