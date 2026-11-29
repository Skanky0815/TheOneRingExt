import { CreationScrollContext } from "./context/CreationScrollContext";
import {
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Typography,
} from "@mui/material";
import Container from "@mui/material/Container";
import { useState } from "react";
import OBR from "@owlbear-rodeo/sdk";
import CultureStep from "./components/CultureStep.tsx";
import { CallingStep } from "./components/CallingStep.tsx";
import useCreate from "./hook/useCreate.ts";
import { PreviousExperienceStep } from "./components/PreviousExperienceStep.tsx";
import { EquipmentStep } from "./components/EquipmentStep.tsx";
import { PatreonStep } from "./components/PatreonStep.tsx";
import { PersonalityStep } from "./components/PersonalityStep.tsx";
import { RewardBenefitStep } from "./components/RewardBenefitStep.tsx";

export default function CharacterCreation({
  onClose,
}: {
  onClose?: () => void;
}) {
  const [activeStep, setActiveStep] = useState(0);
  const {
    saveCharacter,
    selectedCalling,
    selectedCulture,
    character,
    patronSelection,
  } = useCreate();
  const equipmentNames = [
    ...new Set(
      [
        ...character.sheet.weapons
          .filter((weapon) => weapon.name !== "Waffenlos")
          .map((weapon) => weapon.name),
        character.sheet.armor?.name,
        character.sheet.helm?.name,
        character.sheet.shield?.name,
        ...character.sheet.items.map((item) => item.name),
      ].filter((name): name is string => Boolean(name)),
    ),
  ];

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
      return;
    }
    OBR.popover.close("character-create");
  };

  const handleSave = () => {
    saveCharacter();
  };

  return (
    <CreationScrollContext.Provider value={true}>
      <Container maxWidth="md">
        <Stack spacing={2} sx={{ paddingY: 2 }}>
          <Typography variant="h1" sx={{ textAlign: "center" }}>
            Neuen Charakter erstellen
          </Typography>

          <Stepper activeStep={activeStep} orientation="vertical">
            <Step>
              <StepLabel>
                Kultur{" "}
                {selectedCulture && (
                  <Typography variant="h4">{selectedCulture.name}</Typography>
                )}
              </StepLabel>
              <StepContent>
                <CultureStep onNext={handleNext} onBack={handleClose} />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>
                Berufungen
                {selectedCalling && (
                  <Typography variant="h4">{selectedCalling.name}</Typography>
                )}
              </StepLabel>
              <StepContent>
                <CallingStep onNext={handleNext} onBack={handleBack} />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Erfahrung</StepLabel>
              <StepContent>
                <PreviousExperienceStep
                  onNext={handleNext}
                  onBack={handleBack}
                />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>
                Ausrüstung
                {equipmentNames.length > 0 && (
                  <Typography
                    variant="h4"
                    component="span"
                    sx={{ display: "block", overflowWrap: "anywhere" }}
                  >
                    {equipmentNames.join(", ")}
                  </Typography>
                )}
              </StepLabel>
              <StepContent>
                <EquipmentStep onNext={handleNext} onBack={handleBack} />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>
                Belohnung und Vorteil
                {character.sheet.rewards.length > 0 && (
                  <Typography
                    variant="h4"
                    component="span"
                    sx={{ display: "block", overflowWrap: "anywhere" }}
                  >
                    {character.sheet.rewards.join(", ")}
                  </Typography>
                )}
              </StepLabel>
              <StepContent>
                <RewardBenefitStep onNext={handleNext} onBack={handleBack} />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>
                Gönner
                {patronSelection && (
                  <Typography
                    variant="h4"
                    component="span"
                    sx={{ display: "block", overflowWrap: "anywhere" }}
                  >
                    {character.sheet.patreon}
                  </Typography>
                )}
              </StepLabel>
              <StepContent>
                <PatreonStep onNext={handleNext} onBack={handleBack} />
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Persönlichkeit</StepLabel>
              <StepContent>
                <PersonalityStep onNext={handleSave} onBack={handleBack} />
              </StepContent>
            </Step>
          </Stepper>
        </Stack>
      </Container>
    </CreationScrollContext.Provider>
  );
}
