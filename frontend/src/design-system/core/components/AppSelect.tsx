"use client";

import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import { useId } from "react";

export interface AppSelectOption<V extends string> {
  value: V;
  label: string;
}

export interface AppSelectProps<V extends string> {
  label: string;
  value: V;
  options: readonly AppSelectOption<V>[];
  onChange: (value: V) => void;
  /** Largeur minimale en pixels. */
  minWidth?: number;
}

/**
 * Liste déroulante (tri, taille de page, niveau de notification — maquettes 02 et 05).
 *
 * Composant générique : le type `V` des valeurs est déduit des options, donc `onChange` reçoit
 * une valeur déjà typée (par exemple `"price,asc" | "price,desc"`), pas une simple `string`.
 */
export function AppSelect<V extends string>({ label, value, options, onChange, minWidth = 180 }: AppSelectProps<V>) {
  // Identifiant unique et stable pour relier le libellé à la liste (accessibilité).
  const labelId = useId();

  return (
    <FormControl size="small" sx={{ minWidth }}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select labelId={labelId} label={label} value={value} onChange={(event) => onChange(event.target.value as V)}>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
