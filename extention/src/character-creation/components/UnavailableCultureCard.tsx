import { Alert, Card, CardContent, Chip, Typography } from "@mui/material";
import type { ReactNode } from "react";

export function UnavailableCultureCard({
  name,
  description,
  illustration,
  problems,
  sourceBook,
}: {
  name: string;
  description: string;
  illustration?: ReactNode;
  problems?: string[];
  sourceBook?: string;
}) {
  return (
    <Card sx={{ maxWidth: 400, position: "relative" }}>
      {illustration}
      <Chip
        label="Noch nicht verfügbar"
        color="error"
        size="small"
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          bgcolor: "#880000",
          color: "#fff",
        }}
      />
      <CardContent sx={{ pt: illustration ? 2 : 6 }}>
        <Typography variant="h2" sx={{ mb: 1 }}>
          {name}
        </Typography>
        {sourceBook && (
          <Typography variant="body2" sx={{ mb: 1 }}>
            {sourceBook}
          </Typography>
        )}
        <Typography sx={{ mb: 2 }}>{description}</Typography>
        <Alert severity="info">
          {problems
            ? `Für diese Kultur fehlen vollständige Erstellungsdaten: ${problems.join(", ")}.`
            : "Die Beschreibung ist vorbereitet. Die Spielwerte für die Charaktererstellung fehlen noch."}{" "}
          Die Auswahl wird nach dem Regelabgleich freigeschaltet.
        </Alert>
      </CardContent>
    </Card>
  );
}
