import { Stack, Typography } from "@mui/material";
import { Cultures } from "../../assets/Cultuers.ts";
import { CultureCard } from "./CultureCard.tsx";
import useCreate from "../hook/useCreate.ts";
import { StepActions } from "./StepActions.tsx";
import { cultureProblems } from "../helper/validateCulture";

interface CultureStepProps {
  onNext: () => void;
  onBack: () => void;
}

export default function CultureStep({ onNext, onBack }: CultureStepProps) {
  const { selectedCulture, addCulture, cultureChoices } = useCreate();

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Heldenhafte Kulturen</Typography>

      {selectedCulture && (
        <Typography>
          Bei einer anderen Kultur oder anderen kulturellen Kampffähigkeiten
          musst du deine Erfahrungspunkte neu verteilen. Gleiche Auswahlen
          behalten deine Steigerungen.
        </Typography>
      )}
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        {Cultures.map((culture) => (
          <CultureCard
            key={`${culture.name}-culture`}
            culture={culture}
            onSelect={addCulture}
            initialChoices={
              culture.name === selectedCulture?.name ? cultureChoices : null
            }
            selected={culture.name === selectedCulture?.name}
          />
        ))}
      </Stack>

      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={
          !selectedCulture || cultureProblems(selectedCulture).length > 0
        }
      />
    </Stack>
  );
}
