# Fonctionnalité « Produits » (backend)

Ce dossier contient tout le code serveur du catalogue produits. Chaque fichier a **une seule responsabilité** ; ce document indique laquelle, et comment les fichiers s'enchaînent.

## Vue d'ensemble

```mermaid
flowchart LR
    N["Serveur Next.js<br/>(Server Components,<br/>Server Actions)"] -- "HTTP + JSON" --> C

    subgraph product ["Paquet fr.atelier.socle.product"]
        C["ProductController<br/><i>couche HTTP</i>"] --> S["ProductService<br/><i>couche métier</i>"]
        S --> R["ProductRepository<br/><i>couche données</i>"]
        R --> E["Product<br/><i>entité JPA</i>"]
    end

    E <--> DB[("H2<br/>table product")]
    F["Migrations Flyway<br/>V1, V2"] -. "crée et remplit" .-> DB
    X["ApiExceptionHandler<br/>(paquet common)"] -. "format des erreurs" .- C
```

Le navigateur n'appelle jamais cette API directement : c'est le serveur Next.js qui le fait.

## Les composants

| Fichier | Couche | Responsabilité | Équivalent côté frontend |
|---|---|---|---|
| [ProductController.java](ProductController.java) | HTTP | Lit l'URL, les paramètres et le corps JSON ; choisit le code de statut (200, 201, 204). **Aucune règle métier.** | Un Route Handler Next.js (`app/api/.../route.ts`) |
| [ProductService.java](ProductService.java) | Métier | Règles du catalogue, **transactions** (tout ou rien), conversion entité → DTO. Seule classe appelée par le contrôleur. | Une Server Action qui orchestre une mutation |
| [ProductRepository.java](ProductRepository.java) | Données | Interface : Spring Data génère les requêtes SQL. Seule la recherche texte est écrite à la main (JPQL). | Le client d'API (`api-client.ts`), mais vers la base |
| [Product.java](Product.java) | Persistance | Entité JPA = une ligne de la table `product`. Ne sort jamais du service. | — |
| [ProductDto.java](ProductDto.java) | Contrat de sortie | Forme du JSON renvoyé. Identique au schéma Zod `productSchema` du frontend. | `type Product` / `productSchema` |
| [ProductInput.java](ProductInput.java) | Contrat d'entrée | Corps accepté en création/modification, avec ses **règles de validation** (maquette 04). | Schéma Zod du formulaire |
| [ProductSort.java](ProductSort.java) | Contrat d'entrée | Liste fermée des tris autorisés (maquette 02) → `Sort` Spring Data. | Options de la liste « Trier par » |
| [ProductNotFoundException.java](ProductNotFoundException.java) | Erreurs | Produit absent → réponse **404** au format Problem Details. | `notFound()` dans une page Next.js |
| [package-info.java](package-info.java) | Documentation | Présentation du paquet (Javadoc). | — |

Hors de ce dossier, mais indispensables :

| Élément | Rôle |
|---|---|
| [common/ApiExceptionHandler.java](../common/ApiExceptionHandler.java) | Format commun des erreurs ; en cas de validation, ajoute `errors` : un message par champ. |
| [common/PageResponse.java](../common/PageResponse.java) | Forme JSON d'une page de résultats (`content`, `page` à partir de 1, `size`, `totalElements`, `totalPages`). |
| [db/migration/V1__create_product_table.sql](../../../../../resources/db/migration/V1__create_product_table.sql) | Crée la table `product` (Flyway). |
| [db/migration/V2__seed_products.sql](../../../../../resources/db/migration/V2__seed_products.sql) | Insère les 194 produits de session 1. |
| [application.yml](../../../../../resources/application.yml) | Port 6080, base H2, `ddl-auto: validate`. |
| [ProductApiTests.java](../../../../../../test/java/fr/atelier/socle/product/ProductApiTests.java) | Tests de bout en bout (`./mvnw test`). |

## Les routes

