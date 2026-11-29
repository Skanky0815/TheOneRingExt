import { Cultures, type Culture, type StandardOfLiving } from "./Cultuers";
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
/** Mindestwerte nach bereitgestellter GRW-Tabelle S. 100; keine Speicheränderung. */
export function minimumEquipmentStandard(
  gear: Pick<Equipment, "type" | "name">,
): StandardOfLiving | null {
  if (
    (gear.type === "Armor" && gear.name === "Kettenhemd") ||
    (gear.type === "Shield" && gear.name === "Schild")
  )
    return "Gewöhnlich";
  if (
    (gear.type === "Armor" && gear.name === "Kettenrüstung") ||
    (gear.type === "Shield" &&
      ["Großes Schild", "Großer Schild"].includes(gear.name))
  )
    return "Wohlhabend";
  return null;
}

const LIVING_RANK: Record<StandardOfLiving, number> = {
  Arm: 0,
  Bescheiden: 1,
  Gewöhnlich: 2,
  Wohlhabend: 3,
  Reich: 4,
  "Sehr Reich": 5,
};

/** Game-rule check for actions, deliberately separate from lossless storage/import validation. */
export function cultureEquipmentProblem(
  culture: string | Culture | null | undefined,
  gear: Pick<Equipment, "type" | "name">,
): string | null {
  const rules = equipmentRestrictions(culture);

  if (
    gear.type === "Weapon" &&
    gear.name !== "Waffenlos" &&
    ((rules?.weapons && !rules.weapons.includes(gear.name)) ||
      rules?.forbiddenWeapons?.includes(gear.name))
  )
    return `${rules.weapons ? "Halblinge" : "Naugrim"} können ${gear.name} nicht führen. Bitte eine für diese Kultur erlaubte Waffe wählen.`;
  if (gear.type === "Shield" && rules?.forbiddenShields.includes(gear.name))
    return `${rules.weapons ? "Halblinge" : "Naugrim"} können kein großes Schild einsetzen.`;
  const data =
    typeof culture === "string"
      ? Cultures.find((entry) => entry.name === culture)
      : culture;
  const minimum = minimumEquipmentStandard(gear);
  if (
    data &&
    minimum &&
    LIVING_RANK[data.standardOfLiving] < LIVING_RANK[minimum]
  )
    return `${gear.name} benötigt mindestens den Lebensstandard „${minimum}“. Aktuell: ${data.standardOfLiving}.`;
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
