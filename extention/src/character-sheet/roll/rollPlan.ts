import { equipmentLoad, isWeary, isMiserable } from "../helper/currentStats";
import type { Character, Skill } from "../context/CharacterSheetContext";

export type RollMode = "normal" | "favoured" | "illFavoured";
export type RollSelection = {
  mode: RollMode | "both";
  item: boolean;
  hope: boolean;
  inspired: boolean;
  support: boolean;
  adjustment: number;
};
export type SkillRollPlan = {
  characterId: string;
  skill: Skill;
  targetNumber: number;
  mode: RollMode;
  featDice: { count: 1 | 2; keep: "single" | "best" | "worst" };
  successDice: number;
  hopeCost: 0 | 1;
  supportHopeCost: 0 | 1;
  conditions: { weary: boolean; miserable: boolean };
  sources: { id: string; label: string; dice: number }[];
  selection: RollSelection;
};
/** Verfügbare Angaben aus dem Bogen; die Eignung für die Probe wählt der Spieler. */
export function inspirationSources(character: Character) {
  return [
    ...character.sheet.features
      .filter((name) => name.trim())
      .map((name) => ({ id: `feature:${name}`, label: `Merkmal: ${name}` })),
    ...(character.sheet.culture.trim()
      ? [
          {
            id: `culture:${character.sheet.culture}`,
            label: `Volk: ${character.sheet.culture}`,
          },
        ]
      : []),
  ];
}
export function defaultRollSelection(
  skill: Skill,
  character: Character,
): RollSelection {
  return {
    mode: skill.favorite ? "favoured" : "normal",
    item: character.sheet.items.some((item) => item.skill === skill.name),
    hope: false,
    inspired: false,
    support: false,
    adjustment: 0,
  };
}
export function buildSkillRollPlan(
  character: Character,
  skill: Skill,
  targetNumber: number,
  selection: RollSelection,
): SkillRollPlan {
  if (!["normal", "favoured", "illFavoured", "both"].includes(selection.mode))
    throw new Error("Ungültiger Würfelmodus.");
  if (
    !Number.isSafeInteger(skill.value) ||
    skill.value < 0 ||
    !Number.isSafeInteger(targetNumber) ||
    targetNumber < 0
  )
    throw new Error("Ungültige Probenwerte.");
  if (!Number.isSafeInteger(selection.adjustment))
    throw new Error("Zusatz- und Abzugswürfel müssen ganze Zahlen sein.");
  if (
    selection.item &&
    !character.sheet.items.some((item) => item.skill === skill.name)
  )
    throw new Error(
      "Kein passender Gegenstand für diese Fertigkeit vorhanden.",
    );
  if (selection.inspired && !selection.hope)
    throw new Error(
      "Inspiration verstärkt den Hoffnungseinsatz und wirkt nicht allein.",
    );
  if (selection.hope && character.sheet.currentStats.hope < 1)
    throw new Error("Für diesen Wurf fehlt ein Punkt Hoffnung.");
  const sources = [
    { id: "skill", label: `Fertigkeit ${skill.name}`, dice: skill.value },
    { id: "item", label: "Passender Gegenstand", dice: selection.item ? 1 : 0 },
    {
      id: "hope",
      label: selection.inspired ? "Hoffnung mit Inspiration" : "Hoffnung",
      dice: selection.hope ? (selection.inspired ? 2 : 1) : 0,
    },
    {
      id: "support",
      label: "Zugesagte Unterstützung",
      dice: selection.support ? 1 : 0,
    },
    {
      id: "situation",
      label: "Situation",
      dice: selection.adjustment,
    },
  ];
  const total = sources.reduce((sum, source) => sum + source.dice, 0);
  if (!Number.isSafeInteger(total))
    throw new Error("Die Würfelanzahl ist zu groß.");
  const mode: RollMode = selection.mode === "both" ? "normal" : selection.mode;
  return {
    characterId: character.id,
    skill: { ...skill },
    targetNumber,
    mode,
    featDice:
      mode === "normal"
        ? { count: 1, keep: "single" }
        : { count: 2, keep: mode === "favoured" ? "best" : "worst" },
    successDice: Math.max(0, total),
    hopeCost: selection.hope ? 1 : 0,
    supportHopeCost: selection.support ? 1 : 0,
    conditions: {
      weary: isWeary(
        character.sheet.currentStats.endurance,
        equipmentLoad(character.sheet),
        character.sheet.currentStats.fatigue,
      ),
      miserable: isMiserable(
        character.sheet.currentStats.hope - (selection.hope ? 1 : 0),
        character.sheet.currentStats.shadow,
      ),
    },
    sources,
    selection: { ...selection },
  };
}
/** Adapter der bestehenden numerischen DicePlus-Auswertung; Sonderseiten folgen in #4. */
export function dicePlusNotation(plan: SkillRollPlan): string {
  const feat =
    plan.mode === "normal"
      ? "1d12"
      : plan.mode === "favoured"
        ? "2d12kh1"
        : "2d12kl1";
  return feat + (plan.successDice > 0 ? `+${plan.successDice}d6` : "");
}
