import { Stack, Typography } from "@mui/material";
import { Callings } from "../../assets/Callings.ts";
import { CallingCard } from "./CallingCard.tsx";
import useCreate from "../hook/useCreate.ts";
import { StepActions } from "./StepActions.tsx";
import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { PreparedCallingCard } from "./PreparedCallingCard";

interface CallingProps {
  onNext: () => void;
  onBack: () => void;
}

export const CallingStep = ({ onNext, onBack }: CallingProps) => {
  const { selectedCalling, addCalling, callingFavorites } = useCreate();

  return (
    <Stack spacing={1}>
      <Typography variant="h3">Berufungen</Typography>

      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
        {Callings.map((calling) => (
          <CallingCard
            key={calling.name}
            calling={calling}
            selected={selectedCalling?.name === calling.name}
            onSelect={addCalling}
            initialFavorites={
              selectedCalling?.name === calling.name ? callingFavorites : []
            }
          />
        ))}
        {PREPARED_CALLINGS.map((calling) => (
          <PreparedCallingCard key={calling.name} calling={calling} />
        ))}
      </Stack>

      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={!selectedCalling}
      />
    </Stack>
  );
};
