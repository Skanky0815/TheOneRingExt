import { useContext } from "react";
import { DraftContext, useDraftState } from "../drafts/context";
import { CreationStepLayout } from "./CreationStepLayout";
import {
  confirmDiscardChanges,
  useUnsavedChanges,
} from "../../hook/useUnsavedChanges";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Divider,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { StepActions } from "./StepActions.tsx";
import { useState } from "react";
import useCreate from "../hook/useCreate.ts";
import Rating, { EmptyBox, FilledBox } from "../../component/Rating.tsx";
import type { Skill } from "../../assets/Cultuers.ts";
import type { CombatCapability } from "../../character-sheet/context/CharacterSheetContext.tsx";

interface PreviousExperienceStepProps {
  onNext: () => void;
  onBack: () => void;
}

const TOTAL_POINTS = 10;

export const PreviousExperienceStep = ({
  onNext,
  onBack,
}: PreviousExperienceStepProps) => {
  const { character, experienceBase, setSkillValue, setCombatCapabilities } =
    useCreate();
  const [combatCapabilityTooltip, setCombatCapabilityTooltip] = useState<
    string | undefined
  >();

  const draftSession = useContext(DraftContext);
  const baseKey = JSON.stringify(experienceBase);
  const allSkills = [
    ...character.sheet.skills.strength,
    ...character.sheet.skills.heart,
    ...character.sheet.skills.wits,
  ];

  // Gegen die ursprüngliche Kulturwahl rechnen, auch nach erneuter Navigation.
  const baseValues = experienceBase.skills;
  const baseCombatCapabilities = experienceBase.combatCapabilities;

  // Arbeitswerte dieses Schritts. Sie werden erst beim Klick auf "Weiter"
  // in den Charakter übernommen.
  const [draftValues, setDraftValues] = useDraftState<Record<string, number>>(
    `experienceSkills:${baseKey}`,
    () => Object.fromEntries(allSkills.map(({ name, value }) => [name, value])),
  );
  const [draftCombatCapabilities, setDraftCombatCapabilities] = useDraftState<
    Record<string, number>
  >(`experienceCombat:${baseKey}`, () =>
    Object.fromEntries(
      character.sheet.combatCapabilities.map(({ name, value }) => [
        name,
        value,
      ]),
    ),
  );

  const spent = allSkills.reduce(
    (sum, { name }) =>
      sum + skillCost(baseValues[name] ?? 0, draftValues[name] ?? 0),
    0,
  );

  const spentCombatCapabilities = character.sheet.combatCapabilities.reduce(
    (sum, { name }) =>
      sum +
      combatCapabilityCost(
        baseCombatCapabilities[name] ?? 0,
        draftCombatCapabilities[name] ?? 0,
      ),
    0,
  );
  const totalSpent = spent + spentCombatCapabilities;
  const points = TOTAL_POINTS - totalSpent;
  const draftChanged =
    allSkills.some((skill) => draftValues[skill.name] !== skill.value) ||
    character.sheet.combatCapabilities.some(
      (skill) => draftCombatCapabilities[skill.name] !== skill.value,
    );
  useUnsavedChanges(!draftSession && draftChanged);

  const handleSkillChange = ({ name }: Skill, value: number) => {
    const base = baseValues[name] ?? 0;
    const current = draftValues[name] ?? 0;
    const target = Math.max(value, base); // Start-Werte bleiben erhalten

    if (target === current) {
      return;
    }

    const nextSpent = totalSpent + skillCost(current, target);
    if (nextSpent > TOTAL_POINTS) {
      return; // nicht genug Punkte übrig
    }

    setDraftValues((prev) => ({ ...prev, [name]: target }));
  };

  const handleCombatCapabilityChange = (
    { name }: CombatCapability,
    value: number,
  ) => {
    const base = baseCombatCapabilities[name] ?? 0;
    const current = draftCombatCapabilities[name] ?? 0;
    const target = Math.max(value, base); // Start-Werte bleiben erhalten

    if (target === current) {
      return;
    }

    const nextSpent = totalSpent + combatCapabilityCost(current, target);
    if (nextSpent > TOTAL_POINTS) {
      return; // nicht genug Punkte übrig
    }

    setDraftCombatCapabilities((prev) => ({
      ...prev,
      [name]: target,
    }));
  };

  const handleNext = () => {
    if (points !== 0) return;
    // Erst jetzt die ausgewählten Werte im Charakter speichern.
    allSkills.forEach((skill) => {
      if (draftValues[skill.name] !== skill.value) {
        setSkillValue(skill, draftValues[skill.name]);
      }
    });

    character.sheet.combatCapabilities.forEach((combatCapability) => {
      setCombatCapabilities(
        combatCapability,
        draftCombatCapabilities[combatCapability.name],
      );
    });
    onNext();
  };

  return (
    <CreationStepLayout
      title="Bisherige Erfahrung"
      actions={
        <StepActions
          onNext={handleNext}
          onBack={() => {
            if (!draftChanged || confirmDiscardChanges()) onBack();
          }}
          nextDisabled={points !== 0}
        />
      }
    >
      <Card>
        <CardHeader
          title={
            <Typography variant="h2">
              {points} / {TOTAL_POINTS} Punkte übrig
            </Typography>
          }
        />
        <CardContent>
          <Typography>
            Du erhältst {TOTAL_POINTS} Punkte, mit denen du deine Fertigkeiten
            und Kampffähigkeiten steigern kannst. Bereits vorhandene Werte (z.
            B. aus deiner Kultur) sind ausgegraut und bleiben erhalten.
          </Typography>
        </CardContent>
        <Divider />
        <CardContent sx={{ containerType: "inline-size" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr)",
              gap: 2,
              "@container (min-width: 720px)": {
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              },
            }}
          >
            <Box sx={{ flex: 1 }}>
              {character.sheet.skills.strength.map((skill) => (
                <SkillRow
                  key={skill.name}
                  skill={skill}
                  value={draftValues[skill.name] ?? 0}
                  baseValue={baseValues[skill.name] ?? 0}
                  onChange={(value) => handleSkillChange(skill, value)}
                />
              ))}
            </Box>
            <Box sx={{ flex: 1 }}>
              {character.sheet.skills.heart.map((skill) => (
                <SkillRow
                  key={skill.name}
                  skill={skill}
                  value={draftValues[skill.name] ?? 0}
                  baseValue={baseValues[skill.name] ?? 0}
                  onChange={(value) => handleSkillChange(skill, value)}
                />
              ))}
            </Box>
            <Box sx={{ flex: 1 }}>
              {character.sheet.skills.wits.map((skill) => (
                <SkillRow
                  key={skill.name}
                  skill={skill}
                  value={draftValues[skill.name] ?? 0}
                  baseValue={baseValues[skill.name] ?? 0}
                  onChange={(value) => handleSkillChange(skill, value)}
                />
              ))}
            </Box>
          </Box>
          <Box
            sx={{
              width: "100%",
              marginTop: 2,
              "@container (min-width: 720px)": {
                width: "calc((100% - 32px) / 3)",
              },
            }}
          >
            {character.sheet.combatCapabilities.map((combatCapability) => {
              const handleMouseEnter = (hoverValue: number) => {
                const current =
                  draftCombatCapabilities[combatCapability.name] ?? 0;
                if (hoverValue <= current) {
                  setCombatCapabilityTooltip(undefined);
                  return;
                }

                const cost = combatCapabilityCost(current, hoverValue);
                setCombatCapabilityTooltip(
                  `Kosten für die Steigerung von ${current} auf ${hoverValue}: ${cost} Punkte`,
                );
              };

              return (
                <Stack
                  key={combatCapability.name}
                  direction="row"
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    height: "30px",
                  }}
                >
                  <Typography
                    sx={{
                      textAlign: "left",
                      flex: 1,
                      paddingRight: 1,
                    }}
                  >
                    {combatCapability.name}
                  </Typography>
                  <Tooltip title={combatCapabilityTooltip}>
                    <span>
                      <Rating
                        value={
                          draftCombatCapabilities[combatCapability.name] ?? 0
                        }
                        baseValue={
                          baseCombatCapabilities[combatCapability.name] ?? 0
                        }
                        onChange={(value) =>
                          handleCombatCapabilityChange(combatCapability, value)
                        }
                        onChangeActive={handleMouseEnter}
                      />
                    </span>
                  </Tooltip>
                </Stack>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </CreationStepLayout>
  );
};

interface SkillRowProps {
  skill: Skill;
  value: number;
  baseValue: number;
  onChange: (value: number) => void;
}

const SkillRow = ({ skill, value, baseValue, onChange }: SkillRowProps) => {
  const [tooltip, setTooltip] = useState<string | undefined>(undefined);

  const handleMouseEnter = (hoverValue: number) => {
    if (hoverValue <= value) {
      setTooltip(undefined);
      return;
    }

    const cost = skillCost(value, hoverValue);
    setTooltip(
      `Kosten für die Steigerung von ${value} auf ${hoverValue}: ${cost} Punkte`,
    );
  };

  return (
    <Stack
      key={skill.name}
      direction="row"
      sx={{ alignItems: "center", justifyContent: "space-between" }}
    >
      <Checkbox
        checked={skill.favorite}
        disabled
        icon={<EmptyBox />}
        checkedIcon={<FilledBox />}
      />
      <Typography sx={{ textAlign: "left", flex: 1, paddingRight: 1 }}>
        {skill.name}
      </Typography>
      <Tooltip title={tooltip}>
        <span>
          <Rating
            value={value}
            baseValue={baseValue}
            onChange={onChange}
            onChangeActive={handleMouseEnter}
          />
        </span>
      </Tooltip>
    </Stack>
  );
};

// Summe 1 + 2 + ... + n (Dreieckszahl) – die kumulierten Kosten,
// um eine Fertigkeit von 0 auf n zu steigern.
function triangular(n: number) {
  return (n * (n + 1)) / 2;
}

// Kosten (positiv) bzw. Erstattung (negativ), um eine Fertigkeit von
// `from` auf `to` zu ändern.
// 0->1 = 1, 1->2 = 2, 2->3 = 3, 3->4 = 4 ...
function skillCost(from: number, to: number) {
  return triangular(to) - triangular(from);
}

// Kampffähigkeiten kosten das Doppelte.
// 0->1 = 2, 1->2 = 4, 2->3 = 6 ...
function combatCapabilityCost(from: number, to: number) {
  return 2 * (triangular(to) - triangular(from));
}
