import type { Culture } from "../../assets/Cultuers";
import { CombatCapabilities } from "../../assets/CombatCapabilities";
import {
  HeartSkillsList,
  StrengthSkillsList,
  WitsSkillsList,
} from "../../assets/Skills";

const text = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;
const rank = (value: unknown) =>
  Number.isSafeInteger(value) && Number(value) >= 0;

/** Prüft die Datenstruktur für die Erstellung, nicht die Richtigkeit am GRW. */
export function cultureProblems(culture: Culture): string[] {
  const problems: string[] = [];
  if (
    !Array.isArray(culture.culturalBlessing) ||
    !culture.culturalBlessing.length ||
    culture.culturalBlessing.some(
      (blessing) => !blessing || !text(blessing.name) || !text(blessing.bonus),
    )
  )
    problems.push("Kulturelle Gabe");
  if (
    !Array.isArray(culture.attributeTables) ||
    culture.attributeTables.length !== 6 ||
    culture.attributeTables.some(
      (row) => !row || ![row.strength, row.heart, row.wits].every(rank),
    )
  )
    problems.push("Sechs vollständige Attributreihen");
  if (
    !culture.derivedStats ||
    ![
      culture.derivedStats.endurance,
      culture.derivedStats.hope,
      culture.derivedStats.parry,
    ].every(rank)
  )
    problems.push("Abgeleitete Werte");
  if (culture.attributeBonus !== undefined && !rank(culture.attributeBonus))
    problems.push("Attributbonus");
  for (const [key, names, label] of [
    ["strength", StrengthSkillsList, "Kraft"],
    ["heart", HeartSkillsList, "Mut"],
    ["wits", WitsSkillsList, "Verstand"],
  ] as const) {
    const skills = culture.skills?.[key];
    if (
      !Array.isArray(skills) ||
      skills.length !== names.length ||
      !names.every(
        (name) => skills.filter((skill) => skill?.name === name).length === 1,
      ) ||
      skills.some(
        (skill) =>
          !skill || !rank(skill.value) || typeof skill.favorite !== "boolean",
      )
    )
      problems.push(`Fertigkeiten (${label})`);
  }
  if (
    culture.favoriteSkillOptions !== undefined &&
    (!Array.isArray(culture.favoriteSkillOptions) ||
      culture.favoriteSkillOptions.length === 0 ||
      new Set(culture.favoriteSkillOptions).size !==
        culture.favoriteSkillOptions.length ||
      culture.favoriteSkillOptions.some(
        (name) =>
          ![
            ...StrengthSkillsList,
            ...HeartSkillsList,
            ...WitsSkillsList,
          ].includes(name),
      ))
  )
    problems.push("Bevorzugte Fertigkeitsauswahl");
  const combat = culture.combatProficiencies;
  if (
    !Array.isArray(combat) ||
    !combat.length ||
    combat.some(
      (option) =>
        !option ||
        !text(option.name) ||
        !rank(option.value) ||
        (option.allowedTypes !== undefined &&
          (!Array.isArray(option.allowedTypes) ||
            !option.allowedTypes.length ||
            option.allowedTypes.some(
              (name) => !Object.values(CombatCapabilities).includes(name),
            ))),
    )
  )
    problems.push("Kampffähigkeiten");
  const features = culture.distinctiveFeatures;
  if (
    !features ||
    !rank(features.limit) ||
    features.limit === 0 ||
    !Array.isArray(features.features) ||
    features.features.length < features.limit ||
    features.features.some((feature) => !feature || !text(feature.name)) ||
    new Set(features.features.map((feature) => feature.name)).size !==
      features.features.length
  )
    problems.push("Einzigartige Merkmale");
  return problems;
}
