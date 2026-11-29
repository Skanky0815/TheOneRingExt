import {
  Box,
  Avatar,
  Card,
  CardActionArea,
  CardContent,
  CardHeader,
  Chip,
  Typography,
} from "@mui/material";
import { SelectionIllustration } from "./SelectionIllustration";
import type { ReactNode } from "react";
import eyeImage from "../../assets/img/dice/eye.svg";

export function CreationChoiceCard({
  name,
  description,
  image,
  selected,
  onOpen,
  disabled = false,
  avatar = false,
  placeholder,
}: {
  name: string;
  description: string;
  image?: string;
  selected: boolean;
  onOpen: () => void;
  disabled?: boolean;
  avatar?: boolean;
  placeholder?: ReactNode;
}) {
  return (
    <Card
      sx={{
        width: avatar ? "100%" : 400,
        maxWidth: "100%",
        containerType: avatar ? "inline-size" : undefined,
        border: "2px solid",
        borderColor: selected ? "primary.main" : "transparent",
      }}
    >
      <CardActionArea
        aria-label={`${name} auswählen`}
        aria-pressed={selected}
        onClick={onOpen}
        disabled={disabled}
      >
        {avatar && selected && (
          <Chip
            label="Ausgewählt"
            color="primary"
            size="small"
            sx={{ position: "absolute", top: 8, right: 8 }}
          />
        )}
        {avatar ? (
          <CardHeader
            avatar={
              <Avatar
                src={image}
                alt={name}
                sx={{ width: 80, height: 80, bgcolor: "#f2e6cf" }}
              >
                {placeholder ?? (
                  <Box
                    component="img"
                    src={eyeImage}
                    alt={`${name}: Bild nicht verfügbar`}
                    sx={{ width: "70%" }}
                  />
                )}
              </Avatar>
            }
            title={
              <Typography variant="h3" sx={{ overflowWrap: "anywhere" }}>
                {name}
              </Typography>
            }
            subheader={description}
            sx={{
              textAlign: "left",
              "& .MuiCardHeader-content": { minWidth: 0 },
              "& .MuiCardHeader-subheader": { overflowWrap: "anywhere" },
              "@container (max-width: 240px)": {
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 1,
                "& .MuiCardHeader-avatar": { mr: 0 },
                "& .MuiCardHeader-content": { width: "100%" },
              },
            }}
          />
        ) : (
          <>
            <Box sx={{ position: "relative" }}>
              <SelectionIllustration src={image} alt={name} fit="cover" />
              {selected && (
                <Chip
                  label="Ausgewählt"
                  color="primary"
                  size="small"
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                  }}
                />
              )}
            </Box>
            <CardContent>
              <Typography variant="h2" sx={{ mb: 1 }}>
                {name}
              </Typography>
              <Typography>{description}</Typography>
            </CardContent>
          </>
        )}
      </CardActionArea>
    </Card>
  );
}
