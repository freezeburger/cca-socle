"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AppButton, AppToast } from "@/design-system";

/**
 * Petites parties interactives de la fiche produit.
 *
 * La fiche est un Server Component ; seuls ces deux îlots ont besoin du navigateur
 * (presse-papiers, minuterie du toast). On isole l'interactivité au plus près, le reste de la
 * page n'envoie aucun JavaScript.
 */

/** Bouton « Copier » de l'identifiant, avec confirmation (maquette 03). */
export function CopyIdButton({ id }: { id: number }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  const copy = async () => {
    try {
      // L'API presse-papiers exige un contexte sécurisé (https ou localhost).
      await navigator.clipboard.writeText(String(id));
      setResult("copied");
    } catch {
      setResult("failed");
    }
  };

  return (
    <>
      <AppButton variant="text" onClick={copy}>
        Copier
      </AppButton>
      <AppToast
        open={result !== null}
        severity={result === "failed" ? "error" : "success"}
        message={result === "failed" ? "Copie impossible : sélectionnez l'identifiant à la main." : `Identifiant ${id} copié.`}
        onClose={() => setResult(null)}
        autoHideDuration={3000}
      />
    </>
  );
}

/**
 * Toast « Produit enregistré » affiché après une création ou une modification
 * (la Server Action redirige vers `/products/42?saved=1`).
 *
 * À la fermeture, `saved=1` est retiré de l'URL : un rafraîchissement de la page ou un lien
 * copié n'afficheront pas de nouveau le message.
 */
export function SavedToast({ show }: { show: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(show);

  const close = () => {
    setOpen(false);
    const params = new URLSearchParams(searchParams);
    params.delete("saved");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return <AppToast open={open} message="Produit enregistré." onClose={close} />;
}
