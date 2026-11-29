import { Alert, Card, CardContent, Chip, Typography } from "@mui/material";
import type { PreparedPatron } from "../../assets/PreparedPatrons";
import { SelectionIllustration } from "./SelectionIllustration";

export function PreparedPatronCard({ patron }: { patron: PreparedPatron }) {
  return (
    <Card sx={{ minWidth: 0, height: "100%", position: "relative" }}>
      <SelectionIllustration
        src={patron.image ?? undefined}
        alt={patron.imageAlt}
        fit="cover"
      />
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
      <CardContent>
        <Typography variant="h3" sx={{ mb: 1 }}>
          {patron.name}
        </Typography>
        <Typography variant="body2" sx={{ mb: 1 }}>
          {patron.sourceBook}
        </Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>
          {patron.description}
        </Typography>
        <Alert severity="info">
          Vorläufige Vorschau. Bezeichnung, Gemeinschaftsbonus und Sonderwirkung
          werden noch am Buch abgeglichen. Danach wird die Auswahl
          freigeschaltet.
        </Alert>
      </CardContent>
    </Card>
  );
}
