import { StrengthSkillsList, HeartSkillsList, WitsSkillsList } from "./Skills";
export const VIRTUES = [
  {
    id: "confidence",
    name: "Selbstvertrauen",
    effect: "+2 maximale Hoffnung.",
  },
  {
    id: "sure-shot",
    name: "Zielsicherheit",
    aliases: ["Zielsicher"],
    effect:
      "Bei einem Schweren Treffer zählt Kraft um 1 höher. Bei einem Durchbohrenden Treffer erhält das Heldenwürfelergebnis +1. Diese Effekte werden bei der Trefferabwicklung angewandt.",
  },
  {
    id: "hardiness",
    name: "Zähigkeit",
    aliases: ["Abhärtung"],
    effect: "+2 maximale Ausdauer.",
  },
  {
    id: "mastery",
    name: "Können",
    effect:
      "Zwei gewählte Fertigkeiten sind bevorzugt. Bereits bevorzugte Fertigkeiten erhalten keinen zusätzlichen Bonus.",
  },
  { id: "nimbleness", name: "Gewandtheit", effect: "+1 Parade." },
  {
    id: "prowess",
    name: "Tüchtigkeit",
    effect:
      "Der Schwellenwert eines gewählten Attributs sinkt um 1; der Attributwert bleibt gleich.",
  },
] as const;
export const GENERAL_VIRTUES_REPEATABLE = true;

export type InitialVirtue =
  | { id: "confidence" | "sure-shot" | "hardiness" | "nimbleness" }
  | { id: "mastery"; skills: string[] }
  | { id: "prowess"; attribute: "strength" | "heart" | "wits" };
const skills = [...StrengthSkillsList, ...HeartSkillsList, ...WitsSkillsList];
export function isInitialVirtue(value: unknown): value is InitialVirtue {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  if (!VIRTUES.some((virtue) => virtue.id === item.id)) return false;
  if (item.id === "mastery")
    return (
      Object.keys(item).every((key) => ["id", "skills"].includes(key)) &&
      Array.isArray(item.skills) &&
      item.skills.length === 2 &&
      new Set(item.skills).size === 2 &&
      item.skills.every((name) => skills.some((skill) => skill === name))
    );
  if (item.id === "prowess")
    return (
      Object.keys(item).every((key) => ["id", "attribute"].includes(key)) &&
      ["strength", "heart", "wits"].includes(String(item.attribute))
    );
  return Object.keys(item).length === 1;
}
export function virtueName(value: InitialVirtue): string {
  return VIRTUES.find((virtue) => virtue.id === value.id)!.name;
}
