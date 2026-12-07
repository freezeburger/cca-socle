package fr.atelier.socle.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Règles d'accès de l'API.
 * <p>
 * Lecture du tableau, de haut en bas (la première règle qui correspond s'applique) :
 * <table>
 *   <caption>Règles d'accès</caption>
 *   <tr><th>Requête</th><th>Accès</th></tr>
 *   <tr><td>{@code GET /actuator/health}</td><td>public (supervision Docker)</td></tr>
 *   <tr><td>{@code GET /api/**}</td><td>tout utilisateur connecté</td></tr>
 *   <tr><td>{@code POST, PUT, DELETE /api/products/**}</td><td>rôle {@code product-editor}</td></tr>
 *   <tr><td>tout le reste</td><td>refusé</td></tr>
 * </table>
 * « Tout le reste est refusé » ({@code denyAll}) : une nouvelle route oubliée ici est fermée
 * par défaut, plutôt qu'ouverte par erreur.
 * <p>
 * Cette vérification est la VRAIE frontière de sécurité. Le frontend masque le bouton
 * « Modifier » aux lecteurs et son proxy redirige les visiteurs non connectés, mais ce ne sont
 * que des conforts d'affichage : un appel direct à l'API doit être refusé ici.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    static final String EDITOR_ROLE = "product-editor";

    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
        http
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/**").permitAll()
                        // Page d'erreur interne de Spring : doit rester accessible pour produire les réponses d'erreur.
                        .requestMatchers("/error").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/products/**", "/api/products").hasRole(EDITOR_ROLE)
                        .requestMatchers(HttpMethod.PUT, "/api/products/**").hasRole(EDITOR_ROLE)
                        .requestMatchers(HttpMethod.DELETE, "/api/products/**").hasRole(EDITOR_ROLE)
                        .anyRequest().denyAll())
                // Jeton Bearer (JWT) vérifié à chaque requête, rôles Keycloak convertis.
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter()))
                        .authenticationEntryPoint(ProblemDetailsSecurityHandlers.authenticationEntryPoint())
                        .accessDeniedHandler(ProblemDetailsSecurityHandlers.accessDeniedHandler()))
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint(ProblemDetailsSecurityHandlers.authenticationEntryPoint())
                        .accessDeniedHandler(ProblemDetailsSecurityHandlers.accessDeniedHandler()))
                // API sans état : aucune session HTTP, l'identité est relue dans le jeton à chaque appel.
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // CSRF désactivé, et c'est sûr ici : l'attaque CSRF exploite un cookie envoyé
                // automatiquement par le navigateur. Cette API n'utilise pas de cookie : le jeton
                // est ajouté explicitement par le serveur Next.js dans l'en-tête Authorization.
                // Pas de CORS non plus : seul le serveur Next.js appelle l'API, jamais le navigateur.
                .csrf(csrf -> csrf.disable());
        return http.build();
    }

    /**
     * Construit l'utilisateur Spring à partir du jeton : rôles Keycloak → autorités, et nom
     * lisible ({@code preferred_username}, l'e-mail) plutôt que l'identifiant technique {@code sub}.
     */
    static JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(new KeycloakRealmRoleConverter());
        converter.setPrincipalClaimName("preferred_username");
        return converter;
    }
}
