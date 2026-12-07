package fr.atelier.socle.product;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import fr.atelier.socle.common.PageResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

/**
 * Règles métier du catalogue : c'est la seule classe que le contrôleur appelle.
 *
 * <h2>Injection de dépendances</h2>
 * {@code @Service} déclare la classe à Spring, qui en crée une instance unique au démarrage et
 * lui fournit un {@link ProductRepository} via le constructeur. On ne fait jamais
 * {@code new ProductService(...)} soi-même : c'est Spring qui assemble les objets. Dans un test,
 * on peut donc fournir un dépôt factice au même constructeur.
 *
 * <h2>Transactions</h2>
 * {@code @Transactional(readOnly = true)} au niveau de la classe : chaque méthode publique
 * s'exécute dans une transaction en lecture seule (Hibernate s'épargne alors la détection des
 * modifications). Les méthodes qui écrivent redéclarent {@code @Transactional} sans
 * {@code readOnly} : tout ce qu'elles font est validé ensemble, ou annulé ensemble si une
 * exception survient. Les transactions sont placées ici, et non dans le contrôleur ou le dépôt,
 * car c'est le service qui sait ce qu'est une opération métier complète.
 */
@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    /**
     * Recherche dans le catalogue.
     *
     * @param q    texte recherché dans le titre et la description ; vide ou {@code null} = tout le catalogue
     * @param sort ordre des résultats
     * @param page numéro de page, à partir de 1
     * @param size nombre d'éléments par page
     * @return la page demandée (contenu éventuellement vide au-delà de la dernière page)
     */
    public PageResponse<ProductDto> search(String q, ProductSort sort, int page, int size) {
        // Spring Data numérote les pages à partir de 0, l'API à partir de 1.
        PageRequest pageable = PageRequest.of(page - 1, size, sort.toSort());
        Page<Product> products = (q == null || q.isBlank())
                ? repository.findAll(pageable)
                : repository.search(q.strip(), pageable);
        // Conversion entité → DTO à l'intérieur de la transaction : rien de ce qui sort du
        // service ne dépend encore de la session JPA.
        return PageResponse.from(products, ProductDto::from);
    }

    /**
     * @throws ProductNotFoundException si l'id n'existe pas (→ 404)
     */
    public ProductDto get(Long id) {
        return repository.findById(id)
                .map(ProductDto::from)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }

    /**
     * Enregistre un nouveau produit. Les données ont déjà été validées par le contrôleur.
     *
     * @return le produit enregistré, avec l'id attribué par la base
     */
    @Transactional
    public ProductDto create(ProductInput input) {
        Product saved = repository.save(
                new Product(input.title(), input.description(), input.price(), input.thumbnail()));
        return ProductDto.from(saved);
    }

    /**
     * Modifie un produit existant.
     *
     * @throws ProductNotFoundException si le produit a été supprimé entre-temps (→ 404, cas
     *                                  prévu par la maquette 04)
     */
    @Transactional
    public ProductDto update(Long id, ProductInput input) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
        // Pas de save() : l'entité lue est « gérée » par JPA pendant la transaction. Hibernate
        // compare son état à la fin de la méthode et écrit lui-même l'UPDATE nécessaire.
        product.update(input.title(), input.description(), input.price(), input.thumbnail());
        return ProductDto.from(product);
    }

    /**
     * Supprime un produit.
     *
     * @throws ProductNotFoundException si le produit n'existe pas : on signale l'erreur plutôt que
     *                                  de répondre « supprimé » pour une ressource inconnue
     */
    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new ProductNotFoundException(id);
        }
        repository.deleteById(id);
    }
}
