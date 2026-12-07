# syntax=docker/dockerfile:1
#
# Image Keycloak de l'atelier : image officielle de l'éditeur + notre royaume + nos DEUX thèmes
# de connexion. Le thème actif est choisi au démarrage par KC_LOGIN_THEME.
#
# Contexte de build : la RACINE du dépôt (voir docker-compose.yml), pour lire docker/keycloak/,
# keycloak-theme/ et le cœur du design system du frontend. Fichiers envoyés : voir
# Dockerfile.dockerignore.
#
# Exception à la politique « Alpine » pour l'image finale : Keycloak n'existe pas en variante
# Alpine. L'image officielle repose sur une base Red Hat UBI minimale.

ARG NODE_IMAGE=node:24-alpine
ARG KEYCLOAK_IMAGE=quay.io/keycloak/keycloak:26.8.2

# ---------------------------------------------------------------------------------------
# Étape 1 : variante B (Keycloakify). Vite compile le thème React, puis Maven l'empaquette
# en .jar. Node, le JDK et Maven ne servent qu'ici : ils n'atteignent pas l'image finale, et
# le poste du développeur n'a pas besoin de Maven.
FROM ${NODE_IMAGE} AS react-theme
RUN apk add --no-cache openjdk21-jdk maven
WORKDIR /build/keycloak-theme
COPY keycloak-theme/package.json keycloak-theme/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
# Le thème importe le cœur du design system : on le place au même chemin relatif qu'en local.
COPY frontend/src/design-system/core /build/frontend/src/design-system/core
COPY frontend/src/types /build/frontend/src/types
COPY keycloak-theme/ ./
# Deux temps : Vite compile (dist/), puis Keycloakify génère les pages FreeMarker et le .jar (Maven).
RUN --mount=type=cache,target=/root/.m2 npm run build-keycloak-theme

# ---------------------------------------------------------------------------------------
FROM ${KEYCLOAK_IMAGE}

# Variante A : thème FreeMarker + CSS, copié tel quel (aucun build).
COPY docker/keycloak/themes/ /opt/keycloak/themes/
# Variante B : le .jar produit à l'étape 1, déposé dans le dossier des extensions.
COPY --from=react-theme /build/keycloak-theme/dist_keycloak/atelier-react-theme.jar /opt/keycloak/providers/

# Royaume importé au premier démarrage (`--import-realm`) s'il n'existe pas encore.
COPY docker/keycloak/realm-export.json /opt/keycloak/data/import/atelier-realm.json

# L'image officielle s'exécute déjà avec un utilisateur sans privilèges (uid 1000).
EXPOSE 6090

# Mode développement : HTTP sans TLS, base embarquée, cache des thèmes désactivé (un thème
# modifié est visible au rechargement de la page). En production : `start` (après
# `kc.sh build`), TLS, base PostgreSQL, et pas de compte administrateur par défaut.
CMD ["start-dev", "--import-realm"]
