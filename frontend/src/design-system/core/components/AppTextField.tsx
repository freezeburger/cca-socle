"use client";

import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import type { ChangeEvent, FocusEvent, ReactNode } from "react";

export interface AppTextFieldProps {
  /** Nom du champ : clé utilisée dans `FormData` quand le formulaire est soumis. */
  name: string;
  label: string;
  /** Ajoute l'astérisque au libellé et l'attribut `required`. */
  required?: boolean;
  /** Message d'aide affiché sous le champ (« 3 à 100 caractères. »). */
  helperText?: ReactNode;
  /** Message d'erreur : s'il est présent, il remplace l'aide et le champ passe en rouge. */
  error?: string;
  /** Valeur contrôlée (le parent garde la valeur dans son état). */
  value?: string;
  /** Valeur initiale si le champ n'est pas contrôlé. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Appelé à la perte du focus : moment où la maquette 04 affiche les erreurs. */
  onBlur?: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  /** Longueur maximale ; avec `showCounter`, affiche « 23 / 100 » (nécessite `value`). */
  maxLength?: number;
  showCounter?: boolean;
  /** Texte fixe à droite du champ, par exemple « € ». */
  endAdornment?: string;
  multiline?: boolean;
  rows?: number;
  readOnly?: boolean;
  disabled?: boolean;
  type?: "text" | "email" | "url" | "search";
  /** Clavier mobile adapté (`decimal` pour un prix). */
  inputMode?: "text" | "decimal" | "numeric" | "email" | "url";
  autoComplete?: string;
  autoFocus?: boolean;
  placeholder?: string;
}

/**
 * Champ de saisie du design system (maquettes 01 et 04).
 *
 * Gère l'affichage : libellé avec astérisque, aide ou erreur sous le champ, compteur de
 * caractères, suffixe (« € »), lecture seule. Il ne décide pas QUAND afficher une erreur :
 * c'est le formulaire qui la calcule (au blur, à la soumission) et la transmet via `error`.
 *
 * Accessibilité : MUI relie automatiquement le libellé, le texte d'aide et l'erreur au champ
 * (`aria-describedby`, `aria-invalid`) ; un lecteur d'écran lit donc le message d'erreur.
 */
export function AppTextField({
  name,
  label,
  required,
  helperText,
  error,
  value,
  defaultValue,
  onChange,
  onBlur,
  maxLength,
  showCounter,
  endAdornment,
  multiline,
  rows,
  readOnly,
  disabled,
  type = "text",
  inputMode,
  autoComplete,
  autoFocus,
  placeholder,
}: AppTextFieldProps) {
  const counter = showCounter && maxLength !== undefined && value !== undefined ? `${value.length} / ${maxLength}` : null;

  return (
    <TextField
      id={name}
      name={name}
      label={label}
      required={required}
      error={Boolean(error)}
      helperText={
        // Aide (ou erreur) à gauche, compteur à droite, sur la même ligne.
        counter ? (
          <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span>{error ?? helperText}</span>
            <span aria-hidden="true">{counter}</span>
          </span>
        ) : (
          error ?? helperText
        )
      }
      value={value}
      defaultValue={defaultValue}
      onChange={(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange?.(event.target.value)}
      onBlur={onBlur}
      multiline={multiline}
      rows={rows}
      disabled={disabled}
      type={type}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      placeholder={placeholder}
      slotProps={{
        htmlInput: { maxLength, readOnly, inputMode },
        input: {
          readOnly,
          endAdornment: endAdornment ? <InputAdornment position="end">{endAdornment}</InputAdornment> : undefined,
        },
      }}
    />
  );
}
