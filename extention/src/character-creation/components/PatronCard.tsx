import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Typography,
} from "@mui/material";
import type { Patron } from "../../assets/Patrons";
import { SelectionIllustration } from "./SelectionIllustration";

export default function PatronCard({
  patron,
  selected,
  onSelect,
}: {
  patron: Patron;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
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
          <SelectionIllustration
            src={patron.image ?? undefined}
            alt={patron.imageAlt}
            fit="cover"
          />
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
          <Typography variant="body2" sx={{ mt: 1 }}>
            Bevorzugte Berufungen: {patron.preferredCallings.join(", ")}
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            Ziel: {patron.goal}
          </Typography>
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
