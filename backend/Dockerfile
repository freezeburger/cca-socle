# syntax=docker/dockerfile:1
#
# Image du backend Spring Boot, construite en deux étapes (« multi-stage ») :
#   1. build   : image Maven + JDK, compile et produit le .jar ;
#   2. runtime : image JRE seule, qui ne reçoit QUE le .jar.
# L'image finale ne contient ni Maven, ni le JDK, ni les sources : plus petite, et moins
# d'outils à disposition d'un attaquant (surface d'attaque réduite).

# Versions centralisées ici : une montée de version = une ligne à changer.
ARG MAVEN_IMAGE=maven:3.9-eclipse-temurin-21-alpine
ARG JRE_IMAGE=eclipse-temurin:21-jre-alpine

# ---------------------------------------------------------------------------------------
FROM ${MAVEN_IMAGE} AS build
WORKDIR /workspace

# Les dépendances d'abord, les sources ensuite : tant que pom.xml ne change pas, Docker
# réutilise la couche des dépendances et la reconstruction ne retélécharge rien.
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline

COPY src ./src
# Tests ignorés ici : ils s'exécutent avant (`./mvnw test`, ou dans la CI). L'image se
# construit ainsi en quelques secondes après une modification du code.
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests \
 && cp target/*.jar app.jar

# ---------------------------------------------------------------------------------------
FROM ${JRE_IMAGE} AS runtime
WORKDIR /app

# Utilisateur sans privilèges : si l'application est compromise, l'attaquant n'est pas root.
RUN addgroup -S app && adduser -S -G app app
COPY --from=build --chown=app:app /workspace/app.jar app.jar
USER app

EXPOSE 6080

# La JVM lit la mémoire allouée au conteneur et en utilise au plus 75 % pour le tas.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"

# Le conteneur est « sain » quand Actuator répond UP (wget est fourni par BusyBox dans Alpine).
# /actuator/health est public : les routes /api exigent un jeton depuis la branche secure.
HEALTHCHECK --interval=10s --timeout=3s --start-period=40s --retries=5 \
  CMD wget -q -O /dev/null http://localhost:6080/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
