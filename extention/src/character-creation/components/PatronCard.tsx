import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Typography,
} from "@mui/material";
import { useState } from "react";
import type { Patron } from "../../assets/Patrons";

export default function PatronCard({
  patron,
  selected,
  onSelect,
}: {
  patron: Patron;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const hasImage = patron.image && failedImage !== patron.image;
  return (
    <Card
      sx={{
        minWidth: 0,
        height: "100%",
        border: "2px solid",
        borderColor: selected ? "primary.main" : "transparent",
      }}
    >
      <CardActionArea
        aria-label={patron.name}
        aria-pressed={selected}
        onClick={() => onSelect(patron.id)}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          justifyContent: "flex-start",
        }}
      >
        <Box
          sx={{
            position: "relative",
            aspectRatio: "3 / 2",
            bgcolor: "action.hover",
            overflow: "hidden",
          }}
        >
          {hasImage ? (
            <Box
              component="img"
              src={patron.image!}
              alt={patron.imageAlt}
              loading="lazy"
              onError={() => setFailedImage(patron.image)}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : (
            <Box
              role="img"
              aria-label={`Kein Bild für ${patron.name}`}
              sx={{
                height: "100%",
                display: "grid",
                placeItems: "center",
                p: 2,
                textAlign: "center",
              }}
            >
              <Typography variant="body2">Bild nicht verfügbar</Typography>
            </Box>
          )}
          {selected && (
            <Chip
              label="Ausgewählt"
              color="primary"
              size="small"
              sx={{ position: "absolute", top: 8, right: 8 }}
            />
          )}
        </Box>
        <CardContent sx={{ flexGrow: 1, overflowWrap: "anywhere" }}>
          <Typography variant="h3" sx={{ mb: 1 }}>
            {patron.name}
          </Typography>
          <Typography variant="body2">{patron.description}</Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2">
            Gemeinschaftsbonus: +{patron.bonus}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {patron.effect}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
