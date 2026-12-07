/**
 * API Produits du socle (Spring Boot).
 *
 * <h2>Rôle dans l'architecture</h2>
 * Le navigateur ne parle jamais directement à cette API : c'est le serveur Next.js
 * (Server Components, Server Actions, Route Handlers) qui l'appelle sur
 * {@code http://localhost:6080} (ou {@code http://backend:6080} dans Docker).
 * Cette API est donc la source de vérité des données et des règles de validation ;
 * le frontend, lui, se charge de l'affichage et de l'expérience utilisateur.
 *
 * <h2>Organisation des paquets</h2>
 * <ul>
 *   <li>{@link fr.atelier.socle.product} : tout ce qui concerne les produits, regroupé par
 *       fonctionnalité (contrôleur, service, dépôt, entité, DTO) plutôt que par couche
 *       technique. Ajouter une fonctionnalité = ajouter un paquet.</li>
 *   <li>{@link fr.atelier.socle.common} : éléments transverses (format des erreurs).</li>
 * </ul>
 *
 * <h2>Base de données</h2>
 * H2 en mémoire, créée au démarrage par les migrations Flyway de
 * {@code src/main/resources/db/migration} (V1 : schéma, V2 : jeu de données).
 */
package fr.atelier.socle;
