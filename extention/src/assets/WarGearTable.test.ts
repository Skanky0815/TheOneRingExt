import { describe, expect, it } from "vitest";
import { ALL_WEAPONS, ALL_ARMORS, ALL_HELM, ALL_SHIELDS } from "./WarGear";
import { CombatCapabilities as C } from "./CombatCapabilities";
import {
  inventoryFor,
  weaponHands,
} from "../character-sheet/equipment/inventory";
import updateWeapon from "../character-creation/helper/updateWeapon";
import { character } from "../storybook/fixtures";
import { equipmentLoad } from "../character-sheet/helper/currentStats";

/** Sollwerte aus den bereitgestellten Fotos der deutschen GRW-Tabelle S. 48. */
describe("Ausrüstungstabelle GRW S. 48", () => {
  it.each([
    ["Waffenlos", 1, null, 0, C.GRAPPLE],
    ["Dolch", 2, [14], 0, C.GRAPPLE],
    ["Knüppel", 3, [12], 0, C.GRAPPLE],
    ["Keule", 4, [14], 1, C.GRAPPLE],
    ["Kurzschwert", 3, [16], 1, C.SWORDS],
    ["Schwert", 4, [16], 2, C.SWORDS],
    ["Langschwert", 5, [16, 18], 3, C.SWORDS],
    ["Kurzspeer", 3, [14], 2, C.SPEARS],
    ["Speer", 4, [14, 16], 3, C.SPEARS],
    ["Langspeer", 5, [16], 4, C.SPEARS],
    ["Axt", 5, [18], 2, C.AXES],
    ["Langaxt", 6, [18, 20], 3, C.AXES],
    ["Zweihandaxt", 7, [20], 4, C.AXES],
    ["Zweihandhacke", 7, [18], 3, C.AXES],
    ["Bogen", 3, [14], 2, C.BOWS],
    // Bestehende interne Bezeichnung für den Langbogen bleibt kompatibel.
    ["Großbogen", 4, [16], 4, C.BOWS],
  ] as const)("prüft %s", (name, damage, injury, load, combatCapability) => {
    expect(ALL_WEAPONS.find((gear) => gear.name === name)).toMatchObject({
      damage,
      injury,
      load,
      combatCapability,
    });
  });
  it("prüft sämtliche Rüstungs-, Helm- und Schildwerte", () => {
    expect(ALL_WEAPONS).toHaveLength(16);
    expect(
      ALL_ARMORS.map(({ name, protection, load }) => [name, protection, load]),
    ).toEqual([
      ["Lederwams", "1W", 3],
      ["Lederrüstung", "2W", 6],
      ["Kettenhemd", "3W", 9],
      ["Kettenrüstung", "4W", 12],
    ]);
    expect(
      ALL_HELM.map(({ name, protection, load }) => [name, protection, load]),
    ).toEqual([["Helm", "+1W", 4]]);
    expect(ALL_SHIELDS.map(({ parry, load }) => [parry, load])).toEqual([
      [1, 2],
      [2, 4],
      [3, 6],
    ]);
  });
  it.each([
    ["Langschwert", [1, 2]],
    ["Speer", [1, 2]],
    ["Langaxt", [1, 2]],
    ["Langspeer", [2]],
    ["Zweihandaxt", [2]],
    ["Zweihandhacke", [2]],
    ["Bogen", [2]],
    ["Großbogen", [2]],
  ] as const)("behält die Führungsarten für %s", (name, hands) => {
    const gear = ALL_WEAPONS.find((weapon) => weapon.name === name)!;
    const inventory = inventoryFor({
      ...character.sheet,
      inventory: undefined,
      weapons: updateWeapon([], gear),
    });
    expect(
      weaponHands(inventory.items.find((item) => item.gear.name === name)!),
    ).toEqual(hands);
  });
  it("zählt das neue Langschwert trotz zweier Griffvarianten nur einmal und bewahrt Altwerte", () => {
    const sword = ALL_WEAPONS.find((weapon) => weapon.name === "Langschwert")!;
    const sheet = {
      ...character.sheet,
      inventory: undefined,
      weapons: updateWeapon([], sword),
      armor: null,
      helm: null,
      shield: null,
    };
    expect(equipmentLoad(sheet)).toBe(3);
    const legacy = {
      ...sheet,
      weapons: sheet.weapons.map((weapon) => ({ ...weapon, load: 2 })),
    };
    expect(equipmentLoad({ ...legacy, inventory: inventoryFor(legacy) })).toBe(
      2,
    );
  });
  it("beschreibt Wurfwaffen und den fehlenden durchbohrenden Treffer bei Waffenlos", () => {
    for (const name of ["Kurzspeer", "Speer"])
      expect(
        ALL_WEAPONS.find((weapon) => weapon.name === name)!.description,
      ).toContain("Kann geworfen werden");
    expect(ALL_WEAPONS[0].injury).toBeNull();
    expect(ALL_WEAPONS[0].description).toContain(
      "Kann keinen Durchbohrenden Treffer erzielen",
    );
  });
});
