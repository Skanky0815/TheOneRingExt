import {
  cultureEquipmentProblem,
  culturalEquipmentLoad,
} from "../../assets/cultureEquipment";
import {
  ALL_ARMORS,
  ALL_HELM,
  ALL_SHIELDS,
  ALL_WEAPONS,
  type Armor,
  type Helm,
  type Shield,
  type EquipmentType,
} from "../../assets/WarGear";
import type { Sheet, Weapon } from "../context/CharacterSheetContext";

export type InventoryItem = {
  id: string;
  gear: Weapon | Armor | Helm | Shield;
  location: "carried" | "ground";
  hands: 1 | 2;
  /** Same physical weapon, second grip; already includes its individual bonuses. */
  alternativeInjury: number | null;
  rewards: string[];
};
export type Inventory = {
  version: 1;
  items: InventoryItem[];
  activeWeaponId: string | null;
  armorId: string | null;
  helmId: string | null;
  shieldId: string | null;
  migrationNotes: string[];
};
export type EquipmentCommand =
  | { type: "add"; id: string; kind: EquipmentType; name: string }
  | { type: "equip"; id: string; hands?: 1 | 2 }
  | { type: "unequip"; id: string }
  | { type: "location"; id: string; location: "carried" | "ground" };
const catalogs = {
  Weapon: ALL_WEAPONS,
  Armor: ALL_ARMORS,
  Helm: ALL_HELM,
  Shield: ALL_SHIELDS,
};
export function weaponHands(item: InventoryItem): (1 | 2)[] {
  if (item.gear.type !== "Weapon") return [1];
  const standard = ALL_WEAPONS.find(
    (w) =>
      w.name === item.gear.name &&
      w.combatCapability === (item.gear as Weapon).combatCapability,
  );
  if (standard?.injury?.length === 2 && item.alternativeInjury !== null)
    return [1, 2];
  return standard?.description?.includes("2-händig") &&
    !standard.description.includes("1-")
    ? [2]
    : [1];
}
function slot(type: EquipmentType) {
  return (
    {
      Weapon: "activeWeaponId",
      Armor: "armorId",
      Helm: "helmId",
      Shield: "shieldId",
    } as const
  )[type];
}
export function isEquipped(inventory: Inventory, item: InventoryItem) {
  return inventory[slot(item.gear.type)] === item.id;
}

