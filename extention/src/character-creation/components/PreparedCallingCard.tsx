import { SelectionIllustration } from "./SelectionIllustration";
import { Alert, Card, CardContent, Chip, Typography } from "@mui/material";
import type { PreparedCalling } from "../../assets/PreparedCallings";

export function PreparedCallingCard({ calling }: { calling: PreparedCalling }) {
  return (
    <Card sx={{ width: 400, maxWidth: "100%" }}>
      <SelectionIllustration
        src={calling.image}
        alt={calling.name}
        fit="cover"
      />
      <CardContent>
        <Typography variant="h2" sx={{ mb: 1 }}>
          {calling.name}
        </Typography>
        <Chip label="Noch nicht verfügbar" size="small" sx={{ mb: 1 }} />
        <Typography sx={{ mb: 2 }}>{calling.description}</Typography>
        <Alert severity="info">
          Die Beschreibung ist vorbereitet. Bevorzugte Fertigkeiten,
          zusätzliches Merkmal und Schattenpfad werden noch am Regelwerk
          abgeglichen. Danach wird die Auswahl freigeschaltet.
        </Alert>
      </CardContent>
    </Card>
  );
}
