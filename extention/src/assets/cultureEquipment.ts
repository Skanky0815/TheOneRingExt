import { Cultures, type Culture } from "./Cultuers";
import type { Equipment } from "./WarGear";

export function equipmentRestrictions(
  culture: string | Culture | null | undefined,
) {
  return (
    typeof culture === "string"
      ? Cultures.find((entry) => entry.name === culture)
      : culture
  )?.equipmentRestrictions;
}
/** Game-rule check for actions, deliberately separate from lossless storage/import validation. */
export function cultureEquipmentProblem(
  culture: string | Culture | null | undefined,
  gear: Pick<Equipment, "type" | "name">,
): string | null {
  const rules = equipmentRestrictions(culture);
  if (!rules) return null;
  if (
    gear.type === "Weapon" &&
    gear.name !== "Waffenlos" &&
    ((rules.weapons && !rules.weapons.includes(gear.name)) ||
      rules.forbiddenWeapons?.includes(gear.name))
  )
    return `${rules.weapons ? "Halblinge" : "Naugrim"} können ${gear.name} nicht führen. Bitte eine für diese Kultur erlaubte Waffe wählen.`;
  if (gear.type === "Shield" && rules.forbiddenShields.includes(gear.name))
    return `${rules.weapons ? "Halblinge" : "Naugrim"} können kein großes Schild einsetzen.`;
  return null;
}

/** Effective load, without modifying the catalog or persisted reward-adjusted equipment. */
export function culturalEquipmentLoad(
  culture: string | Culture | null | undefined,
  gear: Pick<Equipment, "type" | "load">,
): number {
  const data =
    typeof culture === "string"
      ? Cultures.find((entry) => entry.name === culture)
      : culture;
  return data?.halveArmorLoad && (gear.type === "Armor" || gear.type === "Helm")
    ? Math.ceil(gear.load / 2)
    : gear.load;
}
