"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Image from "next/image";
import { useState } from "react";

export interface AppImageProps {
  src: string;
  /** Texte alternatif obligatoire (maquette 03 : alt = titre du produit). */
  alt: string;
  width: number;
  height: number;
  /** Texte affiché si l'image ne se charge pas. */
  fallbackLabel?: string;
}

/**
 * Image du design system (maquettes 02, 03, 04), basée sur `next/image`.
 *
 * `next/image` redimensionne et convertit l'image côté serveur (WebP/AVIF), à la taille
 * réellement affichée, et la charge en différé quand elle n'est pas visible. Les domaines
 * autorisés sont déclarés dans `next.config.ts` (`images.remotePatterns`).
 *
 * Si l'image échoue (URL cassée, serveur indisponible), un cadre « Image indisponible »
 * de même taille la remplace : la mise en page ne bouge pas.
 */
export function AppImage({ src, alt, width, height, fallbackLabel = "Image indisponible" }: AppImageProps) {
  // On mémorise l'URL en échec : si `src` change (nouvel aperçu), la nouvelle image est retentée.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <Box
        role="img"
        aria-label={`${alt} — ${fallbackLabel}`}
        sx={{
          width,
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "grey.100",
          border: 1,
          borderColor: "divider",
          borderRadius: 1,
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center" }}>
          {fallbackLabel}
        </Typography>
      </Box>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      style={{ objectFit: "contain", borderRadius: 4 }}
      onError={() => setFailedSrc(src)}
    />
  );
}
