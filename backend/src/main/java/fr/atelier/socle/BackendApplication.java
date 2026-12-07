package fr.atelier.socle;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Point d'entrée de l'application.
 * <p>
 * {@code @SpringBootApplication} regroupe trois comportements :
 * <ul>
 *   <li><b>scan des composants</b> : Spring parcourt ce paquet et ses sous-paquets et instancie
 *       les classes annotées ({@code @RestController}, {@code @Service}, ...). C'est pourquoi
 *       cette classe est placée à la racine de {@code fr.atelier.socle} ;</li>
 *   <li><b>auto-configuration</b> : à partir des dépendances présentes dans le {@code pom.xml}
 *       (web, JPA, H2, Flyway...), Spring Boot configure seul le serveur HTTP, la connexion à la
 *       base, l'exécution des migrations, etc. ;</li>
 *   <li><b>configuration</b> : la classe peut déclarer des beans si besoin.</li>
 * </ul>
 * Lancement : {@code ./mvnw spring-boot:run} (port 6080, défini dans {@code application.yml}).
 */
@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        // Démarre le conteneur Spring et le serveur HTTP embarqué (Tomcat) : pas de serveur
        // d'applications à installer, l'application est un simple JAR exécutable.
        SpringApplication.run(BackendApplication.class, args);
    }
}
