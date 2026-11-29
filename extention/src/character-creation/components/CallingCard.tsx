import { CreationDetails, DetailSection } from "./CreationDetails";
import { Chip, Stack, Typography } from "@mui/material";
import type { Calling } from "../../assets/Callings.ts";
import { useState } from "react";
import { type CardRequirement } from "./CardCompletionMarker.tsx";

interface CallingCardProps {
  open?: boolean;
  onCancel?: () => void;
  calling: Calling;
  selected: boolean;
  initialFavorites?: string[];
  onSelect: (calling: Calling, selectedFavoriteSkill: string[]) => void;
}

export const CallingCard = ({
  calling,
  initialFavorites = [],
  onSelect,
  open,
  onCancel,
}: CallingCardProps) => {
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
    <CreationDetails
      title={calling.name}
      open={open}
      onCancel={onCancel}
      complete={isComplete}
      onConfirm={() => onSelect(calling, selectedFavoriteSkill)}
    >
      <DetailSection title="Beschreibung">
        <Typography sx={{ mb: 2 }}>{calling.description}</Typography>
      </DetailSection>
      <DetailSection
        title="Bevorzugte Fähigkeiten"
        required={true}
        initiallyOpen={true}
      >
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
      </DetailSection>
      <DetailSection
        title="Zusätzliches Einzigartiges Merkmal"
        required={false}
        initiallyOpen={false}
      >
        <Stack spacing={1} sx={{ marginTop: 1 }}>
          <Typography variant="h4">
            {calling.distinctiveFeature.name}
          </Typography>
          <Typography variant="body1">
            {calling.distinctiveFeature.description}
          </Typography>
        </Stack>
      </DetailSection>
      <DetailSection
        title="Schattenpfad"
        required={false}
        initiallyOpen={false}
      >
        <Stack spacing={1} sx={{ marginTop: 1 }}>
          <Typography variant="h4">{calling.shadowPath.name}</Typography>
          <Typography variant="body1">
            {calling.shadowPath.description}
          </Typography>
        </Stack>
      </DetailSection>
    </CreationDetails>
  );
};
