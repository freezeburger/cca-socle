"use client";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import type { ReactNode } from "react";

export interface AppIconButtonProps {
  /**
   * Libellé obligatoire : un bouton qui ne contient qu'une icône n'a pas de texte. Sans
   * `aria-label`, un lecteur d'écran annoncerait seulement « bouton ». Le libellé sert aussi
   * d'infobulle au survol.
   */
  label: string;
  icon: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  size?: "small" | "medium";
}

/**
 * Bouton icône (copier, effacer la recherche…), avec libellé accessible imposé par le type.
 */
export function AppIconButton({ label, icon, onClick, disabled, size = "small" }: AppIconButtonProps) {
  return (
    <Tooltip title={label}>
      {/* Le <span> permet à l'infobulle de fonctionner même quand le bouton est désactivé. */}
      <span>
        <IconButton aria-label={label} onClick={onClick} disabled={disabled} size={size}>
          {icon}
        </IconButton>
      </span>
    </Tooltip>
  );
}
