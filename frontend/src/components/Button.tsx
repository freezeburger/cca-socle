"use client";

import type { FC, PropsWithChildren } from "react";
import type { PropsWithVariant } from "@/types";

interface ButtonProps extends PropsWithChildren, PropsWithVariant {
  disabled?: boolean;
  onClick?: () => void;
}

/**
 * Bouton de la session 1, porté tel quel.
 *
 * `"use client"` : le composant reçoit une fonction `onClick`, donc il doit s'exécuter dans le
 * navigateur. Dans l'App Router, les composants sont des Server Components par défaut ; il faut
 * déclarer explicitement ceux qui ont besoin d'interactivité.
 *
 * @example
 * <Button>Texte</Button>
 * <Button disabled>Texte</Button>
 * <Button variant="primary" onClick={() => alert("Clic !")}>Texte</Button>
 */
const Button: FC<ButtonProps> = (props) => {
  return (
    <button
      disabled={props.disabled}
      onClick={props.onClick}
      style={{
        backgroundColor:
          props.variant === "primary" ? "blue" : props.variant === "secondary" ? "gray" : undefined,
      }}
    >
      {props.children ?? "Default Text"}
    </button>
  );
};

export default Button;
