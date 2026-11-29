import { cultureEquipmentProblem } from "../../assets/cultureEquipment";
import type { Culture } from "../../assets/Cultuers";
import type { Calling } from "../../assets/Callings";
import type { Character } from "../../character-sheet/context/CharacterSheetContext";
import type { CultureChoices } from "./creationSources";
import { cultureProblems } from "./validateCulture";

export function creationProblems(
  character: Character,
  selection: {
    culture: Culture | null;
    cultureChoices: CultureChoices | null;
    calling: Calling | null;
    callingFavorites: string[];
    hasPatron: boolean;
    base: {
      skills: Record<string, number>;
      combatCapabilities: Record<string, number>;
    };
  },
): string[] {
  const problems: string[] = [];
  const { culture, cultureChoices, calling, callingFavorites, base } =
    selection;
  if (!character.name.trim()) problems.push("Bitte einen Namen eingeben.");
  if (
    !culture ||
    cultureProblems(culture).length > 0 ||
    !cultureChoices ||
    !culture.attributeTables[cultureChoices.attributeRow] ||
    (culture.attributeBonus && !cultureChoices.bonusAttribute) ||
    (culture.favoriteSkillOptions &&
      !culture.favoriteSkillOptions.some(
        (name) => name === cultureChoices.favoriteSkill,
      )) ||
    cultureChoices.features.length !== culture.distinctiveFeatures.limit ||
    cultureChoices.combatCapabilities.length !==
      culture.combatProficiencies.length ||
    new Set(
      cultureChoices.combatCapabilities.map((capability) => capability.name),
    ).size !== culture.combatProficiencies.length ||
    !culture.combatProficiencies.every((option) =>
      cultureChoices.combatCapabilities.some(
        (capability) =>
          capability.value === option.value &&
          (!option.allowedTypes ||
            option.allowedTypes.includes(capability.name)),
      ),
    ) ||
    new Set(cultureChoices.features).size !==
      culture.distinctiveFeatures.limit ||
    cultureChoices.features.some(
      (name) =>
        !culture.distinctiveFeatures.features.some(
          (feature) => feature.name === name,
        ),
    )
  )
    problems.push("Bitte die Kulturwahl vervollständigen.");
  if (
    !calling ||
    callingFavorites.length !== calling.favoriteSkills.limit ||
    new Set(callingFavorites).size !== calling.favoriteSkills.limit ||
    callingFavorites.some(
      (name) => !calling.favoriteSkills.skills.includes(name),
    )
  )
    problems.push("Bitte die Berufungswahl vervollständigen.");
  if (
    culture &&
    [
      ...character.sheet.weapons,
      ...(character.sheet.shield ? [character.sheet.shield] : []),
    ].some((gear) => cultureEquipmentProblem(culture, gear))
  )
    problems.push(
      "Die Ausrüstung ist für diese Kultur nicht erlaubt. Bitte unzulässige Waffen oder Schilde abwählen.",
    );
  const triangle = (value: number) => (value * (value + 1)) / 2;
  const entries = [
    ...Object.values(character.sheet.skills)
      .flat()
      .map((skill) => ({
        ...skill,
        base: base.skills[skill.name] ?? 0,
        factor: 1,
      })),
    ...character.sheet.combatCapabilities.map((skill) => ({
      ...skill,
      base: base.combatCapabilities[skill.name] ?? 0,
      factor: 2,
    })),
  ];
  if (
    entries.some(
      (entry) => !Number.isSafeInteger(entry.value) || entry.value < entry.base,
    ) ||
    entries.reduce(
      (sum, entry) =>
        sum + entry.factor * (triangle(entry.value) - triangle(entry.base)),
      0,
    ) !== 10
  )
    problems.push(
      "Bitte genau 10 Erfahrungspunkte verteilen; kulturelle Startwerte dürfen nicht unterschritten werden.",
    );
  if (character.sheet.rewards.length !== 1)
    problems.push(
      "Bitte eine gültige Anfangsbelohnung für deine Ausrüstung wählen.",
    );
  if (!selection.hasPatron)
    problems.push("Bitte Gönner und Gemeinschaft der Gruppe festlegen.");
  return problems;
}
