import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Button, Stack } from "@mui/material";

interface StepActionsProps {
  onNext: () => void;
  onBack: () => void;
  nextDisabled?: boolean;
  backDisabled?: boolean;
}

export const StepActions = ({
  onNext,
  onBack,
  nextDisabled,
  backDisabled,
}: StepActionsProps) => (
  <Stack direction="row" sx={{ justifyContent: "space-between" }}>
    <Button
      startIcon={<CloseIcon />}
      variant="outlined"
      disabled={backDisabled}
      onClick={onBack}
    >
      abbrechen
    </Button>
    <Button
      endIcon={<ArrowForwardIcon />}
      variant="contained"
      disabled={nextDisabled}
      onClick={onNext}
    >
      weiter
    </Button>
  </Stack>
);
