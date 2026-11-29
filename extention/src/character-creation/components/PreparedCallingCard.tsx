import { SelectionIllustration } from "./SelectionIllustration";
import { Alert, Card, CardContent, Chip, Typography } from "@mui/material";
import type { PreparedCalling } from "../../assets/PreparedCallings";

export function PreparedCallingCard({ calling }: { calling: PreparedCalling }) {
  return (
    <Card sx={{ width: 400, maxWidth: "100%", position: "relative" }}>
      <SelectionIllustration
        src={calling.image}
        alt={calling.name}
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
        <Typography variant="h2" sx={{ mb: 1 }}>
          {calling.name}
        </Typography>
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
