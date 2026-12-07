import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { layout } from "../tokens";

export interface SidebarItem {
  label: string;
  href: string;
  /** Pastille numérique (maquette 05 : nombre de notifications non lues). */
  badge?: number;
}

export interface AppSidebarNavProps {
  items: readonly SidebarItem[];
  /** Chemin de la page courante, pour mettre l'entrée correspondante en évidence. */
  currentPath: string;
  /** Pied du menu (« v1 · aide »). */
  footer?: ReactNode;
}

/** Une entrée est active sur sa propre URL et sur les pages « filles » (/products/12). */
function isActive(href: string, currentPath: string): boolean {
  return href === "/" ? currentPath === "/" : currentPath === href || currentPath.startsWith(`${href}/`);
}

/**
 * Menu latéral (maquettes 02 à 05).
 *
 * Le composant ne lit pas lui-même l'URL : il la reçoit (`currentPath`). Il reste ainsi
 * indépendant de Next.js ; c'est l'adaptateur `AppShell` qui fournit le chemin courant.
 * `aria-current="page"` signale l'entrée active aux lecteurs d'écran.
 */
export function AppSidebarNav({ items, currentPath, footer }: AppSidebarNavProps) {
  return (
    <Box
      component="nav"
      aria-label="Navigation principale"
      sx={{
        width: layout.sidebarWidth,
        flexShrink: 0,
        bgcolor: "grey.200",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: "calc(100vh - 68px)",
      }}
    >
      <List>
        {items.map((item) => {
          const active = isActive(item.href, currentPath);
          return (
            <ListItemButton
              key={item.href}
              href={item.href}
              selected={active}
              aria-current={active ? "page" : undefined}
              sx={{
                borderLeft: 4,
                borderColor: active ? "primary.main" : "transparent",
                "&.Mui-selected": { bgcolor: "common.white" },
              }}
            >
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontFamily: "var(--font-barlow-condensed)", fontWeight: 600, textTransform: "uppercase" } } }}
              />
              {item.badge ? (
                <Badge
                  badgeContent={item.badge}
                  color="secondary"
                  // Le nombre seul ne suffit pas à un lecteur d'écran : on précise ce qu'il compte.
                  slotProps={{ badge: { "aria-label": `${item.badge} non lues` } }}
                  sx={{ mr: 1 }}
                />
              ) : null}
            </ListItemButton>
          );
        })}
      </List>
      {footer && (
        <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
          {footer}
        </Typography>
      )}
    </Box>
  );
}
