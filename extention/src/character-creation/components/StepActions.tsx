import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import { Button, Stack } from "@mui/material";

interface StepActionsProps {
  onNext: () => void;
  onBack: () => void;
  nextDisabled?: boolean;
  backDisabled?: boolean;
  nextAction?: "continue" | "save";
}

export const StepActions = ({
  onNext,
  onBack,
  nextDisabled,
  backDisabled,
  nextAction = "continue",
}: StepActionsProps) => (
  <Stack direction="row" sx={{ justifyContent: "space-between" }}>
    <Button
      type="button"
      startIcon={<CloseIcon />}
      variant="outlined"
      disabled={backDisabled}
      onClick={onBack}
    >
      abbrechen
    </Button>
    <Button
      type="button"
      aria-label={nextAction === "save" ? "Charakter speichern" : undefined}
      startIcon={nextAction === "save" ? <SaveOutlinedIcon /> : undefined}
      endIcon={nextAction === "continue" ? <ArrowForwardIcon /> : undefined}
      variant="contained"
      disabled={nextDisabled}
      onClick={onNext}
    >
      {nextAction === "save" ? "Speichern" : "weiter"}
    </Button>
  </Stack>
);
