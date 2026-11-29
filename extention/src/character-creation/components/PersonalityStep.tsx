import { CreationStepLayout } from "./CreationStepLayout";
import { useState } from "react";
import { PortraitEditor } from "../../portraits/PortraitEditor";
import { filterPortraits } from "../../portraits/library";
import { Alert, TextField } from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate.ts";

interface PersonalityStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PersonalityStep = ({ onNext, onBack }: PersonalityStepProps) => {
  const [portraitBusy, setPortraitBusy] = useState(false);
  const {
    addPersonality,
    setPortrait,
    portraitChoice,
    character,
    isSaving,
    creationError,
  } = useCreate();

  return (
    <CreationStepLayout
      title="Persönlichkeit"
      actions={
        <StepActions
          nextAction="save"
          onNext={onNext}
          onBack={onBack}
          backDisabled={isSaving || portraitBusy}
          nextDisabled={isSaving || portraitBusy || !character.name.trim()}
        />
      }
    >
      <TextField
        label="Name"
        value={character.name}
        disabled={isSaving}
        slotProps={{ htmlInput: { enterKeyHint: "done" } }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            if (event.target instanceof HTMLInputElement) event.target.blur();
          }
        }}
        onChange={(e) => addPersonality(e.target.value)}
      />

      <PortraitEditor
        choices={
          character.sheet.culture && character.sheet.calling
            ? filterPortraits({
                culture: character.sheet.culture,
                calling: character.sheet.calling,
                gender: "",
              }).sort((a, b) => a.gender.localeCompare(b.gender, "de"))
            : []
        }
        selectedChoice={portraitChoice}
        culture={character.sheet.culture}
        calling={character.sheet.calling}
        name={character.name}
        portrait={character.portrait}
        onChange={setPortrait}
        onBusyChange={setPortraitBusy}
        disabled={isSaving}
      />

      {creationError && <Alert severity="error">{creationError}</Alert>}
    </CreationStepLayout>
  );
};
