import { describe, expect, it } from "vitest";
import {
  ALL_WEAPONS,
  ALL_HELM,
  ALL_SHIELDS,
  ALL_ARMORS,
} from "../../assets/WarGear";
import { character } from "../../storybook/fixtures";
import updateWeapon from "../../character-creation/helper/updateWeapon";
import applyInitialReward from "../../character-creation/helper/applyInitialReward";
import { ALL_REWARDS } from "../../assets/Rewards";
import {
  applyEquipmentCommand as change,
  inventoryFor,
  inventoryLoad,
  projectInventory,
} from "./inventory";
import { equipmentLoad, isWeary } from "../helper/currentStats";
import { parseCharacters, serializeCharacters } from "../../storage/transfer";
import { validateCharacter } from "../../storage/validation";
const base = {
  ...character.sheet,
  weapons: [],
  armor: null,
  helm: null,
  shield: null,
  rewards: [],
};
const longSword = ALL_WEAPONS.find((w) => w.name === "Langschwert")!;

describe("Ausrüstungsverwaltung (#17)", () => {
  it("migriert eindeutige Griffvarianten einmalig und erhält individuelle Werte und Belohnungen", () => {
    const weapons = updateWeapon([], longSword).map((w) => ({
      ...w,
      injury: w.injury! + 2,
      damage: w.damage + 1,
      sharp: true,
    }));
    const sheet = { ...base, weapons, rewards: ["Scharf Langschwert"] };
    const inventory = inventoryFor(sheet);
    expect(inventory.items).toHaveLength(1);
    expect(inventory.items[0]).toMatchObject({
      id: "legacy-weapon-0",
      gear: { injury: 18, damage: 6, sharp: true },
      alternativeInjury: 20,
      rewards: ["Scharf Langschwert"],
    });
    expect(inventory.activeWeaponId).toBeNull();
    expect(inventoryFor(projectInventory(sheet, inventory))).toEqual(inventory);
    expect(inventoryLoad(inventory)).toBe(longSword.load);
  });
  it("behält mehrdeutige alte Duplikate getrennt und ordnet keine Freitext-Belohnung willkürlich zu", () => {
    const weapon = { ...longSword, injury: 16 };
    const inventory = inventoryFor({
      ...base,
      weapons: [weapon, { ...weapon }],
      rewards: ["Scharf Langschwert"],
    });
    expect(inventory.items).toHaveLength(2);
    expect(inventory.migrationNotes).toEqual(["Langschwert"]);
    expect(inventory.items.every((item) => item.rewards.length === 0)).toBe(
      true,
    );
    expect(new Set(inventory.items.map((item) => item.id)).size).toBe(2);
  });
  it("zählt zwei gleiche neue Waffen einzeln und überträgt keine Boni", () => {
    const rewarded = applyInitialReward(
      { ...base, weapons: updateWeapon([], longSword) },
      {
        reward: ALL_REWARDS.find((r) => r.name === "Scharf")!,
        equipment: longSword,
      },
    );
    let sheet = change(rewarded, {
      type: "add",
      id: "second",
      kind: "Weapon",
      name: "Langschwert",
    });
    expect(sheet.inventory!.items).toHaveLength(2);
    expect(sheet.inventory!.items[0].gear).toMatchObject({ sharp: true });
    expect(sheet.inventory!.items[1]).toMatchObject({
      gear: { sharp: false },
      rewards: [],
    });
    expect(equipmentLoad(sheet)).toBe(longSword.load * 2);
    sheet = change(sheet, { type: "equip", id: "second", hands: 2 });
    expect(sheet.weapons[1].injury).toBe(18);
    expect(equipmentLoad(sheet)).toBe(longSword.load * 2);
  });
  it("schließt Zweihandführung und jeden Schild aus, erhält Wegstecken und Waffenwechsel", () => {
    let sheet = change(base, {
      type: "add",
      id: "sword",
      kind: "Weapon",
      name: "Langschwert",
    });
    sheet = change(sheet, {
      type: "add",
      id: "bow",
      kind: "Weapon",
      name: "Bogen",
    });
    sheet = change(sheet, {
      type: "add",
      id: "shield",
      kind: "Shield",
      name: "Faustschild",
    });
    sheet = change(sheet, { type: "equip", id: "shield" });
    expect(() =>
      change(sheet, { type: "equip", id: "sword", hands: 2 }),
    ).toThrow("Schild");
    sheet = change(sheet, { type: "equip", id: "sword", hands: 1 });
    expect(sheet.inventory!.activeWeaponId).toBe("sword");
    sheet = change(sheet, { type: "unequip", id: "shield" });
    sheet = change(sheet, { type: "equip", id: "bow" });
    expect(sheet.inventory!.activeWeaponId).toBe("bow");
    expect(() => change(sheet, { type: "equip", id: "shield" })).toThrow(
      "zweihändige",
    );
    expect(() => change(sheet, { type: "equip", id: "bow", hands: 1 })).toThrow(
      "Griffvariante",
    );
    sheet = change(sheet, { type: "unequip", id: "bow" });
    expect(sheet.inventory!.items).toHaveLength(3);
    expect(sheet.inventory!.activeWeaponId).toBeNull();
  });
  it("zieht abgelegten Helm und Rüstung vollständig ab, zählt mitgeführten Schild und lässt aktuelle Werte unverändert", () => {
    let sheet = {
      ...base,
      armor: ALL_ARMORS[0],
      helm: ALL_HELM[0],
      shield: ALL_SHIELDS[0],
      currentStats: {
        ...base.currentStats,
        endurance: 5,
        hope: 2,
        wounded: true,
      },
    };
    const inventory = inventoryFor(sheet);
    const load = inventoryLoad(inventory);
    const offHelm = change(sheet, { type: "unequip", id: "legacy-helm" });
    expect(equipmentLoad(offHelm)).toBe(load - ALL_HELM[0].load);
    const offArmor = change(offHelm, { type: "unequip", id: "legacy-armor" });
    expect(equipmentLoad(offArmor)).toBe(ALL_SHIELDS[0].load);
    const offShield = change(offArmor, {
      type: "unequip",
      id: "legacy-shield",
    });
    expect(equipmentLoad(offShield)).toBe(ALL_SHIELDS[0].load);
    expect(offShield.shield).toBeNull();
    expect(offShield.currentStats).toEqual(sheet.currentStats);
    expect(isWeary(5, load, 0)).toBe(true);
    expect(isWeary(5, equipmentLoad(offShield), 0)).toBe(false);
    sheet = change(offShield, {
      type: "equip",
      id: "legacy-helm",
    }) as typeof sheet;
    expect(sheet.helm).toEqual(ALL_HELM[0]);
    expect(sheet.currentStats).toEqual(offShield.currentStats);
  });
  it("lässt Waffen und Schild zurück und nimmt sie ohne automatisches Anlegen wieder auf", () => {
    let sheet = change(
      { ...base, culture: "Bardinger" },
      {
        type: "add",
        id: "shield",
        kind: "Shield",
        name: "Schild",
      },
    );
    sheet = change(sheet, { type: "equip", id: "shield" });
    sheet = change(sheet, {
      type: "location",
      id: "shield",
      location: "ground",
    });
    expect(sheet.shield).toBeNull();
    expect(equipmentLoad(sheet)).toBe(0);
    expect(() => change(sheet, { type: "equip", id: "shield" })).toThrow(
      "aufnehmen",
    );
    sheet = change(sheet, {
      type: "location",
      id: "shield",
      location: "carried",
    });
    expect(sheet.shield).toBeNull();
    expect(sheet.inventory!.items).toHaveLength(1);
    expect(equipmentLoad(sheet)).toBe(4);
  });
  it("verhindert doppelte IDs und unbekannte Ausrüstung", () => {
    const sheet = change(base, {
      type: "add",
      id: "sword",
      kind: "Weapon",
      name: "Schwert",
    });
    expect(() =>
      change(sheet, {
        type: "add",
        id: "sword",
        kind: "Weapon",
        name: "Schwert",
      }),
    ).toThrow("ID");
    expect(() =>
      change(sheet, { type: "add", id: "new", kind: "Weapon", name: "Laser" }),
    ).toThrow("Katalog");
  });
  it("überträgt vollständige Inventare samt IDs, Griff und Ablageort mit JSON v6", () => {
    let sheet = change(base, {
      type: "add",
      id: "long",
      kind: "Weapon",
      name: "Langschwert",
    });
    sheet = change(sheet, { type: "equip", id: "long", hands: 2 });
    const json = serializeCharacters([{ ...character, sheet }]);
    expect(JSON.parse(json).version).toBe(6);
    expect(parseCharacters(json)[0].sheet).toEqual(sheet);
    const legacy = JSON.parse(serializeCharacters([character]));
    legacy.version = 3;
    expect(parseCharacters(JSON.stringify(legacy))[0].sheet).toEqual(
      character.sheet,
    );
  });
  it("lässt eine gefälschte Griffvariante beim Bogen nicht als Einhandwaffe importieren", () => {
    const sheet = change(base, {
      type: "add",
      id: "bow",
      kind: "Weapon",
      name: "Bogen",
    });
    Object.assign(sheet.inventory!.items[0], {
      alternativeInjury: 16,
      hands: 1,
    });
    expect(() => validateCharacter({ ...character, sheet })).toThrow(
      "inventory",
    );
  });
  it.each(["duplicate", "reference", "type", "grip", "location", "version"])(
    "weist kaputte Inventardaten vor dem Import zurück: %s",
    (fault) => {
      const sheet = change(base, {
        type: "add",
        id: "long",
        kind: "Weapon",
        name: "Langschwert",
      });
      const inventory = sheet.inventory!;
      if (fault === "duplicate")
        inventory.items.push(structuredClone(inventory.items[0]));
      if (fault === "reference") inventory.helmId = "long";
      if (fault === "type")
        Object.assign(inventory.items[0].gear, { type: "Invalid" });
      if (fault === "grip") Object.assign(inventory.items[0], { hands: 3 });
      if (fault === "location")
        Object.assign(inventory.items[0], { location: "unknown" });
      if (fault === "version") Object.assign(inventory, { version: 2 });
      expect(() => validateCharacter({ ...character, sheet })).toThrow(
        "inventory",
      );
    },
  );
});
