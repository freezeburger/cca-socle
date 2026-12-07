package fr.atelier.socle.product;

import org.springframework.http.HttpStatus;
import org.springframework.web.ErrorResponseException;

/**
 * Levée quand un produit demandé n'existe pas (ou a été supprimé entre-temps).
 * <p>
 * En héritant de {@link ErrorResponseException}, l'exception porte elle-même sa réponse HTTP :
 * Spring la convertit automatiquement en 404 au format Problem Details (RFC 9457), sans
 * {@code try/catch} dans le contrôleur. Exemple de réponse :
 * <pre>{@code
 * HTTP/1.1 404 Not Found
 * Content-Type: application/problem+json
 *
 * { "status": 404, "title": "Produit introuvable",
 *   "detail": "Le produit n° 999 n'existe pas ou a été supprimé.",
 *   "instance": "/api/products/999" }
 * }</pre>
 * Le frontend s'appuie sur ce 404 pour afficher la page « Produit introuvable » (maquette 03).
 */
public class ProductNotFoundException extends ErrorResponseException {

    public ProductNotFoundException(Long id) {
        super(HttpStatus.NOT_FOUND);
        getBody().setTitle("Produit introuvable");
        getBody().setDetail("Le produit n° " + id + " n'existe pas ou a été supprimé.");
    }
}
