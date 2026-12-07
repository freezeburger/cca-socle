package fr.atelier.socle.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Console H2 (profil {@code dev} uniquement) : http://localhost:6080/h2-console.
 * <p>
 * Une seconde chaîne de filtres, limitée à {@code /h2-console/**} ({@code securityMatcher}) et
 * prioritaire ({@code @Order(1)}), ouvre la console sans jeton. La console est une page web
 * classique : elle a besoin des cadres HTML (frames) et de ses propres formulaires.
 * <p>
 * Hors profil {@code dev}, cette classe n'existe pas : la règle {@code denyAll} de
 * {@link SecurityConfig} ferme la console.
 */
@Configuration
@Profile("dev")
public class H2ConsoleSecurityConfig {

    @Bean
    @Order(1)
    SecurityFilterChain h2ConsoleSecurity(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/h2-console/**")
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
                .csrf(csrf -> csrf.disable());
        return http.build();
    }
}
