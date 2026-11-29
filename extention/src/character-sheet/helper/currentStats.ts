import { culturalEquipmentLoad } from "../../assets/cultureEquipment";
import { inventoryLoad } from "../equipment/inventory";
import type { Sheet } from "../context/CharacterSheetContext";

export type CurrentStats = {
  endurance: number;
  hope: number;
  fatigue: number;
  /** Gesamtwert einschließlich Schattenmale. */
  shadow: number;
  shadowScars: number;
  wounded: boolean;
  injury: string;
};

export function initialCurrentStats(
  maxima: Pick<Sheet, "endurance" | "hope">,
): CurrentStats {
  return {
    endurance: maxima.endurance,
    hope: maxima.hope,
    fatigue: 0,
    shadow: 0,
    shadowScars: 0,
    wounded: false,
    injury: "",
  };
}

/** Mehrere Einträge derselben Waffe sind Griffvarianten, keine weiteren Waffen. */
export function equipmentLoad(
  sheet: Pick<Sheet, "weapons" | "armor" | "helm" | "shield" | "inventory"> &
    Partial<Pick<Sheet, "culture">>,
): number {
  if (sheet.inventory) return inventoryLoad(sheet.inventory, sheet.culture);
  const weapons = new Map(
    sheet.weapons.map((weapon) => [weapon.name, weapon.load]),
  );
  return (
    [...weapons.values()].reduce((total, load) => total + load, 0) +
    (sheet.armor ? culturalEquipmentLoad(sheet.culture, sheet.armor) : 0) +
    (sheet.helm ? culturalEquipmentLoad(sheet.culture, sheet.helm) : 0) +
    (sheet.shield?.load ?? 0)
  );
}

export function isWeary(
  endurance: number,
  load: number,
  fatigue: number,
): boolean {
  return endurance <= load + fatigue;
}

export type CurrentStatsOptions = { healScarsAtYule?: boolean };

export function applyCurrentStatsPatch(
  previous: CurrentStats,
  patch: Partial<CurrentStats>,
  options: CurrentStatsOptions = {},
): CurrentStats {
  if (
    patch.shadowScars !== undefined &&
    patch.shadowScars < previous.shadowScars &&
    !options.healScarsAtYule
  ) {
    throw new Error("Schattenmale können nur beim Julfest geheilt werden.");
  }
  return { ...previous, ...patch };
}

/** Schattenmale sind bereits im Gesamt-Schatten enthalten und werden nicht addiert. */
export function isMiserable(hope: number, shadow: number): boolean {
  return shadow >= hope;
}
