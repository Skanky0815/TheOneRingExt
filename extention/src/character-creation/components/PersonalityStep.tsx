import { useState } from "react";
import { PortraitEditor } from "../../portraits/PortraitEditor";
import { Alert, Stack, TextField, Typography } from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate.ts";

interface PersonalityStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PersonalityStep = ({ onNext, onBack }: PersonalityStepProps) => {
  const [portraitBusy, setPortraitBusy] = useState(false);
  const { addPersonality, setPortrait, character, isSaving, creationError } =
    useCreate();

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Persönlichkeit</Typography>

      <TextField
        label="Name"
        value={character.name}
        disabled={isSaving}
        onChange={(e) => addPersonality(e.target.value)}
      />

      <PortraitEditor
        name={character.name}
        portrait={character.portrait}
        onChange={setPortrait}
        onBusyChange={setPortraitBusy}
        disabled={isSaving}
      />

      {creationError && <Alert severity="error">{creationError}</Alert>}
      <StepActions
        onNext={onNext}
        onBack={onBack}
        nextDisabled={isSaving || portraitBusy || !character.name.trim()}
      />
    </Stack>
  );
};
