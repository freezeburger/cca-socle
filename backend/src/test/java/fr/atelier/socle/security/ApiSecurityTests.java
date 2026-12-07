package fr.atelier.socle.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static fr.atelier.socle.security.TestJwts.editor;
import static fr.atelier.socle.security.TestJwts.viewer;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Règles d'accès de {@link SecurityConfig}, vérifiées avec la vraie chaîne de filtres.
 * <p>
 * Une ligne par cas du tableau de règles : sans jeton (401), lecteur (lecture oui, écriture
 * 403), éditeur (écriture oui), route non prévue (refusée), santé (publique).
 */
@SpringBootTest
@AutoConfigureMockMvc
class ApiSecurityTests {

    private static final String VALID_PRODUCT = """
            {"title":"Essence Mascara Lash Princess","description":"Mascara volumateur longue tenue.","price":9.99,"thumbnail":"https://cdn.example.com/m.png"}
            """;

    @Autowired
    MockMvc mvc;

    @Test
    void withoutTokenReadIsRejectedWith401ProblemDetails() throws Exception {
        mvc.perform(get("/api/products/1"))
                .andExpect(status().isUnauthorized())
                // En-tête standard OAuth2 : indique au client qu'un jeton Bearer est attendu.
                .andExpect(header().exists("WWW-Authenticate"))
                .andExpect(jsonPath("$.title").value("Authentification requise"));
    }

    @Test
    void withoutTokenWriteIsRejectedWith401() throws Exception {
        mvc.perform(delete("/api/products/1")).andExpect(status().isUnauthorized());
    }

    @Test
    void viewerCanRead() throws Exception {
        mvc.perform(get("/api/products/1").with(viewer())).andExpect(status().isOk());
    }

    @Test
    void viewerCannotWriteAndGets403ProblemDetails() throws Exception {
        mvc.perform(put("/api/products/1").with(viewer())
                        .contentType(MediaType.APPLICATION_JSON).content(VALID_PRODUCT))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.title").value("Accès refusé"));
    }

    @Test
    void editorCanWrite() throws Exception {
        mvc.perform(put("/api/products/1").with(editor())
                        .contentType(MediaType.APPLICATION_JSON).content(VALID_PRODUCT))
                .andExpect(status().isOk());
    }

    @Test
    void routeNotListedInRulesIsDenied() throws Exception {
        // Même un éditeur ne passe pas : ce qui n'est pas explicitement autorisé est refusé.
        mvc.perform(get("/actuator/env").with(editor())).andExpect(status().isForbidden());
    }

    @Test
    void healthIsPublic() throws Exception {
        mvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
