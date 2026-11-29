import { VirtueSelection } from "./VirtueSelection";
import { isInitialVirtue } from "../../assets/Virtues";
import { useDraftState } from "../drafts/context";
import { CreationStepLayout } from "./CreationStepLayout";
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import { type ReactNode } from "react";
import { ALL_REWARDS } from "../../assets/Rewards.ts";
import useCreate from "../hook/useCreate.ts";
import { type Sheet } from "../../character-sheet/context/CharacterSheetContext.tsx";
import type { Equipment, EquipmentType } from "../../assets/WarGear.ts";

interface RewardBenefitStepProps {
  onNext: () => void;
  onBack: () => void;
}

export const RewardBenefitStep = ({
  onNext,
  onBack,
}: RewardBenefitStepProps) => {
  const {
    character,
    selectedVirtue,
    selectedReward: initReward,
    addReward,
  } = useCreate();
  const [selectedReward, setSelectedReward] = useDraftState<string | undefined>(
    "rewardName",
    initReward?.reward.name,
  );

  return (
    <CreationStepLayout
      title="Belohnung und Vorteil"
      actions={
        <StepActions
          onNext={onNext}
          onBack={onBack}
          nextDisabled={
            character.sheet.rewards.length !== 1 ||
            !isInitialVirtue(selectedVirtue)
          }
        />
      }
    >
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h3">Anfangsbelohnung</Typography>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Wähle eine Belohnung. Jede Verbesserung ist pro Gegenstand nur
            einmal möglich; weitere Belohnungen erhältst du bei neuen
            Tapferkeitsrängen.
          </Typography>

          {ALL_REWARDS.map((reward) => (
            <Accordion
              key={`${reward.name}-rewad-accordion`}
              expanded={selectedReward === reward.name}
              onChange={() => setSelectedReward(reward.name)}
            >
              <AccordionSummary>
                {reward.name} ({reward.equipmentTypes.join(", ")})
              </AccordionSummary>
              <AccordionDetails>
                {reward.description}

                <Alert variant="outlined" severity="info" sx={{ marginTop: 1 }}>
                  {reward.effect}
                </Alert>
              </AccordionDetails>
              <AccordionActions>
                <RewardEquipmentSelection
                  equipmentTypes={reward.equipmentTypes}
                  selectedEquipment={initReward?.equipment}
                  sheet={character.sheet}
                  onSelect={(equipment) => addReward(reward, equipment)}
                />
              </AccordionActions>
            </Accordion>
          ))}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h3">Vorteil</Typography>
          <VirtueSelection />
        </Box>
      </Stack>

      {!character.sheet.rewards.length && (
        <Alert severity="info">
          Wähle eine Anfangsbelohnung und ein dazu passendes Ausrüstungsteil.
        </Alert>
      )}
    </CreationStepLayout>
  );
};

interface RewardSelectionProps {
  equipmentTypes: EquipmentType[];
  sheet: Sheet;
  selectedEquipment: Equipment | undefined;
  onSelect: (equipment: Equipment) => void;
}

const RewardEquipmentSelection = ({
  equipmentTypes,
  sheet,
  selectedEquipment,
  onSelect,
}: RewardSelectionProps) => {
  const options: ReactNode[] = [];

  equipmentTypes.forEach((equipmentType) => {
    if (equipmentType === "Helm" && sheet.helm) {
      options.push(
        <Button
          key={"helm-reward-selection"}
          color="primary"
          variant={
            selectedEquipment?.name === sheet.helm.name
              ? "contained"
              : "outlined"
          }
          onClick={() => onSelect(sheet.helm!)}
        >
          Helm
        </Button>,
      );
    }

    if (equipmentType === "Armor" && sheet.armor) {
      options.push(
        <Button
          key={"armor-reward-selection"}
          color="primary"
          variant={
            selectedEquipment?.name === sheet.armor.name
              ? "contained"
              : "outlined"
          }
          onClick={() => onSelect(sheet.armor!)}
        >
          {sheet.armor.name}
        </Button>,
      );
    }

    if (equipmentType === "Shield" && sheet.shield) {
      options.push(
        <Button
          key={"shield-reward-selection"}
          color="primary"
          variant={
            selectedEquipment?.name === sheet.shield.name
              ? "contained"
              : "outlined"
          }
          onClick={() => onSelect(sheet.shield!)}
        >
          {sheet.shield.name}
        </Button>,
      );
    }

    if (equipmentType === "Weapon") {
      sheet.weapons
        .slice(1)
        .filter(
          (weapon, index, weapons) =>
            weapons.findIndex((candidate) => candidate.name === weapon.name) ===
            index,
        )
        .forEach((weapon) => {
          options.push(
            <Button
              key={`${weapon.name}-reward-selection-button`}
              color="primary"
              variant={
                selectedEquipment?.name === weapon.name
                  ? "contained"
                  : "outlined"
              }
              onClick={() => onSelect(weapon)}
            >
              {weapon.name}
            </Button>,
          );
        });
    }
  });

  return options;
};
