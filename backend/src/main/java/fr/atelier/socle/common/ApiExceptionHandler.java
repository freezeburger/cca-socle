package fr.atelier.socle.common;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Format commun des réponses d'erreur de toute l'API.
 *
 * <h2>Principe</h2>
 * {@code @RestControllerAdvice} s'applique à tous les contrôleurs : au lieu de gérer les erreurs
 * dans chaque méthode, on les intercepte ici, une seule fois. Le format retenu est le standard
 * Problem Details (RFC 9457, type {@code application/problem+json}) : le frontend lit toujours
 * les mêmes champs ({@code status}, {@code title}, {@code detail}), quelle que soit l'erreur.
 * <p>
 * Hériter de {@link ResponseEntityExceptionHandler} fournit déjà ce format pour les erreurs
 * standard de Spring MVC (JSON illisible, méthode HTTP non supportée, ...). On ne surcharge que
 * le cas de la validation, pour y ajouter le détail par champ.
 *
 * <h2>Erreur de validation : exemple de réponse</h2>
 * <pre>{@code
 * HTTP/1.1 400 Bad Request
 * Content-Type: application/problem+json
 *
 * { "status": 400, "title": "Données invalides", "detail": "1 champ(s) à corriger.",
 *   "errors": { "price": "Le prix doit être supérieur ou égal à 0." } }
 * }</pre>
 * Les clés de {@code errors} sont les noms des champs du formulaire : la maquette 04 affiche
 * chaque message sous le champ concerné, sans traduction côté frontend.
 */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    /**
     * Appelée quand un corps annoté {@code @Valid} ne respecte pas ses règles.
     */
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        // Un seul message par champ (le premier) : c'est ce que le formulaire affiche.
        // LinkedHashMap conserve l'ordre des champs, utile pour le résumé d'erreurs.
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(error -> errors.putIfAbsent(error.getField(), error.getDefaultMessage()));

        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle("Données invalides");
        problem.setDetail(errors.size() + " champ(s) à corriger.");
        problem.setProperty("errors", errors);
        return ResponseEntity.badRequest().body(problem);
    }
}
