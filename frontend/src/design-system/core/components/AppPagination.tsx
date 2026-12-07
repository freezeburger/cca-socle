"use client";

import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export interface AppPaginationProps {
  /** Page courante, à partir de 1. */
  page: number;
  pageSize: number;
  /** Nombre total d'éléments (toutes pages confondues). */
  total: number;
  onPageChange: (page: number) => void;
}

/**
 * Pagination (maquette 02) : résumé « 1–20 sur 128 » + numéros de page.
 *
 * Les boutons précédent/suivant sont désactivés aux bornes par MUI ; les libellés accessibles
 * (« Aller à la page 3 »…) viennent de la locale française du thème.
 */
export function AppPagination({ page, pageSize, total, onPageChange }: AppPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, mt: 2 }}>
      <Typography color="text.secondary" aria-live="polite">
        {first}–{last} sur {total}
      </Typography>
      <Pagination
        page={page}
        count={pageCount}
        onChange={(_, value) => onPageChange(value)}
        color="primary"
        showFirstButton={false}
        showLastButton={false}
      />
    </Stack>
  );
}
