package fr.atelier.socle.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/**
 * Corps de requête accepté en création ({@code POST}) et en modification ({@code PUT}).
 *
 * <h2>Validation déclarative (Bean Validation)</h2>
 * Les annotations ci-dessous décrivent les règles ; elles sont vérifiées automatiquement
 * quand le contrôleur reçoit le corps avec {@code @Valid}. En cas d'échec, la méthode du
 * contrôleur n'est même pas appelée : la requête est rejetée en 400 avec un message par champ
 * (voir {@code ApiExceptionHandler}). C'est le pendant serveur d'un schéma Zod.
 *
 * <h2>Pourquoi valider ici alors que le formulaire valide déjà ?</h2>
 * La validation du navigateur améliore l'expérience (erreurs immédiates) mais se contourne
 * facilement (appel direct de l'API, outil de développement). Le serveur reste l'autorité.
 * Les règles reprennent celles de la maquette 04 :
 * <ul>
 *   <li>titre : obligatoire, 3 à 100 caractères ;</li>
 *   <li>description : obligatoire, 10 à 1 000 caractères ;</li>
 *   <li>prix : obligatoire, ≥ 0, 2 décimales maximum ;</li>
 *   <li>miniature : obligatoire, URL absolue en https://.</li>
 * </ul>
 *
 * <h2>Pourquoi pas d'identifiant</h2>
 * En création, la base l'attribue ; en modification, il vient de l'URL
 * ({@code PUT /api/products/12}). Ne pas l'accepter dans le corps évite qu'un client tente de
 * modifier un autre produit que celui désigné par l'URL.
 */
public record ProductInput(
        @NotBlank(message = "Le titre est obligatoire.")
        @Size(min = 3, max = 100, message = "Le titre doit contenir entre 3 et 100 caractères.")
        String title,

        @NotBlank(message = "La description est obligatoire.")
        @Size(min = 10, max = 1000, message = "La description doit contenir entre 10 et 1 000 caractères.")
        String description,

        @NotNull(message = "Le prix est obligatoire.")
        @DecimalMin(value = "0", message = "Le prix doit être supérieur ou égal à 0.")
        @Digits(integer = 8, fraction = 2, message = "Le prix accepte au plus 2 décimales.")
        BigDecimal price,

        @NotBlank(message = "L'URL de la miniature est obligatoire.")
        @Size(max = 500, message = "L'URL de la miniature est trop longue.")
        @Pattern(regexp = "^https://\\S+$", message = "L'URL de la miniature doit être une adresse https:// absolue.")
        String thumbnail
) {

    /**
     * Constructeur compact : exécuté à chaque création du record, donc dès la lecture du JSON
     * par Jackson et <b>avant</b> la validation. Les espaces de début et de fin sont retirés
     * (« Crème  » → « Crème ») : un titre de 2 lettres entouré d'espaces est bien refusé par la
     * règle « 3 caractères minimum », et la base ne stocke jamais d'espaces parasites.
     */
    public ProductInput {
        title = strip(title);
        description = strip(description);
        thumbnail = strip(thumbnail);
    }

    private static String strip(String value) {
        return value == null ? null : value.strip();
    }
}
