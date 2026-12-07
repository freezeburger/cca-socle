# 08 — Design system : encapsuler MUI

Branches : toutes (le thème de connexion React arrive en `secure`). Code : [`frontend/src/design-system/`](../../frontend/src/design-system/README.md). Vitrine : http://localhost:6030/design-system

## Objectifs

- Expliquer pourquoi encapsuler une bibliothèque d'interface plutôt que l'utiliser partout.
- Suivre la chaîne **jetons → thème MUI → composants `App*`**.
- Comprendre l'intégration de MUI avec le rendu serveur de l'App Router.
- Appliquer les règles d'accessibilité retenues.

## 1. Pourquoi encapsuler ?

| Sans encapsulation | Avec `@/design-system` |
|---|---|
| Chaque écran combine des props MUI à sa façon | Un vocabulaire métier : `<AppButton variant="danger">` |
| Changer de charte = modifier tous les écrans | Changer de charte = modifier `tokens.ts` |
| Migration MUI 8 → 9 : partout | Migration : dans un seul dossier |

Une règle ESLint (`no-restricted-imports`) **interdit** `@mui/*` et `@emotion/*` hors du
design system : `npm run lint` échoue sinon.

## 2. Jetons → thème → composants

```mermaid
flowchart LR
  T["core/tokens.ts<br/>couleurs, polices, rayons"] --> TH["core/theme.ts<br/>createTheme (MUI)"]
  TH --> C["core/components/App*.tsx"]
  C --> P["Écrans (app/**)"]
  T --> KC["Thèmes Keycloak<br/>(CSS / Keycloakify)"]
```

Les jetons sont de simples constantes TypeScript. Le même fichier alimente le thème MUI de
l'application et l'habillage de la page de connexion Keycloak.

## 3. Cœur et adaptateur Next.js

| Partie | Contenu | Dépend de Next.js ? |
|---|---|---|
| `core/` | jetons, thème, composants | **Non** (règle ESLint) |
| `next/` | `ThemeRegistry`, polices `next/font`, `AppImage` (`next/image`), `AppShell` (lit l'URL) | Oui |

Pourquoi ce découpage : le thème de connexion Keycloakify (branche `secure`) est une
application **Vite**, sans Next.js. Il réutilise le cœur tel quel.

## 4. MUI et le rendu serveur

MUI produit son CSS à l'exécution (bibliothèque Emotion). `ThemeRegistry` collecte ce CSS
pendant le rendu serveur et l'insère dans le HTML : la page arrive déjà stylée, sans
« flash » de contenu non stylé. Les composants interactifs sont des Client Components
(`"use client"`) ; les composants purement visuels peuvent être affichés par un Server Component.

## 5. Accessibilité

- Contraste **AA** vérifié pour les couleurs de texte (valeurs dans les commentaires de `tokens.ts`).
- Focus clavier toujours visible.
- Boutons icônes : libellé accessible **obligatoire** (prop requise par le type).
- Information jamais portée par la seule couleur : le niveau d'une notification est écrit (`AppStatusChip`).
- Erreurs de formulaire : résumé `role="alert"` qui reçoit le focus, message sous chaque champ.

## Points de vigilance

- MUI 9 : les props de mise en page passent par `sx` (`<Stack sx={{ alignItems: "center" }}>`).
- Un Server Component ne peut pas passer une fonction (ex. `render` d'une colonne) à un Client Component : définir les colonnes dans un composant client propre à l'écran.
- Ajouter un composant : suivre la procédure du README du design system (export, vitrine, `next/` si besoin de Next.js).
