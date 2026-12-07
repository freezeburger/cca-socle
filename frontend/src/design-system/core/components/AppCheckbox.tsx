"use client";

import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

export interface AppCheckboxProps {
  name: string;
  label: string;
  /** Valeur contrôlée. */
  checked?: boolean;
  /** Valeur initiale si non contrôlée (maquette 01 : « Rester connecté » décoché par défaut). */
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}

/**
 * Case à cocher avec libellé cliquable (cliquer sur le texte coche aussi la case).
 */
export function AppCheckbox({ name, label, checked, defaultChecked, onChange }: AppCheckboxProps) {
  return (
    <FormControlLabel
      label={label}
      control={
        <Checkbox
          name={name}
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={(event) => onChange?.(event.target.checked)}
        />
      }
    />
  );
}
