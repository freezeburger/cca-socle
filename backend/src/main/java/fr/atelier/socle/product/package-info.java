/**
 * Fonctionnalité « Produits » : recherche, consultation, création, modification, suppression.
 *
 * <h2>Trajet d'une requête</h2>
 * <pre>
 * HTTP  ──►  ProductController   traduit HTTP ⇄ Java, déclenche la validation (@Valid)
 *       ──►  ProductService      règles métier, transactions
 *       ──►  ProductRepository   requêtes SQL générées par Spring Data JPA
 *       ──►  Product (entité)    ligne de la table product
 * </pre>
 * Au retour, l'entité est convertie en {@link fr.atelier.socle.product.ProductDto} :
 * c'est ce DTO, et lui seul, qui est sérialisé en JSON.
 *
 * <h2>Pourquoi trois couches pour un CRUD ?</h2>
 * Chaque couche a une seule raison de changer : le contrôleur si le contrat HTTP évolue,
 * le service si une règle métier évolue, le dépôt si la façon d'interroger la base évolue.
 * Sur un projet qui grandit, ce découpage évite qu'une modification en entraîne d'autres
 * en cascade, et permet de tester chaque partie isolément.
 */
package fr.atelier.socle.product;
