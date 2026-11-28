import { SelectionIllustration } from "./SelectionIllustration";
import { CALLING_ILLUSTRATIONS } from "../../assets/illustrations";
import {
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Divider,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import type { Calling } from "../../assets/Callings.ts";
import { useState } from "react";
import {
  CardCompletionMarker,
  type CardRequirement,
} from "./CardCompletionMarker.tsx";

interface CallingCardProps {
  calling: Calling;
  selected: boolean;
  initialFavorites?: string[];
  onSelect: (calling: Calling, selectedFavoriteSkill: string[]) => void;
}

export const CallingCard = ({
  calling,
  selected,
  initialFavorites = [],
  onSelect,
}: CallingCardProps) => {
  const [tab, setTab] = useState(0);
  const [selectedFavoriteSkill, setSelectedFavoriteSkill] =
    useState<string[]>(initialFavorites);

  const handleFavoriteSkillSelection = (feature: string) => {
    setSelectedFavoriteSkill((prev) => {
      if (prev.includes(feature)) {
        return prev.filter((c) => c !== feature);
      }

      if (prev.length < calling.favoriteSkills.limit) {
        return [...prev, feature];
      }

      return prev;
    });
  };

  const requirements: CardRequirement[] = [
    {
      label: `Bevorzugte Fähigkeiten (${selectedFavoriteSkill.length}/${calling.favoriteSkills.limit})`,
      met: selectedFavoriteSkill.length === calling.favoriteSkills.limit,
    },
  ];

  const isComplete = requirements.every((requirement) => requirement.met);

  return (
    <Card
      sx={{
        width: 400,
        maxWidth: "100%",
        position: "relative",
        border: selected ? "#880000 solid 1px" : "rgba(0,0,0,0) solid 1px",
      }}
    >
      <CardCompletionMarker requirements={requirements} />
      <CardActionArea
        disabled={!isComplete}
        sx={{ opacity: isComplete ? 1 : 0.6 }}
        onClick={() => onSelect(calling, selectedFavoriteSkill)}
      >
        <SelectionIllustration
          src={CALLING_ILLUSTRATIONS[calling.name]}
          alt={calling.name}
          fit="cover"
        />
        <CardContent>
          <Typography variant="h2" sx={{ marginBottom: 1 }}>
            {calling.name}
          </Typography>
          <Typography variant="body1">{calling.description}</Typography>
        </CardContent>
      </CardActionArea>
      <Divider />
      <CardContent sx={{ paddingTop: 0 }}>
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          variant="scrollable"
          scrollButtons
        >
          <Tab label="Bevorzugte Fähigkeiten" />
          <Tab label="Zusätzliches Einzigartiges Merkmal" />
          <Tab label="Schattenpfad" />
        </Tabs>
        {tab === 0 && (
          <>
            <Typography variant="body1" sx={{ marginBottom: 1 }}>
              Wähle zwei Fertigkeiten aus, diese sind Bevorzugt.
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap", marginTop: 1 }}
            >
              {calling.favoriteSkills.skills.map((item) => (
                <Chip
                  key={`${item}-favorite`}
                  label={item}
                  aria-pressed={selectedFavoriteSkill.includes(item)}
                  size="small"
                  variant={
                    selectedFavoriteSkill.includes(item) ? "filled" : "outlined"
                  }
                  color="primary"
                  onClick={() => handleFavoriteSkillSelection(item)}
                />
              ))}
            </Stack>
          </>
        )}
        {tab === 1 && (
          <Stack spacing={1} sx={{ marginTop: 1 }}>
            <Typography variant="h4">
              {calling.distinctiveFeature.name}
            </Typography>
            <Typography variant="body1">
              {calling.distinctiveFeature.description}
            </Typography>
          </Stack>
        )}
        {tab === 2 && (
          <Stack spacing={1} sx={{ marginTop: 1 }}>
            <Typography variant="h4">{calling.shadowPath.name}</Typography>
            <Typography variant="body1">
              {calling.shadowPath.description}
            </Typography>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};
