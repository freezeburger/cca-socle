package fr.atelier.socle.product;

import java.math.BigDecimal;

/**
 * Produit tel qu'il est renvoyé par l'API (DTO : <i>Data Transfer Object</i>).
 * <p>
 * Exemple de JSON produit :
 * <pre>{@code
 * {
 *   "id": 12,
 *   "title": "Crème visage hydratante",
 *   "description": "Soin quotidien pour une peau douce et confortable.",
 *   "price": 24.90,
 *   "thumbnail": "https://cdn.example.com/creme.png"
 * }
 * }</pre>
 * Cette forme correspond exactement au schéma Zod {@code productSchema} du frontend, qui
 * valide la réponse à la réception : si l'un des deux côtés change, l'écart est détecté
 * immédiatement au lieu de produire un affichage incohérent.
 * <p>
 * Un {@code record} Java est l'équivalent d'un type TypeScript en lecture seule : champs
 * immuables, constructeur, accesseurs, {@code equals}/{@code hashCode}/{@code toString} générés.
 * Jackson le sérialise en JSON sans configuration.
 */
public record ProductDto(Long id, String title, String description, BigDecimal price, String thumbnail) {

    /**
     * Conversion entité → DTO. Visibilité paquet : seule la couche service du paquet
     * {@code product} fabrique des DTO.
     */
    static ProductDto from(Product product) {
        return new ProductDto(product.getId(), product.getTitle(), product.getDescription(),
                product.getPrice(), product.getThumbnail());
    }
}
