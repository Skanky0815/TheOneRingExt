import { Box, Typography } from "@mui/material";
import { useState } from "react";
import eyeImage from "../../assets/img/dice/eye.svg";

/** Gleiche Bildfläche für alle Auswahlkarten, ohne abgeschnittene Ausrüstung. */
export function SelectionIllustration({
  src,
  alt,
  fit = "contain",
  loading = "lazy",
  aspectRatio = "3 / 2",
}: {
  src?: string;
  alt: string;
  fit?: "contain" | "cover";
  loading?: "eager" | "lazy";
  aspectRatio?: string;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  return src && failedSource !== src ? (
    <Box
      component="img"
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailedSource(src)}
      sx={{
        display: "block",
        width: "100%",
        aspectRatio,
        objectFit: fit,
        bgcolor: "#f2e6cf",
      }}
    />
  ) : (
    <Box
      role="img"
      aria-label={`${alt}: Bild nicht verfügbar`}
      sx={{
        aspectRatio,
        bgcolor: "#f2e6cf",
        display: "grid",
        placeItems: "center",
        alignContent: "center",
        gap: 1,
        p: 2,
        boxSizing: "border-box",
      }}
    >
      <Box
        component="img"
        src={eyeImage}
        alt=""
        aria-hidden="true"
        sx={{ width: "40%", maxWidth: 128, height: "auto" }}
      />
      <Typography variant="body2">Bild nicht verfügbar</Typography>
    </Box>
  );
}
