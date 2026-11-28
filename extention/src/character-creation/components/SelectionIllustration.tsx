import { Box, Typography } from "@mui/material";
import { useState } from "react";

/** Gleiche Bildfläche für alle Auswahlkarten, ohne abgeschnittene Ausrüstung. */
export function SelectionIllustration({
  src,
  alt,
  fit = "contain",
}: {
  src?: string;
  alt: string;
  fit?: "contain" | "cover";
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  return src && failedSource !== src ? (
    <Box
      component="img"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSource(src)}
      sx={{
        display: "block",
        width: "100%",
        aspectRatio: "3 / 2",
        objectFit: fit,
        bgcolor: "#f2e6cf",
      }}
    />
  ) : (
    <Box
      role="img"
      aria-label={`${alt}: Bild nicht verfügbar`}
      sx={{
        aspectRatio: "3 / 2",
        bgcolor: "#f2e6cf",
        display: "grid",
        placeItems: "center",
        p: 2,
        boxSizing: "border-box",
      }}
    >
      <Typography variant="body2">Bild nicht verfügbar</Typography>
    </Box>
  );
}
