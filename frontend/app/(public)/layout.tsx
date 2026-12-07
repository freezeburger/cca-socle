import { AppTopBar } from "@/design-system";

/**
 * Gabarit des pages publiques (groupe de routes `(public)`) : barre supérieure seule, sans
 * menu latéral ni menu utilisateur (maquette 01 : « écran public, sans menu applicatif »).
 *
 * Deux groupes, deux layouts : c'est ainsi qu'une même application a des pages « habillées »
 * et des pages nues, sans condition dans le code.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppTopBar />
      <main style={{ display: "flex", justifyContent: "center", padding: "64px 16px" }}>{children}</main>
    </>
  );
}
