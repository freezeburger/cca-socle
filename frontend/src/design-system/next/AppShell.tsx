"use client";

import Box from "@mui/material/Box";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AppSidebarNav, type SidebarItem } from "../core/components/AppSidebarNav";
import { AppTopBar } from "../core/components/AppTopBar";

export interface AppShellProps {
  children: ReactNode;
  navItems: readonly SidebarItem[];
  /** Zone de droite de la barre supérieure (menu utilisateur en branche secure). */
  userSlot?: ReactNode;
}

/**
 * Gabarit applicatif : barre supérieure + menu latéral + zone de contenu (maquettes 02 à 05).
 *
 * Adaptateur Next.js : il lit le chemin courant avec `usePathname()` (hook client de Next.js)
 * et le transmet au menu latéral, qui reste, lui, indépendant du framework.
 *
 * Pourquoi un <Suspense> autour du menu ? Sur une route dynamique (`/products/[id]`), le
 * chemin exact n'est connu qu'à la requête. Avec Cache Components, lire l'URL hors <Suspense>
 * bloquerait le prérendu de toute la page. Le menu est donc prérendu sans élément actif
 * (`fallback`), puis l'élément actif apparaît dès que le chemin est connu.
 */
export function AppShell({ children, navItems, userSlot }: AppShellProps) {
  return (
    <>
      <AppTopBar endSlot={userSlot} />
      <Box sx={{ display: "flex" }}>
        <Suspense fallback={<AppSidebarNav items={navItems} currentPath="" footer="v1 · aide" />}>
          <CurrentSidebarNav items={navItems} />
        </Suspense>
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
          {children}
        </Box>
      </Box>
    </>
  );
}

/** Menu latéral avec l'élément de la page courante mis en évidence. */
function CurrentSidebarNav({ items }: { items: readonly SidebarItem[] }) {
  const pathname = usePathname() ?? "/";
  return <AppSidebarNav items={items} currentPath={pathname} footer="v1 · aide" />;
}
