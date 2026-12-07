"use client";

import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import { useEffect, useRef, useState } from "react";

export interface AppSearchFieldProps {
  label?: string;
  /**
   * Valeur de départ (par exemple le paramètre `q` lu dans l'URL). Si elle change ensuite
   * (bouton « Réinitialiser », retour arrière du navigateur), le champ s'aligne dessus, sauf
   * pendant la saisie.
   */
  initialValue?: string;
  /** Appelé avec le terme à rechercher (chaîne vide = tout afficher). */
  onSearch: (term: string) => void;
  /** Délai sans frappe avant de lancer la recherche (maquette 02 : 300 ms). */
  debounceMs?: number;
  /** Nombre minimal de caractères (maquette 02 : 2). */
  minLength?: number;
}

/**
 * Champ de recherche (maquette 02).
 *
 * - Recherche automatique 300 ms après la dernière frappe (« debounce ») : on évite d'appeler
 *   l'API à chaque lettre tapée.
 * - Touche Entrée : recherche immédiate.
 * - En dessous de 2 caractères, rien n'est lancé (sauf champ vide = liste complète).
 * - Bouton × : vide le champ et relance la liste complète.
 */
export function AppSearchField({
  label = "Recherche",
  initialValue = "",
  onSearch,
  debounceMs = 300,
  minLength = 2,
}: AppSearchFieldProps) {
  const [value, setValue] = useState(initialValue);
  const [focused, setFocused] = useState(false);

  // Synchronisation avec une valeur imposée de l'extérieur, calculée PENDANT le rendu (motif
  // « ajuster l'état quand une prop change » de la documentation React, sans useEffect).
  // Pendant la saisie on ne touche à rien : l'URL est en retard de quelques millisecondes sur
  // le clavier, l'appliquer effacerait les dernières lettres tapées.
  const [syncedValue, setSyncedValue] = useState(initialValue);
  if (initialValue !== syncedValue) {
    setSyncedValue(initialValue);
    if (!focused && initialValue !== value.trim()) setValue(initialValue);
  }
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // Dernière fonction reçue, sans relancer l'effet à chaque rendu du parent.
  const onSearchRef = useRef(onSearch);
  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  const trigger = (term: string) => {
    const trimmed = term.trim();
    if (trimmed.length === 0 || trimmed.length >= minLength) {
      onSearchRef.current(trimmed);
    }
  };

  const schedule = (term: string) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => trigger(term), debounceMs);
  };

  // Annule une recherche en attente si le composant disparaît.
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <TextField
      type="search"
      label={label}
      value={value}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(event) => {
        setValue(event.target.value);
        schedule(event.target.value);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          clearTimeout(timer.current);
          trigger(value);
        }
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <InputAdornment position="end">
              <IconButton
                aria-label="Effacer la recherche"
                size="small"
                onClick={() => {
                  setValue("");
                  clearTimeout(timer.current);
                  onSearchRef.current("");
                }}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
    />
  );
}
