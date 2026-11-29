import { isInitialVirtue } from "../../assets/Virtues";
import { experienceSpent, STARTING_EXPERIENCE } from "./experienceCosts";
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
    callingSpecialization?: string;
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
    (calling.distinctiveFeatureOptions &&
      !calling.distinctiveFeatureOptions.includes(
        selection.callingSpecialization ?? "",
      )) ||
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
      ...(character.sheet.armor ? [character.sheet.armor] : []),
      ...(character.sheet.shield ? [character.sheet.shield] : []),
    ].some((gear) => cultureEquipmentProblem(culture, gear))
  )
    problems.push(
      "Die Ausrüstung ist für diese Kultur oder ihren Lebensstandard nicht erlaubt. Bitte unzulässige Gegenstände abwählen.",
    );
  if (
    experienceSpent(base, {
      skills: Object.fromEntries(
        Object.values(character.sheet.skills)
          .flat()
          .map(({ name, value }) => [name, value]),
      ),
      combatCapabilities: Object.fromEntries(
        character.sheet.combatCapabilities.map(({ name, value }) => [
          name,
          value,
        ]),
      ),
    }) !== STARTING_EXPERIENCE
  )
    problems.push(
      "Bitte genau 10 Erfahrungspunkte verteilen; Fertigkeiten dürfen höchstens Rang 4 und Kampffähigkeiten höchstens Rang 3 erreichen; kulturelle Startwerte dürfen nicht unterschritten werden.",
    );
  if (!isInitialVirtue(character.sheet.initialVirtue))
    problems.push("Bitte einen gültigen Anfangsvorteil wählen.");
  if (character.sheet.rewards.length !== 1)
    problems.push(
      "Bitte eine gültige Anfangsbelohnung für deine Ausrüstung wählen.",
    );
  if (!selection.hasPatron)
    problems.push("Bitte Gönner und Gemeinschaft der Gruppe festlegen.");
  return problems;
}
