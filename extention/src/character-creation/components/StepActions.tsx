import { Button, Stack } from "@mui/material";

interface StepActionsProps {
  onNext: () => void;
  onBack: () => void;
  nextDisabled?: boolean;
}

export const StepActions = ({
  onNext,
  onBack,
  nextDisabled,
}: StepActionsProps) => (
  <Stack direction="row" sx={{ justifyContent: "space-between" }}>
    <Button variant="outlined" onClick={onBack}>
      abbrechen
    </Button>
    <Button variant="contained" disabled={nextDisabled} onClick={onNext}>
      weiter
    </Button>
  </Stack>
);
