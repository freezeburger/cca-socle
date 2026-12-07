package fr.atelier.socle.product;

import fr.atelier.socle.common.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

/**
 * Point d'entrée HTTP du catalogue : toutes les routes commencent par {@code /api/products}.
 *
 * <table>
 *   <caption>Routes exposées</caption>
 *   <tr><th>Méthode et URL</th><th>Usage (maquette)</th><th>Réponse</th></tr>
 *   <tr><td>{@code GET /api/products?q=&sort=&page=&size=}</td><td>Recherche paginée (02)</td><td>200 + page, ou 400</td></tr>
 *   <tr><td>{@code GET /api/products/{id}}</td><td>Détail (03)</td><td>200, ou 404</td></tr>
 *   <tr><td>{@code POST /api/products}</td><td>Création</td><td>201 + Location, ou 400</td></tr>
 *   <tr><td>{@code PUT /api/products/{id}}</td><td>Modification (04)</td><td>200, 400 ou 404</td></tr>
 *   <tr><td>{@code DELETE /api/products/{id}}</td><td>Suppression</td><td>204, ou 404</td></tr>
 * </table>
 *
 * <h2>Rôle du contrôleur</h2>
 * Traduire HTTP en appels Java et inversement : lire l'URL, les paramètres et le corps, choisir
 * le code de statut. Aucune règle métier ici ; elles sont dans {@link ProductService}.
 * <p>
 * {@code @RestController} indique que la valeur renvoyée par chaque méthode est le corps de la
 * réponse, converti en JSON par Jackson (et non le nom d'une page HTML à afficher).
 */
@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    /**
     * Recherche paginée.
     * <p>
     * Exemple : {@code GET /api/products?q=crème&sort=price,asc&page=2&size=20}
     * <p>
     * Tous les paramètres sont facultatifs : page 1, 20 éléments, ordre par défaut.
     * {@code @Min} / {@code @Max} sur les paramètres : Spring valide la méthode avant de
     * l'appeler ; {@code size=1000} est refusé (400) plutôt que de charger toute la base.
     *
     * @param q    texte recherché (titre ou description)
     * @param sort {@code relevance}, {@code title,asc}, {@code title,desc}, {@code price,asc} ou {@code price,desc}
     * @param page numéro de page, à partir de 1
     * @param size éléments par page, de 1 à 100 (l'écran propose 10, 20 ou 50)
     */
    @GetMapping
    public PageResponse<ProductDto> search(@RequestParam(required = false) String q,
                                           @RequestParam(required = false) String sort,
                                           @RequestParam(defaultValue = "1") @Min(1) int page,
                                           @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return service.search(q, ProductSort.parse(sort), page, size);
    }

    /**
     * Détail d'un produit. {@code @PathVariable} lit la partie {@code {id}} de l'URL.
     * Un id inexistant produit un 404 (voir {@link ProductNotFoundException}).
     */
    @GetMapping("/{id}")
    public ProductDto get(@PathVariable Long id) {
        return service.get(id);
    }

    /**
     * Création.
     * <p>
     * {@code @RequestBody} : le corps JSON est converti en {@link ProductInput}.
     * {@code @Valid} : ses règles de validation sont vérifiées avant d'entrer dans la méthode ;
     * en cas d'erreur, réponse 400 avec un message par champ (voir {@code ApiExceptionHandler}).
     * <p>
     * Réponse 201 Created, avec l'en-tête {@code Location} donnant l'URL du nouveau produit
     * (convention REST), par exemple {@code Location: http://localhost:6080/api/products/195}.
     */
    @PostMapping
    public ResponseEntity<ProductDto> create(@Valid @RequestBody ProductInput input) {
        ProductDto created = service.create(input);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    /**
     * Modification complète (PUT remplace tous les champs modifiables). L'id vient de l'URL
     * uniquement, jamais du corps.
     */
    @PutMapping("/{id}")
    public ProductDto update(@PathVariable Long id, @Valid @RequestBody ProductInput input) {
        return service.update(id, input);
    }

    /** Suppression : 204 No Content, la réponse n'a pas de corps. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
