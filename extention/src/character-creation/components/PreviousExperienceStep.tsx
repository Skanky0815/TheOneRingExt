import {
  experienceCost,
  experienceSpent,
  STARTING_EXPERIENCE,
  SKILL_RANK_LIMIT,
  COMBAT_RANK_LIMIT,
} from "../helper/experienceCosts";
import { useContext } from "react";
import { DraftContext, useDraftState } from "../drafts/context";
import { CreationStepLayout } from "./CreationStepLayout";
import {
  confirmDiscardChanges,
  useUnsavedChanges,
} from "../../hook/useUnsavedChanges";
import {
  Alert,
  Button,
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

const TOTAL_POINTS = STARTING_EXPERIENCE;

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

  const totalSpent = experienceSpent(experienceBase, {
    skills: draftValues,
    combatCapabilities: draftCombatCapabilities,
  });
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

    if (!Number.isSafeInteger(target) || target > SKILL_RANK_LIMIT) return;
    const nextSpent = experienceSpent(experienceBase, {
      skills: { ...draftValues, [name]: target },
      combatCapabilities: draftCombatCapabilities,
    });
    if (nextSpent > TOTAL_POINTS && target >= current) {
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

    if (!Number.isSafeInteger(target) || target > COMBAT_RANK_LIMIT) return;
    const nextSpent = experienceSpent(experienceBase, {
      skills: draftValues,
      combatCapabilities: { ...draftCombatCapabilities, [name]: target },
    });
    if (nextSpent > TOTAL_POINTS && target >= current) {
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
      {totalSpent > TOTAL_POINTS && (
        <Alert severity="warning">
          <Typography>
            Diese Verteilung überschreitet das Budget oder die erlaubten
            Erstellungsränge. Bitte Steigerungen zurücknehmen oder die
            Verteilung zurücksetzen. Deine Kulturwahl bleibt erhalten.
          </Typography>
          <Button
            color="inherit"
            sx={{ mt: 1, maxWidth: "100%" }}
            onClick={() => {
              setDraftValues(
                Object.fromEntries(
                  allSkills.map(({ name }) => [name, baseValues[name] ?? 0]),
                ),
              );
              setDraftCombatCapabilities(
                Object.fromEntries(
                  character.sheet.combatCapabilities.map(({ name }) => [
                    name,
                    baseCombatCapabilities[name] ?? 0,
                  ]),
                ),
              );
            }}
          >
            Erfahrungsverteilung zurücksetzen
          </Button>
        </Alert>
      )}
      <Card>
        <CardHeader
          title={
            <Typography variant="h2">
              {Number.isFinite(points)
                ? `${points} / ${TOTAL_POINTS} Punkte übrig`
                : "Ungültige Erfahrungsverteilung"}
            </Typography>
          }
        />
        <CardContent>
          <Typography>
            Du erhältst {TOTAL_POINTS} Punkte, mit denen du deine Fertigkeiten
            und Kampffähigkeiten steigern kannst. Bereits vorhandene Werte (z.
            B. aus deiner Kultur) sind ausgegraut und bleiben erhalten.
            Fertigkeiten können bis Rang 4, Kampffähigkeiten bis Rang 3
            gesteigert werden.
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

                const cost = experienceCost(current, hoverValue, "combat");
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
                        max={COMBAT_RANK_LIMIT}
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

    const cost = experienceCost(value, hoverValue, "skill");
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
            max={SKILL_RANK_LIMIT}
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
