import { virtueName } from "../assets/Virtues";
import { DraftStatus } from "./drafts/CreationDraftProvider";
import { useDraftState } from "./drafts/context";
import { confirmDiscardChanges } from "../hook/useUnsavedChanges";
import { CreationScrollContext } from "./context/CreationScrollContext";
import { ExtensionPageHeader } from "../component/ExtensionPageHeader";
import {
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Container from "@mui/material/Container";
import { useEffect, useSyncExternalStore } from "react";
import OBR from "@owlbear-rodeo/sdk";
import CultureStep from "./components/CultureStep.tsx";
import { CallingStep } from "./components/CallingStep.tsx";
import useCreate from "./hook/useCreate.ts";
import { PreviousExperienceStep } from "./components/PreviousExperienceStep.tsx";
import { EquipmentStep } from "./components/EquipmentStep.tsx";
import { PatreonStep } from "./components/PatreonStep.tsx";
import { PersonalityStep } from "./components/PersonalityStep.tsx";
import { RewardBenefitStep } from "./components/RewardBenefitStep.tsx";

function subscribeViewport(onChange: () => void) {
  window.visualViewport?.addEventListener("resize", onChange);
  window.addEventListener("resize", onChange);
  return () => {
    window.visualViewport?.removeEventListener("resize", onChange);
    window.removeEventListener("resize", onChange);
  };
}
const viewportHeight = () =>
  window.visualViewport?.height ?? window.innerHeight;

export default function CharacterCreation({
  onClose,
}: {
  onClose?: () => void;
}) {
  const [activeStep, setActiveStep] = useDraftState("activeStep", 0);
  const mobile = useMediaQuery(useTheme().breakpoints.down("sm"));
  const height = useSyncExternalStore(subscribeViewport, viewportHeight);
  useEffect(() => {
    if (!mobile) return;
    const page = document.documentElement;
    const body = document.body;
    const pageOverflow = page.style.overflow;
    const bodyOverflow = body.style.overflow;
    page.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      page.style.overflow = pageOverflow;
      body.style.overflow = bodyOverflow;
    };
  }, [mobile]);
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
    if (!confirmDiscardChanges()) return;
    if (onClose) {
      onClose();
      return;
    }
    return OBR.popover.close("character-create");
  };

  const handleSave = () => {
    saveCharacter();
  };

  const steps = [
    <CultureStep key="culture" onNext={handleNext} onBack={handleClose} />,
    <CallingStep key="calling" onNext={handleNext} onBack={handleBack} />,
    <PreviousExperienceStep
      key="experience"
      onNext={handleNext}
      onBack={handleBack}
    />,
    <EquipmentStep key="equipment" onNext={handleNext} onBack={handleBack} />,
    <RewardBenefitStep key="reward" onNext={handleNext} onBack={handleBack} />,
    <PatreonStep key="patron" onNext={handleNext} onBack={handleBack} />,
    <PersonalityStep
      key="personality"
      onNext={handleSave}
      onBack={handleBack}
    />,
  ];

  return (
    <CreationScrollContext.Provider
      value={{ enabled: true, mobile, onClose: handleClose }}
    >
      <Container
        maxWidth="md"
        sx={
          mobile
            ? {
                position: "fixed",
                inset: 0,
                width: "100%",
                height,
                maxWidth: "none",
                bgcolor: "background.paper",
                zIndex: "appBar",
                overflow: "hidden",
                p: 2,
                pt: "max(16px, env(safe-area-inset-top))",
                pb: "max(16px, env(safe-area-inset-bottom))",
              }
            : undefined
        }
      >
        <Stack
          spacing={mobile ? 0 : 2}
          sx={{ paddingY: mobile ? 0 : 2, height: mobile ? "100%" : undefined }}
        >
          {!mobile && (
            <ExtensionPageHeader
              title="Neuen Charakter erstellen"
              closeLabel="Charaktererstellung schließen"
              onClose={handleClose}
            />
          )}

          <DraftStatus />
          <Stepper
            activeStep={activeStep}
            orientation="vertical"
            sx={
              mobile
                ? {
                    flex: 1,
                    minHeight: 0,
                    "& > .MuiStep-root": { display: "none" },
                    [`& > .MuiStep-root:nth-of-type(${activeStep + 1})`]: {
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                    },
                    "& .MuiStepLabel-root, & .MuiStepConnector-root": {
                      display: "none",
                    },
                    "& .MuiStepContent-root": {
                      m: 0,
                      p: 0,
                      border: 0,
                      minHeight: 0,
                      flex: 1,
                    },
                    "& .MuiStepContent-transition": {
                      height: "100% !important",
                    },
                    "& .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner": {
                      height: "100%",
                    },
                  }
                : undefined
            }
          >
            <Step>
              <StepLabel>
                Kultur{" "}
                {selectedCulture && (
                  <Typography variant="h4">{selectedCulture.name}</Typography>
                )}
              </StepLabel>
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[0]}
              </StepContent>
            </Step>
            <Step>
              <StepLabel>
                Berufungen
                {selectedCalling && (
                  <Typography variant="h4">{selectedCalling.name}</Typography>
                )}
              </StepLabel>
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[1]}
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Erfahrung</StepLabel>
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[2]}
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
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[3]}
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
                {character.sheet.initialVirtue && (
                  <Typography
                    variant="h4"
                    component="span"
                    sx={{ display: "block", overflowWrap: "anywhere" }}
                  >
                    {virtueName(character.sheet.initialVirtue)}
                  </Typography>
                )}
              </StepLabel>
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[4]}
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
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[5]}
              </StepContent>
            </Step>
            <Step>
              <StepLabel>Persönlichkeit</StepLabel>
              <StepContent transitionDuration={mobile ? 0 : "auto"}>
                {steps[6]}
              </StepContent>
            </Step>
          </Stepper>
        </Stack>
      </Container>
    </CreationScrollContext.Provider>
  );
}
