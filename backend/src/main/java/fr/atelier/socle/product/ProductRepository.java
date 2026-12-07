package fr.atelier.socle.product;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


/**
 * Accès aux données des produits (patron <i>Repository</i>).
 *
 * <h2>Une interface sans implémentation</h2>
 * Spring Data JPA génère l'implémentation au démarrage. En héritant de {@link JpaRepository},
 * on obtient gratuitement {@code findAll}, {@code findById}, {@code save}, {@code deleteById},
 * {@code existsById}, la pagination, le tri, etc. On n'écrit que les requêtes spécifiques.
 * <p>
 * Les paramètres de type {@code <Product, Long>} indiquent l'entité gérée et le type de sa clé.
 */
public interface ProductRepository extends JpaRepository<Product, Long> {

    /**
     * Recherche simple : produits dont le titre <b>ou</b> la description contient {@code q},
     * sans tenir compte des majuscules ({@code lower(...)} des deux côtés).
     * <p>
     * La requête est écrite en JPQL : elle porte sur l'entité {@code Product} et ses champs Java,
     * pas sur la table SQL ; Hibernate la traduit en SQL pour la base utilisée (H2 ou PostgreSQL).
     * <p>
     * Sécurité : {@code :q} est un paramètre lié, jamais concaténé dans la chaîne de la requête.
     * Une saisie comme {@code ' or 1=1 --} est traitée comme du texte à rechercher : pas
     * d'injection SQL possible.
     *
     * <p>
     * Pagination (branche full) : le paramètre {@link Pageable} (numéro de page, taille, tri)
     * suffit. Spring Data ajoute {@code limit/offset} à la requête et exécute en plus un
     * {@code select count(*)} pour connaître le total : rien à écrire de plus.
     *
     * @param q        texte recherché (déjà débarrassé de ses espaces superflus)
     * @param pageable page demandée, taille et ordre (voir {@link ProductSort})
     */
    @Query("""
            select p from Product p
            where lower(p.title) like lower(concat('%', :q, '%'))
               or lower(p.description) like lower(concat('%', :q, '%'))
            """)
    Page<Product> search(@Param("q") String q, Pageable pageable);
}
