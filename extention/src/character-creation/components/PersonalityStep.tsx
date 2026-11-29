import Casino from "@mui/icons-material/Casino";
import { randomCharacterName, type NameGender } from "../helper/randomName";
import { Cultures } from "../../assets/Cultuers";
import { CreationStepLayout } from "./CreationStepLayout";
import { useState } from "react";
import { PortraitEditor } from "../../portraits/PortraitEditor";
import { filterPortraits } from "../../portraits/library";
import { Alert, Button, Stack, TextField } from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import useCreate from "../hook/useCreate.ts";

interface PersonalityStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const PersonalityStep = ({ onNext, onBack }: PersonalityStepProps) => {
  const [portraitBusy, setPortraitBusy] = useState(false);
  const [nameGender, setNameGender] = useState<NameGender>("random");
  const [nameError, setNameError] = useState<string | null>(null);
  const {
    addPersonality,
    setPortrait,
    portraitChoice,
    character,
    isSaving,
    creationError,
  } = useCreate();

  const names = Cultures.find(
    (culture) => culture.name === character.sheet.culture,
  )?.names;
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

      {names && (
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
          <TextField
            select
            label="Namensliste"
            value={nameGender}
            disabled={isSaving}
            slotProps={{ select: { native: true } }}
            onChange={(event) =>
              setNameGender(event.target.value as NameGender)
            }
          >
            <option value="random">Zufällig</option>
            <option value="male">Männlich</option>
            <option value="female">Weiblich</option>
          </TextField>
          <Button
            variant="contained"
            startIcon={<Casino />}
            disabled={isSaving}
            onClick={() => {
              setNameError(null);
              try {
                addPersonality(randomCharacterName(names, nameGender));
              } catch (error) {
                setNameError(
                  error instanceof Error
                    ? error.message
                    : "Name konnte nicht erzeugt werden.",
                );
              }
            }}
          >
            Namen auswürfeln
          </Button>
        </Stack>
      )}
      {nameError && <Alert severity="error">{nameError}</Alert>}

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
