package fr.atelier.socle.security;

import java.io.IOException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.server.resource.web.BearerTokenAuthenticationEntryPoint;
import org.springframework.security.oauth2.server.resource.web.access.BearerTokenAccessDeniedHandler;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;

/**
 * Réponses 401 et 403 au format Problem Details (RFC 9457), comme les autres erreurs de l'API.
 * <p>
 * Par défaut, Spring Security renvoie ces statuts avec un corps vide. Le frontend afficherait
 * alors une erreur générique ; ici il reçoit un {@code title} exploitable.
 * <p>
 * Les gestionnaires standard sont conservés (délégation) : ils ajoutent l'en-tête
 * {@code WWW-Authenticate} prévu par la norme OAuth2 (motif du refus : jeton absent, expiré…).
 * <p>
 * Les messages sont fixes : on ne renvoie jamais le détail technique de l'échec de validation,
 * qui aiderait un attaquant à forger un jeton.
 */
final class ProblemDetailsSecurityHandlers {

    private ProblemDetailsSecurityHandlers() {
    }

    /** 401 : jeton absent, invalide ou expiré. */
    static AuthenticationEntryPoint authenticationEntryPoint() {
        BearerTokenAuthenticationEntryPoint standard = new BearerTokenAuthenticationEntryPoint();
        return (HttpServletRequest request, HttpServletResponse response, AuthenticationException exception) -> {
            standard.commence(request, response, exception);
            write(response, HttpStatus.UNAUTHORIZED, "Authentification requise",
                    "Jeton d'accès absent, invalide ou expiré.");
        };
    }

    /** 403 : jeton valide, mais rôle insuffisant (par exemple un lecteur qui tente une modification). */
    static AccessDeniedHandler accessDeniedHandler() {
        BearerTokenAccessDeniedHandler standard = new BearerTokenAccessDeniedHandler();
        return (HttpServletRequest request, HttpServletResponse response, AccessDeniedException exception) -> {
            standard.handle(request, response, exception);
            write(response, HttpStatus.FORBIDDEN, "Accès refusé",
                    "Votre profil ne permet pas cette opération.");
        };
    }

    private static void write(HttpServletResponse response, HttpStatus status, String title, String detail)
            throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        // JSON écrit à la main : les textes sont des constantes de cette classe, sans guillemets.
        response.getWriter().write("""
                {"type":"about:blank","title":"%s","status":%d,"detail":"%s"}"""
                .formatted(title, status.value(), detail));
    }
}
