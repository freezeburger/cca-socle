# Thème de connexion `atelier-react` (variante B — Keycloakify)

La page de connexion de Keycloak, réécrite en React avec **les composants du design system de
l'application** (`frontend/src/design-system/core`), importés directement, sans copie.

Variante A et comparaison : [`docker/keycloak/README.md`](../docker/keycloak/README.md).

## Comment ça marche

1. Vite compile une petite application React (`src/`).
2. Keycloakify génère, autour, les pages FreeMarker attendues par Keycloak et empaquette le
   tout dans un `.jar` (Maven).
3. Le `.jar` est déposé dans `/opt/keycloak/providers/` (voir `docker/keycloak/Dockerfile`).
4. Quand Keycloak affiche la page de connexion, il injecte ses données dans `window.kcContext`
   (adresse d'envoi, erreurs, options du royaume) et notre composant React s'affiche.

Le formulaire reste un **formulaire HTML classique** (`method="post"` vers
`kcContext.url.loginAction`) : le mot de passe part directement du navigateur vers Keycloak.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `vite.config.ts` | Plugin Keycloakify (nom du thème, version de Keycloak, variable `ATELIER_APP_URL`) ; alias `@` vers `frontend/src` ; `dedupe` (une seule copie de React/MUI) |
| `src/main.tsx` | Démarrage ; contexte simulé en développement |
| `src/kc.gen.tsx` | **Généré** par le plugin (non versionné) |
| `src/login/KcPage.tsx` | Aiguillage : `login.ftl` → notre page, les autres → pages par défaut de Keycloakify |
| `src/login/pages/Login.tsx` | La page de la maquette 01, avec `AppTextField`, `AppPasswordField`, `AppCheckbox`, `AppButton`, `AppAlertBanner` |
| `src/login/AtelierShell.tsx` | Thème MUI du design system + barre supérieure |
| `src/login/fonts.css` | Polices via `@fontsource` (au lieu de `next/font`) |
| `src/login/mock.ts` | Contexte Keycloak simulé pour `npm run dev` |

## Commandes

```bash
npm install
npm run dev                  # écran seul, sans Keycloak : http://localhost:5173
npm run typecheck            # vérification TypeScript (design system compris)
npm run build-keycloak-theme # .jar dans dist_keycloak/ (nécessite Maven et un JDK)
```

Sans Maven sur le poste, le `.jar` est construit dans l'image Keycloak :
`docker compose -f docker/docker-compose.yml build keycloak`.

## Règles respectées

- Le cœur du design system n'importe jamais `next/*` (règle ESLint du frontend) : c'est ce
  qui le rend réutilisable ici.
- Le mot de passe n'entre jamais dans l'état React : `AppPasswordField` ne remonte qu'un
  booléen « rempli » (`onFilledChange`).
