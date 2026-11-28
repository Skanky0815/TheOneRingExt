import { Alert, Stack, TextField, Typography } from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate.ts";

interface PersonalityStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PersonalityStep = ({ onNext, onBack }: PersonalityStepProps) => {
  const { addPersonality, character, isSaving, creationError } = useCreate();

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Persönlichkeit</Typography>

      <TextField
        label="Name"
        value={character.name}
        disabled={isSaving}
        onChange={(e) => addPersonality(e.target.value)}
      />

      {creationError && <Alert severity="error">{creationError}</Alert>}
      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={isSaving || !character.name.trim()}
      />
    </Stack>
  );
};
