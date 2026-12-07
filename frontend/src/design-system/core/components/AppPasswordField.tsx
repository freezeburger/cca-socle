"use client";

import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { useState } from "react";

export interface AppPasswordFieldProps {
  name: string;
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  autoComplete?: "current-password" | "new-password";
  autoFocus?: boolean;
  /**
   * Prévenu quand le champ passe de vide à rempli (et inversement), pour activer un bouton.
   * On transmet un booléen, jamais la saisie : le mot de passe reste hors de l'état React.
   */
  onFilledChange?: (filled: boolean) => void;
}

/**
 * Champ mot de passe avec bouton « Afficher / Masquer » (maquette 01).
 *
 * Le bouton change seulement le `type` du champ (`password` ↔ `text`) : la saisie n'est
 * jamais perdue. Le champ n'est pas contrôlé (pas de `value` en état React) : le mot de passe
 * ne transite pas par l'état de l'application.
 *
 * Dans le socle, la vraie page de connexion est servie par Keycloak (branche secure) ; ce
 * composant sert de référence visuelle au thème de connexion React (Keycloakify).
 */
export function AppPasswordField({
  name,
  label,
  required,
  error,
  helperText = "Saisie masquée.",
  autoComplete = "current-password",
  autoFocus,
  onFilledChange,
}: AppPasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      id={name}
      name={name}
      label={label}
      required={required}
      type={visible ? "text" : "password"}
      error={Boolean(error)}
      helperText={error ?? helperText}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      onChange={onFilledChange ? (event) => onFilledChange(event.target.value.length > 0) : undefined}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                aria-pressed={visible}
                onClick={() => setVisible((v) => !v)}
                edge="end"
                size="small"
              >
                {visible ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
