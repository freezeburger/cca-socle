package fr.atelier.socle.product;

import org.springframework.data.domain.Sort;

/**
 * Tris proposés dans la liste « Trier par » de la maquette 02.
 * <p>
 * Le paramètre d'URL {@code sort} est converti en l'une de ces valeurs. On ne passe jamais
 * directement à la base un nom de colonne fourni par le client : une liste fermée empêche de
 * trier sur un champ non prévu (ou inexistant, ce qui provoquerait une erreur 500).
 *
 * <table>
 *   <caption>Correspondance paramètre d'URL → tri</caption>
 *   <tr><th>{@code sort=}</th><th>Libellé maquette</th></tr>
 *   <tr><td>{@code relevance} (défaut)</td><td>Pertinence</td></tr>
 *   <tr><td>{@code title,asc} / {@code title,desc}</td><td>Titre A→Z / Z→A</td></tr>
 *   <tr><td>{@code price,asc} / {@code price,desc}</td><td>Prix croissant / décroissant</td></tr>
 * </table>
 */
public enum ProductSort {
    // Pas de score de pertinence avec une recherche « contient » : l'ordre du catalogue (id) en tient lieu.
    RELEVANCE("relevance", Sort.by("id")),
    TITLE_ASC("title,asc", Sort.by("title").ascending()),
    TITLE_DESC("title,desc", Sort.by("title").descending()),
    PRICE_ASC("price,asc", Sort.by("price").ascending()),
    PRICE_DESC("price,desc", Sort.by("price").descending());

    private final String value;
    private final Sort sort;

    ProductSort(String value, Sort sort) {
        this.value = value;
        this.sort = sort;
    }

    /**
     * Tri Spring Data correspondant. Les tris par titre ou prix sont complétés par l'id :
     * deux produits au même prix sortent toujours dans le même ordre, ce qui est indispensable
     * dès qu'on pagine (sinon un produit peut apparaître sur deux pages, ou sur aucune).
     */
    public Sort toSort() {
        return this == RELEVANCE ? sort : sort.and(Sort.by("id"));
    }

    /**
     * Convertit la valeur reçue dans l'URL. Une valeur absente ou inconnue donne le tri par
     * défaut plutôt qu'une erreur : un lien partagé avec un ancien paramètre reste utilisable.
     */
    public static ProductSort parse(String value) {
        if (value == null || value.isBlank()) {
            return RELEVANCE;
        }
        for (ProductSort candidate : values()) {
            if (candidate.value.equalsIgnoreCase(value.strip())) {
                return candidate;
            }
        }
        return RELEVANCE;
    }
}
