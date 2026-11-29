import type { Attribute, Culture } from "../../assets/Cultuers";
import { callingFeatureName, type Calling } from "../../assets/Callings";
import type {
  Sheet,
  CombatCapability,
} from "../../character-sheet/context/CharacterSheetContext";

export type CultureChoices = {
  attributeRow: number;
  favoriteSkill?: string;
  bonusAttribute?: keyof Attribute;
  features: string[];
  combatCapabilities: CombatCapability[];
};

export function sameStartingValues(
  left: {
    skills: Record<string, number>;
    combatCapabilities: Record<string, number>;
  },
  right: {
    skills: Record<string, number>;
    combatCapabilities: Record<string, number>;
  },
) {
  return (["skills", "combatCapabilities"] as const).every(
    (key) =>
      Object.keys(left[key]).length === Object.keys(right[key]).length &&
      Object.entries(left[key]).every(
        ([name, value]) => right[key][name] === value,
      ),
  );
}

/** Herkunft bleibt getrennt: erneute Wahl ersetzt ihre Quelle und stapelt keine Markierungen. */
export function applyCreationSources(
  sheet: Sheet,
  culture: Culture | null,
  culturalFeatures: string[],
  calling: Calling | null,
  callingFavorites: string[],
  culturalFavorite?: string,
  callingSpecialization?: string,
): Sheet {
  const skills = { ...sheet.skills };
  for (const category of ["strength", "heart", "wits"] as const) {
    skills[category] = sheet.skills[category].map((skill) => ({
      ...skill,
      favorite:
        Boolean(
          culture?.skills[category].find((base) => base.name === skill.name)
            ?.favorite,
        ) ||
        Boolean(
          culture?.favoriteSkillOptions?.includes(skill.name) &&
          culturalFavorite === skill.name,
        ) ||
        Boolean(calling && callingFavorites.includes(skill.name)),
    }));
  }
  return {
    ...sheet,
    skills,
    calling: calling?.name ?? "",
    shadowPath: calling?.shadowPath.name ?? "",
    features: [
      ...new Set([
        ...culturalFeatures,
        ...(calling
          ? [callingFeatureName(calling, callingSpecialization)]
          : []),
      ]),
    ],
  };
}
