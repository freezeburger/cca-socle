import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppPageHeader } from "@/design-system";
import { DesignSystemShowcase } from "./DesignSystemShowcase";

export const metadata: Metadata = { title: "Design system" };

/**
 * Vitrine du design system (`/design-system`) : chaque composant dans ses différents états.
 * Support de démonstration et de recette visuelle.
 *
 * Masquable en production : `DESIGN_SYSTEM_SHOWCASE=false` au moment du build renvoie un 404.
 */
export default function DesignSystemPage() {
  if (process.env.DESIGN_SYSTEM_SHOWCASE === "false") notFound();

  return (
    <>
      <AppPageHeader
        title="Design system"
        subtitle="Composants de base encapsulant MUI, aux couleurs et polices de la charte retenue."
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: "Design system" }]}
      />
      <DesignSystemShowcase />
    </>
  );
}
