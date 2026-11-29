import { Cultures } from "../../assets/Cultuers";
import { equipmentLoad, isWeary, isMiserable } from "../helper/currentStats";
import type { Character, Skill } from "../context/CharacterSheetContext";

export type RollMode = "normal" | "favoured" | "illFavoured";
export type RollSelection = {
  mode: RollMode | "both";
  magical?: boolean;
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
  magical?: boolean;
  featDice: { count: 0 | 1 | 2; keep: "none" | "single" | "best" | "worst" };
  successDice: number;
  hopeCost: 0 | 1 | 2;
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
/** Gespeicherte Kultur muss die bekannte Gabe tatsächlich besitzen. */
export function magicalSuccessSource(character: Character): string | null {
  return Cultures.find(
    (culture) => culture.name === character.sheet.culture,
  )?.culturalBlessing.some((gift) => gift.name === "Elbengeschick")
    ? "Elbengeschick"
    : null;
}

export function magicalSuccessProblem(character: Character): string | null {
  if (!magicalSuccessSource(character))
    return "Keine anwendbare Gabe für einen magischen Erfolg im Heldenbogen.";
  if (
    isMiserable(
      character.sheet.currentStats.hope,
      character.sheet.currentStats.shadow,
    )
  )
    return "Elbengeschick ist bei Verzweifelt nicht verfügbar.";
  if (character.sheet.currentStats.hope < 1)
    return "Für den magischen Erfolg fehlt ein Punkt Hoffnung.";
  return null;
}

/** GRW S. 20: Schatten ab maximaler Hoffnung benachteiligt alle Würfe. */
export function isShadowIllFavoured(character: Character): boolean {
  return character.sheet.currentStats.shadow >= character.sheet.hope;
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
  if (selection.magical !== undefined && typeof selection.magical !== "boolean")
    throw new Error("Ungültige Auswahl für magischen Erfolg.");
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
  if (selection.magical) {
    const problem = magicalSuccessProblem(character);
    if (problem) throw new Error(problem);
  }
  const hopeCost = selection.magical
    ? selection.hope
      ? 2
      : 1
    : selection.hope
      ? 1
      : 0;
  if (character.sheet.currentStats.hope < hopeCost)
    throw new Error(
      `Für diesen Wurf werden ${hopeCost} Punkte Hoffnung benötigt.`,
    );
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
  const favoured = selection.mode === "favoured" || selection.mode === "both";
  const illFavoured =
    selection.mode === "illFavoured" ||
    selection.mode === "both" ||
    isShadowIllFavoured(character);
  // Quellen werden nicht gezählt: Ein Vorteil und ein Nachteil heben sich auf.
  const mode: RollMode =
    favoured === illFavoured ? "normal" : favoured ? "favoured" : "illFavoured";
  return {
    characterId: character.id,
    skill: { ...skill },
    targetNumber,
    mode,
    ...(selection.magical ? { magical: true } : {}),
    featDice: selection.magical
      ? { count: 0, keep: "none" }
      : mode === "normal"
        ? { count: 1, keep: "single" }
        : { count: 2, keep: mode === "favoured" ? "best" : "worst" },
    successDice: Math.max(0, total),
    hopeCost,
    supportHopeCost: selection.support ? 1 : 0,
    conditions: {
      weary: isWeary(
        character.sheet.currentStats.endurance,
        equipmentLoad(character.sheet),
        character.sheet.currentStats.fatigue,
      ),
      miserable: isMiserable(
        character.sheet.currentStats.hope,
        character.sheet.currentStats.shadow,
      ),
    },
    sources,
    selection: { ...selection },
  };
}
