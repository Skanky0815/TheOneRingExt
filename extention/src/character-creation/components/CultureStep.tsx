import { Stack, Typography } from "@mui/material";
import { Cultures } from "../../assets/Cultuers.ts";
import { CultureCard } from "./CultureCard.tsx";
import useCreate from "../hook/useCreate.ts";
import { StepActions } from "./StepActions.tsx";

interface CultureStepProps {
  onNext: () => void;
  onBack: () => void;
}

export default function CultureStep({ onNext, onBack }: CultureStepProps) {
  const { selectedCulture, addCulture } = useCreate();

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Heldenhafte Kulturen</Typography>

      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        {Cultures.map((culture) => (
          <CultureCard
            key={`${culture.name}-culture`}
            culture={culture}
            onSelect={addCulture}
            selected={culture.name === selectedCulture?.name}
          />
        ))}
      </Stack>

      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={!selectedCulture}
      />
    </Stack>
  );
}
