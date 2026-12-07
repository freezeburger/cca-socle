"use client";

import { useState } from "react";
import {
  AppAlertBanner,
  AppButton,
  AppCheckbox,
  AppConfirmDialog,
  AppDataTable,
  AppImage,
  AppPagination,
  AppPasswordField,
  AppSearchField,
  AppSection,
  AppSelect,
  AppStack,
  AppStateView,
  AppStatusChip,
  AppText,
  AppTextField,
  AppToast,
  colors,
  type AppDataTableColumn,
} from "@/design-system";

interface DemoRow {
  id: number;
  name: string;
  price: string;
}

const DEMO_ROWS: DemoRow[] = [
  { id: 12, name: "Crème visage hydratante", price: "24,90 €" },
  { id: 27, name: "Crème mains réparatrice", price: "9,50 €" },
];

const DEMO_COLUMNS: AppDataTableColumn<DemoRow>[] = [
  { key: "id", header: "ID", render: (row) => row.id },
  { key: "title", header: "Titre", sortable: true, render: (row) => row.name },
  { key: "price", header: "Prix", sortable: true, align: "right", render: (row) => row.price },
];

const SORT_OPTIONS = [
  { value: "relevance", label: "Pertinence" },
  { value: "price,asc", label: "Prix croissant" },
] as const;

/**
 * Contenu interactif de la vitrine : chaque composant est présenté dans ses états
 * (normal, erreur, chargement, vide…). Client Component, car la vitrine manipule de l'état
 * (ouvrir le dialogue, afficher un toast, changer de page…).
 */
export function DesignSystemShowcase() {
  const [title, setTitle] = useState("Crème visage hydratante");
  const [sort, setSort] = useState<(typeof SORT_OPTIONS)[number]["value"]>("relevance");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [lastSearch, setLastSearch] = useState("");

  return (
    <AppStack gap={3}>
      <AppSection title="Couleurs">
        <AppStack direction="row" wrap gap={2}>
          {[
            ["Vert foncé", colors.green[900]],
            ["Vert principal", colors.green[700]],
            ["Vert survol", colors.green[500]],
            ["Vert vif (décor)", colors.green.lime],
            ["Bleu canard", colors.teal[700]],
            ["Texte", colors.text.primary],
            ["Erreur", colors.red[600]],
            ["Avertissement", colors.amber[700]],
          ].map(([label, hex]) => (
            <div key={hex} style={{ width: 120 }}>
              <div style={{ height: 48, borderRadius: 8, background: hex, border: "1px solid #ddd" }} />
              <AppText variant="caption">
                {label} · {hex}
              </AppText>
            </div>
          ))}
        </AppStack>
      </AppSection>

      <AppSection title="Boutons">
        <AppStack direction="row" wrap gap={2} align="center">
          <AppButton>Principal</AppButton>
          <AppButton variant="secondary">Secondaire</AppButton>
          <AppButton variant="text">Texte</AppButton>
          <AppButton variant="danger">Supprimer</AppButton>
          <AppButton loading loadingLabel="Enregistrement…">
            Enregistrer
          </AppButton>
          <AppButton disabled>Désactivé</AppButton>
        </AppStack>
      </AppSection>

      <AppSection title="Champs de formulaire">
        <AppStack gap={3}>
          <AppTextField
            name="title"
            label="Titre"
            required
            value={title}
            onChange={setTitle}
            maxLength={100}
            showCounter
            helperText="3 à 100 caractères."
          />
          <AppTextField
            name="price"
            label="Prix"
            required
            defaultValue="-4,90"
            endAdornment="€"
            inputMode="decimal"
            error="Le prix doit être supérieur ou égal à 0."
          />
          <AppTextField name="id" label="Identifiant" defaultValue="12" readOnly helperText="Non modifiable." />
          <AppPasswordField name="password" label="Mot de passe" required />
          <AppCheckbox name="remember" label="Rester connecté sur cet appareil" />
          <AppStack direction="row" wrap gap={2} align="center">
            <div style={{ flex: "1 1 280px" }}>
              <AppSearchField onSearch={setLastSearch} />
            </div>
            <AppSelect label="Trier par" value={sort} options={SORT_OPTIONS} onChange={setSort} />
          </AppStack>
          <AppText variant="secondary">Dernière recherche lancée : « {lastSearch} »</AppText>
        </AppStack>
      </AppSection>

      <AppSection title="Messages">
        <AppStack gap={2}>
          <AppAlertBanner title="Identifiant ou mot de passe incorrect.">
            Vérifiez vos informations puis réessayez.
          </AppAlertBanner>
          <AppAlertBanner severity="warning">1 champ à corriger : Prix. L&apos;enregistrement est bloqué.</AppAlertBanner>
          <AppStack direction="row" gap={1}>
            <AppStatusChip level="info" />
            <AppStatusChip level="success" />
            <AppStatusChip level="warning" />
            <AppStatusChip level="error" />
          </AppStack>
          <AppStack direction="row" gap={2}>
            <AppButton variant="secondary" onClick={() => setToastOpen(true)}>
              Afficher un toast
            </AppButton>
            <AppButton variant="secondary" onClick={() => setDialogOpen(true)}>
              Ouvrir le dialogue
            </AppButton>
          </AppStack>
        </AppStack>
        <AppToast open={toastOpen} message="Produit enregistré" onClose={() => setToastOpen(false)} />
        <AppConfirmDialog
          open={dialogOpen}
          title="Quitter sans enregistrer ?"
          message="Les modifications en cours seront perdues."
          cancelLabel="Rester sur la page"
          confirmLabel="Quitter"
          destructive
          onCancel={() => setDialogOpen(false)}
          onConfirm={() => setDialogOpen(false)}
        />
      </AppSection>

      <AppSection title="Tableau, pagination et états">
        <AppStack gap={3}>
          <AppDataTable
            caption="Exemple de tableau"
            columns={DEMO_COLUMNS}
            rows={DEMO_ROWS}
            getRowId={(row) => row.id}
            sort={{ key: "title", direction: "asc" }}
            onSortChange={() => undefined}
          />
          <AppPagination page={page} pageSize={20} total={128} onPageChange={setPage} />
          <AppStateView state="loading" lines={2} />
          <AppStateView state="empty" title="Aucun produit ne correspond à « xyzzz »." actionLabel="Réinitialiser" onAction={() => undefined} />
          <AppStateView state="error" title="Impossible de charger les produits." actionLabel="Réessayer" onAction={() => undefined} />
        </AppStack>
      </AppSection>

      <AppSection title="Images">
        <AppStack direction="row" gap={3}>
          <AppImage
            src="https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp"
            alt="Mascara"
            width={120}
            height={120}
          />
          <AppImage src="https://invalid.example/inexistante.png" alt="Image cassée" width={120} height={120} />
        </AppStack>
      </AppSection>
    </AppStack>
  );
}
