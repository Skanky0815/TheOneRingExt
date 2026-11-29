import { useId } from "react";
import {
  Alert,
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import {
  culturalVirtuesFor,
  meetsCulturalVirtueBasics,
} from "../assets/CulturalVirtues";

export function CulturalVirtueReference({
  culture,
  wisdom = 1,
  creation = false,
}: {
  culture: string;
  wisdom?: number;
  creation?: boolean;
}) {
  const instance = useId();
  const virtues = culturalVirtuesFor(culture);
  if (!virtues.length) return null;
  return (
    <Stack spacing={2}>
      <Alert severity="info">
        Kulturelle Vorteile gehören zur jeweiligen Kultur und sind erst ab
        Weisheit 2 verfügbar.
        {creation
          ? " Bei der Erstellung beginnt dein Held mit Weisheit 1; hier ist keiner dieser Vorteile wählbar."
          : " Diese Karten dienen zum Nachschlagen. Hier werden keine Vorteile vergeben oder Effekte angewandt."}
      </Alert>
      {virtues.map((virtue) => (
        <Card
          key={virtue.id}
          component="article"
          variant="outlined"
          aria-labelledby={`${instance}-${virtue.id}`}
        >
          <CardContent>
            <Stack spacing={1}>
              <Typography
                id={`${instance}-${virtue.id}`}
                component="h4"
                variant="h4"
                sx={{ color: "primary.main" }}
              >
                {virtue.name}
              </Typography>
              <Chip
                size="small"
                sx={{ alignSelf: "flex-start" }}
                label={
                  !creation &&
                  meetsCulturalVirtueBasics(culture, wisdom, virtue.id)
                    ? "Weisheit erfüllt · ab Rang 2"
                    : "Ab Weisheit 2"
                }
              />
              <Typography>{virtue.effect}</Typography>
              <Typography variant="caption">
                Grundregelwerk, S. {virtue.page}
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
