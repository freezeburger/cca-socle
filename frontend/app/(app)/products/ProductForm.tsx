"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  AppAlertBanner,
  AppButton,
  AppConfirmDialog,
  AppImage,
  AppSection,
  AppStack,
  AppText,
  AppTextField,
} from "@/design-system";
import {
  FIELD_LABELS,
  validateProductForm,
  type ProductFormErrors,
  type ProductFormField,
  type ProductFormState,
  type ProductFormValues,
} from "@/features/products/product-form";
import { notify } from "@/features/notifications/store";
import { useUnsavedChangesGuard } from "@/features/products/useUnsavedChangesGuard";

export interface ProductFormProps {
  /** Server Action à appeler (création, ou modification avec l'id déjà lié par `.bind`). */
  action: (previous: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  initialValues: ProductFormValues;
  submitLabel: string;
  /** Page affichée après « Annuler ». */
  cancelHref: string;
}

const FIELDS: readonly ProductFormField[] = ["title", "price", "description", "thumbnail"];

/**
 * Formulaire produit (maquette 04), commun à la création et à la modification.
 *
 * Qui fait quoi :
 * - ce composant gère le confort de saisie : valeurs, erreurs à la perte du focus,
 *   compteurs, indicateur « modifié », bouton désactivé tant que rien n'est valide ;
 * - l'enregistrement est confié à une Server Action via `useActionState`, qui fournit
 *   l'état renvoyé par le serveur (erreurs) et `isPending` (envoi en cours).
 *
 * Les champs sont « contrôlés » (valeur dans un état React) : après un refus du serveur, les
 * saisies restent à l'écran (exigence de la maquette).
 */
export function ProductForm({ action, initialValues, submitLabel, cancelHref }: ProductFormProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(action, {});
  const [values, setValues] = useState(initialValues);
  // Champs déjà quittés une fois : on n'affiche pas d'erreur sur un champ pas encore visité.
  const [touched, setTouched] = useState<ReadonlySet<ProductFormField>>(new Set());
  // Champs modifiés depuis la dernière réponse du serveur : leur erreur serveur est périmée.
  const [editedSinceSubmit, setEditedSinceSubmit] = useState<ReadonlySet<ProductFormField>>(new Set());
  const [lastState, setLastState] = useState(state);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Nouvelle réponse du serveur → ses erreurs redeviennent toutes visibles.
  if (state !== lastState) {
    setLastState(state);
    setEditedSinceSubmit(new Set());
  }

  // Après un refus, le focus va sur le résumé d'erreurs : un utilisateur de lecteur d'écran
  // (ou de clavier) sait immédiatement que l'envoi a échoué et pourquoi.
  useEffect(() => {
    if (state.errors || state.message) summaryRef.current?.focus();
    // Branche full : l'échec est aussi publié dans l'historique des notifications (maquette 05).
    if (state.message) {
      notify({ level: "error", title: "Échec de l'enregistrement", message: state.message });
    }
  }, [state]);

  const validation = validateProductForm(values);
  const clientErrors: ProductFormErrors = validation.success ? {} : validation.errors;
  const dirty = FIELDS.some((field) => values[field] !== initialValues[field]);
  useUnsavedChangesGuard(dirty && !isPending);

  const errorOf = (field: ProductFormField): string | undefined =>
    (touched.has(field) ? clientErrors[field] : undefined) ??
    (editedSinceSubmit.has(field) ? undefined : state.errors?.[field]);

  const change = (field: ProductFormField) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setEditedSinceSubmit((current) => new Set(current).add(field));
  };
  const blur = (field: ProductFormField) => () => setTouched((current) => new Set(current).add(field));

  const serverFields = FIELDS.filter((field) => errorOf(field) && state.errors?.[field]);
  const previewUrl = !clientErrors.thumbnail && values.thumbnail.trim() ? values.thumbnail.trim() : null;

  const cancel = () => (dirty ? setConfirmLeave(true) : router.push(cancelHref));

  return (
    // noValidate : on remplace les bulles natives du navigateur par nos propres messages.
    <form action={formAction} noValidate>
      <AppStack gap={3}>
        {(state.message || serverFields.length > 0) && (
          <AppAlertBanner
            ref={summaryRef}
            severity="error"
            title={
              state.message ??
              `${serverFields.length} champ${serverFields.length > 1 ? "s" : ""} à corriger : ${serverFields.map((field) => FIELD_LABELS[field]).join(", ")}`
            }
          />
        )}

        <AppStack direction="row" gap={3} wrap align="flex-start">
          <div style={{ flex: "2 1 420px" }}>
            <AppSection title="Informations">
              <AppStack gap={2}>
                <AppTextField
                  name="title"
                  label="Titre"
                  required
                  value={values.title}
                  onChange={change("title")}
                  onBlur={blur("title")}
                  error={errorOf("title")}
                  maxLength={100}
                  showCounter
                  autoFocus
                />
                <AppTextField
                  name="price"
                  label="Prix"
                  required
                  value={values.price}
                  onChange={change("price")}
                  onBlur={blur("price")}
                  error={errorOf("price")}
                  helperText="Exemple : 24,90"
                  endAdornment="€"
                  inputMode="decimal"
                />
                <AppTextField
                  name="description"
                  label="Description"
                  required
                  multiline
                  rows={5}
                  value={values.description}
                  onChange={change("description")}
                  onBlur={blur("description")}
                  error={errorOf("description")}
                  maxLength={1000}
                  showCounter
                />
                <AppTextField
                  name="thumbnail"
                  label="URL de la miniature"
                  required
                  type="url"
                  inputMode="url"
                  value={values.thumbnail}
                  onChange={change("thumbnail")}
                  onBlur={blur("thumbnail")}
                  error={errorOf("thumbnail")}
                  helperText="Adresse https:// d'une image"
                />
              </AppStack>
            </AppSection>
          </div>

          <div style={{ flex: "1 1 220px" }}>
            <AppSection title="Aperçu">
              {previewUrl ? (
                <AppImage src={previewUrl} alt={`Aperçu : ${values.title || "produit"}`} width={200} height={200} />
              ) : (
                <AppText variant="secondary">L&apos;aperçu s&apos;affiche quand l&apos;URL est valide.</AppText>
              )}
            </AppSection>
          </div>
        </AppStack>

        <AppStack direction="row" gap={2} align="center" justify="flex-end">
          {/* aria-live : l'apparition de l'indicateur est annoncée sans déplacer le focus. */}
          <span aria-live="polite">{dirty && <AppText variant="caption">Modifications non enregistrées</AppText>}</span>
          <AppButton variant="secondary" onClick={cancel} disabled={isPending}>
            Annuler
          </AppButton>
          <AppButton
            type="submit"
            loading={isPending}
            loadingLabel="Enregistrement…"
            disabled={!validation.success || !dirty}
          >
            {submitLabel}
          </AppButton>
        </AppStack>
      </AppStack>

      <AppConfirmDialog
        open={confirmLeave}
        title="Quitter sans enregistrer ?"
        message="Les modifications en cours seront perdues."
        confirmLabel="Quitter"
        cancelLabel="Rester"
        destructive
        onConfirm={() => router.push(cancelHref)}
        onCancel={() => setConfirmLeave(false)}
      />
    </form>
  );
}
