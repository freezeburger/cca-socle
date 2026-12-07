# 01 — Prérequis

## Outils

| Outil | Version | Pour | Vérifier |
|---|---|---|---|
| Git | récente | changer de branche | `git --version` |
| Docker Desktop (ou Docker Engine + Compose v2) | récente | lancement avec Docker | `docker compose version` |
| JDK | **21** | backend en local | `java -version` |
| Node.js | **24** | frontend en local | `node -v` |

Maven n'est pas à installer : le projet fournit `./mvnw` (Maven Wrapper), qui télécharge la
bonne version au premier lancement.

Pour le lancement **Docker uniquement**, Git et Docker suffisent : JDK et Node.js sont dans les images.

## Ports

| Port | Service | Branches |
|---|---|---|
| 6030 | Frontend Next.js | `minimalist`, `secure`, `full` |
| 6080 | API Spring Boot | `minimalist`, `secure`, `full` |
| 6090 | Keycloak (console d'administration et page de connexion) | `secure`, `full` |

Vérifier qu'ils sont libres avant de lancer, par exemple :

```bash
# macOS / Linux
lsof -i :6030 -i :6080 -i :6090
# Windows (PowerShell)
Get-NetTCPConnection -LocalPort 6030,6080,6090 -ErrorAction SilentlyContinue
```

## Ressources

- Mémoire : prévoir **4 Go** pour Docker (Keycloak et la JVM du backend sont les plus gourmands).
- Disque : environ 2 Go d'images (backend ~400 Mo, frontend ~300 Mo, Keycloak ~500 Mo, plus les images de build).
- Réseau : le **premier** build télécharge les dépendances Maven et npm (plusieurs minutes). Les suivants utilisent le cache.

## Récupérer le code

```bash
git clone <adresse du dépôt> session-2
cd session-2
git branch -a          # start, minimalist, secure, full
git switch minimalist
```
