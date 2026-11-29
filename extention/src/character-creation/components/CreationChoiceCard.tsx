import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Typography,
} from "@mui/material";
import { SelectionIllustration } from "./SelectionIllustration";

export function CreationChoiceCard({
  name,
  description,
  image,
  selected,
  onOpen,
}: {
  name: string;
  description: string;
  image?: string;
  selected: boolean;
  onOpen: () => void;
}) {
  return (
    <Card
      sx={{
        width: 400,
        maxWidth: "100%",
        border: "2px solid",
        borderColor: selected ? "primary.main" : "transparent",
      }}
    >
      <CardActionArea
        aria-label={`${name} auswählen`}
        aria-pressed={selected}
        onClick={onOpen}
      >
        <Box sx={{ position: "relative" }}>
          <SelectionIllustration src={image} alt={name} fit="cover" />
          {selected && (
            <Chip
              label="Ausgewählt"
              color="primary"
              size="small"
              sx={{ position: "absolute", top: 8, right: 8 }}
            />
          )}
        </Box>
        <CardContent>
          <Typography variant="h2" sx={{ mb: 1 }}>
            {name}
          </Typography>
          <Typography>{description}</Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
