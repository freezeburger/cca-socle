# Design system

Composants de base de l'application, construits sur **MUI (Material UI)** et habillés aux couleurs et polices de la charte retenue (palette, typographie et formes inspirées du site des Chambres d'agriculture d'Île-de-France ; aucun logo, image ni texte n'est repris).

Vitrine interactive : **http://localhost:6030/design-system**

## Pourquoi encapsuler MUI ?

```mermaid
flowchart LR
    P["Pages et écrans<br/>app/**"] -- "import { AppButton } from '@/design-system'" --> DS
    subgraph DS ["src/design-system"]
        I["index.ts<br/><i>seul point d'entrée</i>"] --> CORE["core/<br/>jetons, thème, composants<br/><b>sans Next.js</b>"]
        I --> NEXT["next/<br/>adaptateurs Next.js"]
        NEXT --> CORE
    end
    CORE --> MUI["@mui/material"]
    KC["Thème de connexion Keycloakify<br/>(branche secure)"] -. "réutilise" .-> CORE
```

- **Un vocabulaire métier** : les pages écrivent `<AppButton variant="danger">`, pas une combinaison de props MUI. L'apparence reste cohérente partout.
- **Un seul endroit à modifier** : changer de charte ou même de bibliothèque d'interface ne touche que ce dossier.
- **Une règle vérifiée automatiquement** : importer `@mui/*` en dehors de ce dossier est une erreur ESLint (`npm run lint`).

## Organisation

| Dossier / fichier | Contenu | Peut importer Next.js ? |
|---|---|---|
| [index.ts](index.ts) | Point d'entrée unique pour l'application. | — |
| [core/tokens.ts](core/tokens.ts) | Jetons : couleurs (avec leur contraste), polices, rayons. Aucune dépendance. | Non |
| [core/theme.ts](core/theme.ts) | Traduction des jetons en thème MUI (palette, typographie, boutons « pilule »…), locale française. | Non |
| [core/components/](core/components) | Les composants `App*`. | **Non** (règle ESLint) |
| [next/ThemeRegistry.tsx](next/ThemeRegistry.tsx) | Fournit le thème et insère les styles dans le HTML rendu côté serveur ; branche les liens MUI sur `next/link`. | Oui |
| [next/fonts.ts](next/fonts.ts) | Polices Barlow, Barlow Condensed, Lora via `next/font`. | Oui |
| [next/AppImage.tsx](next/AppImage.tsx) | Image optimisée (`next/image`) avec cadre de repli. | Oui |
| [next/AppShell.tsx](next/AppShell.tsx) | Gabarit : barre supérieure + menu latéral + contenu. Lit l'URL courante. | Oui |

Le cœur n'importe jamais Next.js pour pouvoir être réutilisé par une autre application React : en branche `secure`, le thème de connexion Keycloakify (application Vite) affiche les mêmes champs et boutons que l'application.

## Les composants

| Composant | Encapsule (MUI) | Utilisé par (maquette) | Client ? |
|---|---|---|---|
| `AppButton` | `Button` | toutes — état `loading` (« Connexion… », « Enregistrement… ») | oui |
| `AppIconButton` | `IconButton`, `Tooltip` | 02, 03 — libellé accessible obligatoire | oui |
| `AppTextField` | `TextField` | 04 — aide, erreur, compteur `23 / 100`, suffixe « € » | oui |
| `AppPasswordField` | `TextField` | 01 — bouton Afficher / Masquer | oui |
| `AppSearchField` | `TextField` | 02 — recherche après 300 ms, 2 caractères min., bouton × | oui |
| `AppSelect` | `Select` | 02, 05 — tri, taille de page, niveau | oui |
| `AppCheckbox` | `Checkbox` | 01 — « Rester connecté » | oui |
| `AppAlertBanner` | `Alert` | 01, 04 — `role="alert"`, peut recevoir le focus | oui |
| `AppDataTable` | `Table`, `TableSortLabel` | 02 — colonnes typées, tri `aria-sort`, ligne cliquable, états | oui |
| `AppPagination` | `Pagination` | 02 — « 1–20 sur 128 » | oui |
| `AppStateView` | `Skeleton`… | 02, 03, 05 — chargement / vide / erreur | oui |
| `AppToast` | `Snackbar`, `Alert` | 03, 04, 05 — confirmations temporaires, action « Annuler » | oui |
| `AppConfirmDialog` | `Dialog` | 04 — « Quitter sans enregistrer ? » | oui |
| `AppPageHeader` | `Breadcrumbs`, `Typography` | 02 à 05 — fil d'Ariane, titre, actions | non |
| `AppTopBar` | `AppBar` | gabarit — logo réservé, menu utilisateur | non |
| `AppSidebarNav` | `List`, `Badge` | gabarit — entrée active, pastille de notifications | non |
| `AppStatusChip` | `Chip` | 05 — niveau écrit en toutes lettres | non |
| `AppStack`, `AppSection`, `AppText` | `Stack`, `Paper`, `Typography` | mise en page des écrans | non |

**« Client ? »** : les composants marqués « oui » commencent par `"use client"` car ils gèrent des événements ou un état. Les autres peuvent être affichés directement par un Server Component.

## Utiliser un composant

```tsx
import { AppButton, AppPageHeader, AppTextField } from "@/design-system";

<AppPageHeader title="Modifier le produit" breadcrumbs={[{ label: "Produits", href: "/products" }, { label: "Modifier" }]} />
<AppTextField name="title" label="Titre" required maxLength={100} showCounter value={title} onChange={setTitle} />
<AppButton type="submit" loading={pending} loadingLabel="Enregistrement…">Enregistrer</AppButton>
```

Un `href` sur un composant (bouton, lien, entrée de menu) navigue via `next/link` : c'est le thème qui le configure (`ThemeRegistry`), les composants n'ont rien à faire.

## À savoir

- **Rendu serveur et styles** : MUI génère son CSS à l'exécution (bibliothèque Emotion). `ThemeRegistry` collecte ce CSS pendant le rendu serveur et l'insère dans le HTML : la page s'affiche directement stylée, sans « flash » au chargement.
- **MUI 9** : les propriétés de mise en page ne se passent plus directement aux composants (`<Stack alignItems="center">`) mais via `sx` (`<Stack sx={{ alignItems: "center" }}>`).
- **Fonctions et frontière serveur/client** : un Server Component ne peut pas passer une fonction à un Client Component. Pour `AppDataTable`, les colonnes (qui contiennent des fonctions `render`) sont donc définies dans un composant client propre à l'écran, qui reçoit seulement les données (voir `app/(app)/products/ProductTable.tsx`).
- **Accessibilité** : contraste AA des couleurs de texte (voir les commentaires de `tokens.ts`), focus clavier visible, libellés obligatoires sur les boutons icônes, information jamais portée par la seule couleur.

## Ajouter un composant

1. Créer `core/components/AppXxx.tsx` : props métier minimales, JSDoc avec exemple, `"use client"` seulement si nécessaire.
2. L'exporter dans [core/index.ts](core/index.ts).
3. L'ajouter à la vitrine `app/(app)/design-system/DesignSystemShowcase.tsx`, dans tous ses états.
4. S'il a besoin de Next.js (routeur, image, police), le placer dans `next/` et l'exporter dans [index.ts](index.ts).