| Méthode et URL | Maquette | Succès | Erreurs |
|---|---|---|---|
| `GET /api/products?q=&sort=&page=&size=` | 02 Recherche | 200 + page de résultats (`PageResponse`) | 400 (`page` < 1, `size` hors 1–100) |
| `GET /api/products/{id}` | 03 Détail | 200 + produit | 404 |
| `POST /api/products` | Création | 201 + en-tête `Location` | 400 (champs invalides) |
| `PUT /api/products/{id}` | 04 Modification | 200 + produit modifié | 400, 404 |
| `DELETE /api/products/{id}` | — | 204 (sans corps) | 404 |

Valeurs de `sort` : `relevance` (défaut), `title,asc`, `title,desc`, `price,asc`, `price,desc`.
Pagination : `page` commence à **1** (défaut 1), `size` vaut 20 par défaut, 100 au plus.

```bash
curl -s "http://localhost:6080/api/products?q=mascara&page=1&size=10" -H "Authorization: Bearer $TOKEN"
# {"content":[…],"page":1,"size":10,"totalElements":3,"totalPages":1}
```

Pourquoi un `PageResponse` maison plutôt que le `Page` de Spring Data ? Voir l'en-tête de
[PageResponse.java](../common/PageResponse.java) : contrat stable, minimal, numéroté comme l'écran.

## Deux trajets commentés

### Lecture : `GET /api/products/12`

1. **`ProductController.get`** reçoit `12` depuis l'URL (`@PathVariable`).
2. **`ProductService.get`** ouvre une transaction en lecture seule et demande le produit au dépôt.
3. **`ProductRepository.findById`** (méthode héritée, aucune ligne à écrire) exécute le `SELECT`.
4. Trouvé : l'entité `Product` est convertie en **`ProductDto`**, que Jackson sérialise en JSON → **200**.
   Absent : le service lève **`ProductNotFoundException`** → Spring répond **404** sans `try/catch`.

### Modification : `PUT /api/products/12`

1. Jackson construit un **`ProductInput`** à partir du JSON ; son constructeur retire les espaces superflus.
2. **`@Valid`** vérifie les règles. En cas d'échec, le contrôleur n'est **pas** appelé :
   **`ApiExceptionHandler`** répond **400** avec `errors.{champ}`, que le formulaire affiche sous chaque champ.
3. **`ProductService.update`** ouvre une transaction, lit le produit (404 s'il a été supprimé entre-temps) et appelle `product.update(...)`.
4. **Pas de `save()`** : l'entité étant suivie par JPA, Hibernate écrit l'`UPDATE` en fin de transaction.
5. Le produit modifié est renvoyé en `ProductDto` → **200**.

## Essayer

```bash
# Depuis backend/ (port 6080) ; profil dev = console H2 sur /h2-console
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

curl "http://localhost:6080/api/products?q=mascara&sort=price,asc"
curl -i http://localhost:6080/api/products/999
curl -i -X POST http://localhost:6080/api/products \
     -H "Content-Type: application/json" \
     -d '{"title":"ab","description":"trop court","price":-1,"thumbnail":"http://x"}'
```

Sous Windows (PowerShell), remplacer `./mvnw` par `.\mvnw.cmd`.

## Ajouter un champ (exemple : `stock`)

L'ordre compte : la base d'abord, le contrat ensuite.

1. **Migration** `V3__add_product_stock.sql` (ne jamais modifier V1 ou V2 : Flyway refuserait de démarrer).
2. **`Product`** : nouveau champ + mise à jour du constructeur et de `update(...)`.
3. **`ProductInput`** : champ + règles de validation.
4. **`ProductDto`** : champ + `from(...)`.
5. **`ProductService`** : transmettre la valeur à la création et à la modification.
6. **Test** dans `ProductApiTests`, puis mise à jour du schéma Zod côté frontend.

Le contrôleur et le dépôt n'ont pas à changer : c'est l'intérêt du découpage en couches.
