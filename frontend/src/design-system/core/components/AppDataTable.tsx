"use client";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import type { ReactNode } from "react";
import { AppStateView } from "./AppStateView";

export type SortDirection = "asc" | "desc";

export interface AppDataTableColumn<T> {
  /** Identifiant de la colonne (et clé de tri si `sortable`). */
  key: string;
  header: string;
  /** Contenu de la cellule pour une ligne donnée. */
  render: (row: T) => ReactNode;
  sortable?: boolean;
  /** `right` pour les montants (maquette 02 : prix aligné à droite). */
  align?: "left" | "right" | "center";
  width?: number | string;
}

export interface AppDataTableProps<T> {
  /** Description du tableau pour les lecteurs d'écran (`<caption>` masquée visuellement). */
  caption: string;
  columns: readonly AppDataTableColumn<T>[];
  rows: readonly T[];
  getRowId: (row: T) => string | number;
  /** Tri courant ; la colonne concernée affiche ▲/▼ et `aria-sort`. */
  sort?: { key: string; direction: SortDirection };
  onSortChange?: (key: string) => void;
  /** Clic sur une ligne (maquette 02 : équivaut à « Voir »). Entrée au clavier aussi. */
  onRowClick?: (row: T) => void;
  /** État de la zone de résultats. */
  status?: "ready" | "loading" | "error";
  /** Contenu affiché quand `rows` est vide (et `status` = ready). */
  emptyState?: ReactNode;
  /** Contenu affiché quand `status` = error. */
  errorState?: ReactNode;
}

/**
 * Tableau de données (maquette 02) : colonnes typées, tri, ligne cliquable, états intégrés.
 *
 * Composant générique : `T` est le type d'une ligne (par exemple `Product`). Les fonctions
 * `render` et `getRowId` sont alors vérifiées par TypeScript.
 *
 * Client Component : les colonnes contiennent des fonctions (`render`), qui ne peuvent pas être
 * transmises d'un Server Component à un Client Component (seules les données sérialisables en
 * JSON traversent cette frontière). Les colonnes sont donc définies dans un composant client
 * propre à chaque écran, qui reçoit les données en props.
 */
export function AppDataTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  sort,
  onSortChange,
  onRowClick,
  status = "ready",
  emptyState,
  errorState,
}: AppDataTableProps<T>) {
  if (status === "loading") return <AppStateView state="loading" lines={6} label={`${caption} : chargement`} />;
  if (status === "error") return <>{errorState}</>;
  if (rows.length === 0) return <>{emptyState}</>;

  return (
    <TableContainer sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}>
      <Table size="small">
        <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {caption}
        </caption>
        <TableHead>
          <TableRow>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              return (
                <TableCell
                  key={column.key}
                  align={column.align}
                  sx={{ width: column.width }}
                  // aria-sort : annonce aux lecteurs d'écran la colonne triée et le sens du tri.
                  aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
                >
                  {column.sortable && onSortChange ? (
                    <TableSortLabel
                      active={active}
                      direction={active ? sort.direction : "asc"}
                      onClick={() => onSortChange(column.key)}
                    >
                      {column.header}
                    </TableSortLabel>
                  ) : (
                    column.header
                  )}
                </TableCell>
              );
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              key={getRowId(row)}
              hover={Boolean(onRowClick)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              sx={{ cursor: onRowClick ? "pointer" : undefined, bgcolor: index % 2 === 1 ? "grey.100" : undefined }}
            >
              {columns.map((column) => (
                <TableCell key={column.key} align={column.align}>
                  {column.render(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