/** Lazy, deterministic conversion. Ambiguous old duplicates are kept separately. */
export function inventoryFor(sheet: Sheet): Inventory {
  if (sheet.inventory) return structuredClone(sheet.inventory);
  const inventory: Inventory = {
    version: 1,
    items: [],
    activeWeaponId: null,
    armorId: null,
    helmId: null,
    shieldId: null,
    migrationNotes: [],
  };
  const used = new Set<number>();
  sheet.weapons.forEach((weapon, index) => {
    if (used.has(index)) return;
    const sameName = sheet.weapons
      .map((w, i) => ({ w, i }))
      .filter(({ w }) => w.name === weapon.name);
    const standard = ALL_WEAPONS.find(
      (w) =>
        w.name === weapon.name &&
        w.combatCapability === weapon.combatCapability,
    );
    const paired =
      sameName.length === 2 &&
      standard?.injury?.length === 2 &&
      sameName[0].w.injury !== null &&
      sameName[1].w.injury !== null &&
      sameName[1].w.injury - sameName[0].w.injury ===
        standard.injury[1] - standard.injury[0] &&
      JSON.stringify({ ...sameName[0].w, injury: null }) ===
        JSON.stringify({ ...sameName[1].w, injury: null });
    const item: InventoryItem = {
      id: `legacy-weapon-${index}`,
      gear: structuredClone(weapon),
      location: "carried",
      hands: 1,
      alternativeInjury: paired ? sameName[1].w.injury : null,
      rewards: [],
    };
    if (paired) used.add(sameName[1].i);
    else if (
      sameName.length > 1 &&
      !inventory.migrationNotes.includes(weapon.name)
    )
      inventory.migrationNotes.push(weapon.name);
    item.hands = weaponHands(item)[0];
    if (sameName.length === 1 || paired)
      item.rewards = sheet.rewards.filter((reward) =>
        reward.endsWith(` ${weapon.name}`),
      );
    inventory.items.push(item);
  });
  for (const kind of ["armor", "helm", "shield"] as const) {
    const gear = sheet[kind];
    if (gear) {
      const id = `legacy-${kind}`;
      inventory.items.push({
        id,
        gear: structuredClone(gear),
        location: "carried",
        hands: 1,
        alternativeInjury: null,
        rewards: sheet.rewards.filter((reward) =>
          reward.endsWith(` ${gear.name}`),
        ),
      });
      inventory[`${kind}Id`] = id;
    }
  }
  // Old sheets have no reliable active-weapon information. Do not guess one.
  return inventory;
}
export function inventoryLoad(inventory: Inventory, culture?: string): number {
  return inventory.items.reduce((sum, item) => {
    if (item.location === "ground") return sum;
    if (
      (item.gear.type === "Armor" || item.gear.type === "Helm") &&
      !isEquipped(inventory, item)
    )
      return sum;
    return sum + culturalEquipmentLoad(culture, item.gear);
  }, 0);
}
export function weaponInHand(item: InventoryItem): Weapon {
  if (item.gear.type !== "Weapon") throw new Error("Keine Waffe.");
  return {
    ...item.gear,
    injury:
      item.hands === 2 && item.alternativeInjury !== null
        ? item.alternativeInjury
        : item.gear.injury,
  };
}
/** Compatibility fields are derived from the inventory; maxima/current resources stay intact. */
export function projectInventory(sheet: Sheet, inventory: Inventory): Sheet {
  const worn = (id: string | null) =>
    inventory.items.find((item) => item.id === id)?.gear;
  return {
    ...sheet,
    inventory,
    weapons: inventory.items
      .filter(
        (item) => item.location === "carried" && item.gear.type === "Weapon",
      )
      .map(weaponInHand),
    armor: (worn(inventory.armorId) as Armor | undefined) ?? null,
    helm: (worn(inventory.helmId) as Helm | undefined) ?? null,
    shield: (worn(inventory.shieldId) as Shield | undefined) ?? null,
  };
}
export function applyEquipmentCommand(
  sheet: Sheet,
  command: EquipmentCommand,
): Sheet {
  const inventory = inventoryFor(sheet);
  if (command.type === "add") {
    if (
      !command.id.trim() ||
      inventory.items.some((item) => item.id === command.id)
    )
      throw new Error("Gegenstands-ID ist bereits vergeben oder leer.");
    const standard = catalogs[command.kind]?.find(
      (gear) => gear.name === command.name,
    );
    if (!standard) throw new Error("Ausrüstung nicht im Katalog gefunden.");
    const problem = cultureEquipmentProblem(sheet.culture, standard);
    if (problem) throw new Error(problem);
    const item: InventoryItem = {
      id: command.id,
      gear: structuredClone(standard) as InventoryItem["gear"],
      location: "carried",
      hands: 1,
      alternativeInjury: null,
      rewards: [],
    };
    if (standard.type === "Weapon") {
      item.gear = { ...standard, injury: standard.injury?.[0] ?? null };
      item.alternativeInjury = standard.injury?.[1] ?? null;
    }
    item.hands = weaponHands(item)[0];
    inventory.items.push(item);
  } else {
    const item = inventory.items.find((item) => item.id === command.id);
    if (!item)
      throw new Error(
        "Gegenstand nicht gefunden. Bitte die Ausrüstung neu öffnen.",
      );
    const key = slot(item.gear.type);
    if (
      command.type === "unequip" ||
      (command.type === "location" && command.location === "ground")
    ) {
      if (inventory[key] === item.id) inventory[key] = null;
    }
    if (command.type === "location") {
      if (!["carried", "ground"].includes(command.location))
        throw new Error("Ungültiger Ablageort.");
      item.location = command.location;
    }
    if (command.type === "equip") {
      const problem = cultureEquipmentProblem(sheet.culture, item.gear);
      if (problem) throw new Error(problem);
      if (item.location !== "carried")
        throw new Error("Den Gegenstand zuerst wieder aufnehmen.");
      if (item.gear.type === "Weapon") {
        const hands = command.hands ?? item.hands;
        if (!weaponHands(item).includes(hands))
          throw new Error(
            "Diese Griffvariante ist für die Waffe nicht verfügbar.",
          );
        if (hands === 2 && inventory.shieldId)
          throw new Error(
            "Bitte zuerst den Schild ablegen: Zweihändige Waffen benötigen beide Hände.",
          );
        item.hands = hands;
      }
      if (item.gear.type === "Shield") {
        const weapon = inventory.items.find(
          (i) => i.id === inventory.activeWeaponId,
        );
        if (weapon?.hands === 2)
          throw new Error(
            "Bitte zuerst die zweihändige Waffe wegstecken oder einhändig führen.",
          );
      }
      inventory[key] = item.id;
    }
  }
  return projectInventory(sheet, inventory);
}
