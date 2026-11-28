import { Stack, Typography } from "@mui/material";
import { StepActions } from "./StepActions.tsx";

interface PatreonStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PatreonStep = ({ onNext, onBack }: PatreonStepProps) => {
  return (
    <Stack spacing={2}>
      <Typography variant="h3">Gönner</Typography>
      <StepActions onNext={onNext} onBack={onBack} nextDisabled={false} />
    </Stack>
  );
};
