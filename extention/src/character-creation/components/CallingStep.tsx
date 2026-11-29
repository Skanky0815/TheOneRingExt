import { CALLING_ILLUSTRATIONS } from "../../assets/illustrations";
import { useState } from "react";
import { CreationChoiceCard } from "./CreationChoiceCard";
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
  const [active, setActive] = useState<string | null>(null);

  return (
    <Stack spacing={1}>
      <Typography variant="h3">Berufungen</Typography>

      <>
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
          {Callings.map((calling) => (
            <CreationChoiceCard
              key={calling.name}
              name={calling.name}
              description={calling.description}
              image={CALLING_ILLUSTRATIONS[calling.name]}
              selected={calling.name === selectedCalling?.name}
              onOpen={() => setActive(calling.name)}
            />
          ))}
          {PREPARED_CALLINGS.map((calling) => (
            <PreparedCallingCard key={calling.name} calling={calling} />
          ))}
        </Stack>
      </>
      {Callings.filter((calling) => calling.name === active).map((calling) => (
        <CallingCard
          key={calling.name}
          calling={calling}
          selected={calling.name === selectedCalling?.name}
          initialFavorites={
            calling.name === selectedCalling?.name ? callingFavorites : []
          }
          open
          onCancel={() => setActive(null)}
          onSelect={(...choices) => {
            addCalling(...choices);
            setActive(null);
          }}
        />
      ))}

      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={active !== null || !selectedCalling}
      />
    </Stack>
  );
};
