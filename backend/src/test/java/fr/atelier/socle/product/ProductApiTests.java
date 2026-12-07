package fr.atelier.socle.product;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import static fr.atelier.socle.security.TestJwts.editor;
import static fr.atelier.socle.security.TestJwts.viewer;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.endsWith;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Tests de l'API de bout en bout : vraie base H2 migrée par Flyway, vraie configuration Spring.
 * <p>
 * {@code @SpringBootTest} démarre toute l'application ; {@code @AutoConfigureMockMvc} fournit
 * {@link MockMvc}, qui envoie des requêtes HTTP simulées aux contrôleurs sans ouvrir de port
 * réseau : rapide, et proche de ce que reçoit réellement l'API.
 * <p>
 * Branche secure : chaque requête porte un jeton simulé ({@link fr.atelier.socle.security.TestJwts}) ;
 * les règles d'accès elles-mêmes sont testées dans {@code ApiSecurityTests}.
 * <p>
 * Lancement : {@code ./mvnw test}.
 */
@SpringBootTest
@AutoConfigureMockMvc
class ProductApiTests {

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcTemplate jdbc;

    /** Les deux migrations sont appliquées et les 194 produits du jeu initial sont présents. */
    @Test
    void flywayAppliesSchemaAndSeed() {
        // Flyway ajoute aussi une ligne technique sans numéro de version : on ne garde que les migrations.
        assertThat(jdbc.queryForList(
                "select version from flyway_schema_history where success and version is not null order by installed_rank",
                String.class))
                .containsExactly("1", "2");
        // Filtre sur les id du jeu initial : un autre test peut avoir créé un produit avant celui-ci.
        assertThat(jdbc.queryForObject("select count(*) from product where id <= 194", Integer.class)).isEqualTo(194);
    }

    /** Recherche (maquette 02) : filtre sur le texte et tri par prix. */
    @Test
    void searchFiltersAndSorts() throws Exception {
        mvc.perform(get("/api/products").param("q", "mascara").param("sort", "price,asc").with(viewer()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].title").value("Essence Mascara Lash Princess"));
    }

    /** Pagination (maquette 02) : page 2 de 10 éléments, métadonnées cohérentes. */
    @Test
    void searchIsPaginated() throws Exception {
        mvc.perform(get("/api/products").param("page", "2").param("size", "10").param("sort", "title,asc").with(viewer()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(10)))
                .andExpect(jsonPath("$.page").value(2))
                .andExpect(jsonPath("$.size").value(10))
                // ≥ 194 : un autre test peut avoir créé un produit avant celui-ci.
                .andExpect(jsonPath("$.totalElements").value(greaterThanOrEqualTo(194)))
                .andExpect(jsonPath("$.totalPages").value(greaterThanOrEqualTo(20)));
    }

    /** Taille de page bornée : on ne laisse pas un client demander toute la base d'un coup. */
    @Test
    void oversizedPageIsRejected() throws Exception {
        mvc.perform(get("/api/products").param("size", "1000").with(viewer()))
                .andExpect(status().isBadRequest());
    }

    /** Produit inexistant (maquette 03) : 404 au format Problem Details. */
    @Test
    void unknownProductReturnsProblemDetails404() throws Exception {
        mvc.perform(get("/api/products/999").with(viewer()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Produit introuvable"));
    }

    /** Règles de la maquette 04 : chaque champ invalide a son message dans {@code errors}. */
    @Test
    void invalidInputReturnsFieldErrors() throws Exception {
        mvc.perform(post("/api/products").with(editor()).contentType(MediaType.APPLICATION_JSON).content("""
                        {"title":"  ab  ","description":"trop court","price":-4.9,"thumbnail":"http://x"}
                        """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.title").exists())
                .andExpect(jsonPath("$.errors.price").value("Le prix doit être supérieur ou égal à 0."))
                .andExpect(jsonPath("$.errors.thumbnail").exists());
    }

    /** Création : 201, en-tête Location, espaces superflus retirés avant enregistrement. */
    @Test
    void createReturns201WithLocation() throws Exception {
        mvc.perform(post("/api/products").with(editor()).contentType(MediaType.APPLICATION_JSON).content("""
                        {"title":"  Crème mains réparatrice  ","description":"Nourrit et protège les mains très sèches.","price":9.5,"thumbnail":"https://cdn.example.com/creme.png"}
                        """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", endsWith("/api/products/195")))
                .andExpect(jsonPath("$.title").value("Crème mains réparatrice"));
        mvc.perform(get("/api/products").param("q", "réparatrice").with(viewer()))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.totalElements").value(1));
    }
}
