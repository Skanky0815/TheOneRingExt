import { useDraftState } from "../drafts/context";
import { CreationDetails, DetailSection } from "./CreationDetails";
import {
  Chip,
  Stack,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import type { Calling } from "../../assets/Callings.ts";

interface CallingCardProps {
  open?: boolean;
  onCancel?: () => void;
  calling: Calling;
  selected: boolean;
  initialFavorites?: string[];
  initialSpecialization?: string;
  onSelect: (
    calling: Calling,
    selectedFavoriteSkill: string[],
    specialization?: string,
  ) => void;
}

export const CallingCard = ({
  calling,
  initialFavorites = [],
  initialSpecialization,
  onSelect,
  open,
  onCancel,
}: CallingCardProps) => {
  const [selectedFavoriteSkill, setSelectedFavoriteSkill] = useDraftState<
    string[]
  >(`calling:${calling.name}:favorites`, initialFavorites);

  const [specialization, setSpecialization] = useDraftState<string | undefined>(
    `calling:${calling.name}:specialization`,
    initialSpecialization,
  );
  const featureComplete =
    !calling.distinctiveFeatureOptions ||
    calling.distinctiveFeatureOptions.includes(specialization ?? "");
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

  const favoritesComplete =
    selectedFavoriteSkill.length === calling.favoriteSkills.limit;
  const isComplete = favoritesComplete && featureComplete;

  return (
    <CreationDetails
      title={calling.name}
      open={open}
      onCancel={onCancel}
      complete={isComplete}
      onConfirm={() =>
        onSelect(
          calling,
          selectedFavoriteSkill,
          ...(calling.distinctiveFeatureOptions ? [specialization] : []),
        )
      }
    >
      <DetailSection
        title="Bevorzugte Fähigkeiten"
        required={true}
        complete={favoritesComplete}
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
        required={Boolean(calling.distinctiveFeatureOptions)}
        complete={featureComplete}
        initiallyOpen={false}
      >
        <Stack spacing={1} sx={{ marginTop: 1 }}>
          {calling.distinctiveFeatureOptions && (
            <FormControl>
              <FormLabel>Feindart für Feindwissen</FormLabel>
              <RadioGroup
                value={specialization ?? ""}
                onChange={(event) => setSpecialization(event.target.value)}
              >
                {calling.distinctiveFeatureOptions.map((name) => (
                  <FormControlLabel
                    key={name}
                    value={name}
                    control={<Radio />}
                    label={name}
                  />
                ))}
              </RadioGroup>
            </FormControl>
          )}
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
