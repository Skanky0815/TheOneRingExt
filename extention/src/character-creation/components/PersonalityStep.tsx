import { Stack, TextField, Typography } from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate.ts";

interface PersonalityStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PersonalityStep = ({ onNext, onBack }: PersonalityStepProps) => {
  const { addPersonality } = useCreate();

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Persönlichkeit</Typography>

      <TextField
        label="Name"
        onChange={(e) => addPersonality(e.target.value)}
      />

      <StepActions onNext={onNext} onBack={onBack} nextDisabled={false} />
    </Stack>
  );
};
