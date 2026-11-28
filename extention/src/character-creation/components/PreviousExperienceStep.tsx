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
import {
  CardCompletionMarker,
  type CardRequirement,
} from "./CardCompletionMarker.tsx";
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
  const { character, setSkillValue, setCombatCapabilities } = useCreate();
  const [combatCapabilityTooltip, setCombatCapabilityTooltip] = useState<
    string | undefined
  >();

  const allSkills = [
    ...character.sheet.skills.strength,
    ...character.sheet.skills.heart,
    ...character.sheet.skills.wits,
  ];

  // Start-/Basiswerte (z. B. aus der Kultur) einmalig festhalten – diese Punkte
  // dürfen nicht ausgegeben/zurückgenommen werden.
  const [baseValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(allSkills.map(({ name, value }) => [name, value])),
  );
  const [baseCombatCapabilities] = useState<Record<string, number>>(() =>
    Object.fromEntries(
      character.sheet.combatCapabilities.map(({ name, value }) => [
        name,
        value,
      ]),
    ),
  );

  // Arbeitswerte dieses Schritts. Sie werden erst beim Klick auf "Weiter"
  // in den Charakter übernommen.
  const [draftValues, setDraftValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(allSkills.map(({ name, value }) => [name, value])),
  );
  const [draftCombatCapabilities, setDraftCombatCapabilities] = useState<
    Record<string, number>
  >(() =>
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

  const requirements: CardRequirement[] = [
    {
      label: `Verteilte Punkte (${points}/${TOTAL_POINTS})`,
      met: points === 0,
    },
  ];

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
    <Stack spacing={2}>
      <Typography variant="h3">Bisherige Erfahrung</Typography>
      <Card
        sx={{
          position: "relative",
        }}
      >
        <CardCompletionMarker requirements={requirements} />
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
        <CardContent>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: "center", flexWrap: "wrap" }}
            useFlexGap
            divider={<Divider orientation="vertical" flexItem />}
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
          </Stack>
          <Box sx={{ width: 0.32, marginTop: 2 }}>
            {character.sheet.combatCapabilities.map((combatCapability) => {
              const handleMouseEnter = (hoverValue: number) => {
                if (hoverValue <= combatCapability.value) {
                  setCombatCapabilityTooltip(undefined);
                  return;
                }

                const cost = combatCapabilityCost(
                  combatCapability.value,
                  hoverValue,
                );
                setCombatCapabilityTooltip(
                  `Kosten für die Steigerung von ${combatCapability.value} auf ${hoverValue}: ${cost} Punkte`,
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
                        baseValue={combatCapability.value}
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

      <StepActions
        onNext={handleNext}
        onBack={onBack}
        nextDisabled={points > 0}
      />
    </Stack>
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
