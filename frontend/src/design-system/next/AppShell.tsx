"use client";

import Box from "@mui/material/Box";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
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
 */
export function AppShell({ children, navItems, userSlot }: AppShellProps) {
  const pathname = usePathname();

  return (
    <>
      <AppTopBar endSlot={userSlot} />
      <Box sx={{ display: "flex" }}>
        <AppSidebarNav items={navItems} currentPath={pathname} footer="v1 · aide" />
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 4 } }}>
          {children}
        </Box>
      </Box>
    </>
  );
}
