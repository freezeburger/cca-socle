package fr.atelier.socle.common;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;

/**
 * Une page de résultats, telle qu'envoyée au frontend (maquette 02 : « 1–20 sur 128 »).
 * <pre>{@code
 * { "content": [...], "page": 1, "size": 20, "totalElements": 128, "totalPages": 7 }
 * }</pre>
 *
 * <h2>Pourquoi ne pas renvoyer directement le {@link Page} de Spring Data ?</h2>
 * Sa forme JSON reflète sa structure interne (pageable, sort, numberOfElements…) et peut changer
 * d'une version à l'autre : Spring Data lui-même déconseille de l'exposer. Un record à nous est
 * un contrat d'API stable, documenté, et qui ne contient que ce dont l'écran a besoin.
 *
 * <h2>Numérotation</h2>
 * {@code page} commence à 1, comme dans l'URL de l'écran ({@code ?page=2}). Spring Data compte
 * à partir de 0 : la conversion est faite ici et dans le contrôleur, nulle part ailleurs.
 *
 * @param <T> type des éléments de la page (un DTO, jamais une entité)
 */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    /** Convertit une page Spring Data (numérotée à partir de 0) et ses éléments. */
    public static <S, T> PageResponse<T> from(Page<S> page, Function<S, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber() + 1,
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
