import { Alert, Card, CardContent, Chip, Typography } from "@mui/material";
import type { PreparedPatron } from "../../assets/PreparedPatrons";
import { SelectionIllustration } from "./SelectionIllustration";

export function PreparedPatronCard({ patron }: { patron: PreparedPatron }) {
  return (
    <Card sx={{ minWidth: 0, height: "100%" }}>
      <SelectionIllustration
        src={patron.image ?? undefined}
        alt={patron.imageAlt}
        fit="cover"
      />
      <CardContent>
        <Typography variant="h3" sx={{ mb: 1 }}>
          {patron.name}
        </Typography>
        <Chip label="Noch nicht verfügbar" size="small" sx={{ mb: 1 }} />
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
