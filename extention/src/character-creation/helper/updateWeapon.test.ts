import { describe, expect, it } from "vitest";
import updateWeapon from "./updateWeapon.ts";
import type { Weapon } from "../../character-sheet/context/CharacterSheetContext.tsx";
import type { Weapon as GearWeapon } from "../../assets/WarGear.ts";
import { CombatCapabilities } from "../../assets/CombatCapabilities.ts";

/** Source weapon as defined in WarGear (injury is a list, one value per grip). */
const makeGearWeapon = (overrides: Partial<GearWeapon> = {}): GearWeapon => ({
  name: "Schwert",
  type: "Weapon",
  load: 2,
  image: "",
  damage: 4,
  injury: [16],
  combatCapability: CombatCapabilities.SWORDS,
  description: null,
  sharp: false,
  ...overrides,
});

/** Weapon entry as stored on the sheet (injury flattened to a single value). */
const makeSheetWeapon = (overrides: Partial<Weapon> = {}): Weapon => ({
  name: "Schwert",
  type: "Weapon",
  load: 2,
  image: "",
  damage: 4,
  injury: 16,
  combatCapability: CombatCapabilities.SWORDS,
  description: null,
  sharp: false,
  ...overrides,
});

describe("updateWeapon", () => {
  describe("without modifier (toggle add / remove)", () => {
    it("adds a single-injury weapon as one entry", () => {
      const sword = makeGearWeapon({ name: "Schwert", injury: [16] });

      const result = updateWeapon([], sword);

      expect(result).toEqual([
        makeSheetWeapon({ name: "Schwert", injury: 16 }),
      ]);
    });

    it("adds a weapon with two injury values as two entries (one per grip)", () => {
      const longSword = makeGearWeapon({
        name: "Langschwert",
        damage: 5,
        injury: [16, 18],
        description: "Kann 1- oder 2-händig geführt werden",
      });

      const result = updateWeapon([], longSword);

      expect(result).toEqual([
        makeSheetWeapon({
          name: "Langschwert",
          damage: 5,
          injury: 16,
          description: "Kann 1- oder 2-händig geführt werden",
        }),
        makeSheetWeapon({
          name: "Langschwert",
          damage: 5,
          injury: 18,
          description: "Kann 1- oder 2-händig geführt werden",
        }),
      ]);
    });

    it("adds a weapon without injury as a single entry", () => {
      const unarmed = makeGearWeapon({
        name: "Waffenlos",
        damage: 1,
        injury: null,
        combatCapability: CombatCapabilities.GRAPPLE,
      });

      const result = updateWeapon([], unarmed);

      expect(result).toEqual([
        makeSheetWeapon({
          name: "Waffenlos",
          damage: 1,
          injury: null,
          combatCapability: CombatCapabilities.GRAPPLE,
        }),
      ]);
    });

    it("stores a single injury value per sheet entry (never the array)", () => {
      const longSword = makeGearWeapon({
        name: "Langschwert",
        injury: [16, 18],
      });

      const result = updateWeapon([], longSword);

      expect(result).toHaveLength(2);
      expect(result.map((weapon) => weapon.injury)).toEqual([16, 18]);
      for (const weapon of result) {
        expect(Array.isArray(weapon.injury)).toBe(false);
      }
    });

    it("appends to existing weapons without dropping them", () => {
      const dagger = makeSheetWeapon({ name: "Dolch", injury: 14 });
      const sword = makeGearWeapon({ name: "Schwert", injury: [16] });

      const result = updateWeapon([dagger], sword);

      expect(result).toEqual([
        dagger,
        makeSheetWeapon({ name: "Schwert", injury: 16 }),
      ]);
    });

    it("removes a weapon that already exists (toggle off)", () => {
      const dagger = makeSheetWeapon({ name: "Dolch", injury: 14 });
      const sword = makeSheetWeapon({ name: "Schwert", injury: 16 });

      const result = updateWeapon(
        [dagger, sword],
        makeGearWeapon({ name: "Schwert" }),
      );

      expect(result).toEqual([dagger]);
    });

    it("removes every entry of a two-handed weapon when toggled off", () => {
      // Langschwert was added as two entries; both must be removed.
      const longSwordOneHanded = makeSheetWeapon({
        name: "Langschwert",
        injury: 16,
      });
      const longSwordTwoHanded = makeSheetWeapon({
        name: "Langschwert",
        injury: 18,
      });
      const dagger = makeSheetWeapon({ name: "Dolch", injury: 14 });

      const result = updateWeapon(
        [longSwordOneHanded, longSwordTwoHanded, dagger],
        makeGearWeapon({ name: "Langschwert", injury: [16, 18] }),
      );

      expect(result).toEqual([dagger]);
    });

    it("removes the weapon even when it sits at index 0", () => {
      // Guards against the `weaponIndex > 0` regression that skipped index 0.
      const sword = makeSheetWeapon({ name: "Schwert", injury: 16 });
      const dagger = makeSheetWeapon({ name: "Dolch", injury: 14 });

      const result = updateWeapon(
        [sword, dagger],
        makeGearWeapon({ name: "Schwert" }),
      );

      expect(result).toEqual([dagger]);
    });

    it("does not mutate the previous weapons array", () => {
      const dagger = makeSheetWeapon({ name: "Dolch", injury: 14 });
      const prev = [dagger];

      updateWeapon(prev, makeGearWeapon({ name: "Schwert" }));

      expect(prev).toEqual([dagger]);
    });
  });

  describe("with modifier", () => {
    it("adds injury and damage to the matching weapon", () => {
      const sword = makeSheetWeapon({ name: "Schwert", injury: 16, damage: 4 });

      const result = updateWeapon(
        [sword],
        makeGearWeapon({ name: "Schwert" }),
        {
          sharp: undefined,
          injury: 2,
          damage: 1,
        },
      );

      expect(result).toEqual([
        makeSheetWeapon({ name: "Schwert", injury: 18, damage: 5 }),
      ]);
    });

    it("applies the modifier to every entry of a two-handed weapon", () => {
      const longSwordOneHanded = makeSheetWeapon({
        name: "Langschwert",
        injury: 16,
      });
      const longSwordTwoHanded = makeSheetWeapon({
        name: "Langschwert",
        injury: 18,
      });

      const result = updateWeapon(
        [longSwordOneHanded, longSwordTwoHanded],
        makeGearWeapon({ name: "Langschwert" }),
        { sharp: true, injury: undefined, damage: undefined },
      );

      expect(result).toEqual([
        makeSheetWeapon({ name: "Langschwert", injury: 16, sharp: true }),
        makeSheetWeapon({ name: "Langschwert", injury: 18, sharp: true }),
      ]);
    });

    it("leaves values untouched when the modifier fields are undefined", () => {
      const sword = makeSheetWeapon({
        name: "Schwert",
        injury: 16,
        damage: 4,
        sharp: true,
      });

      const result = updateWeapon(
        [sword],
        makeGearWeapon({ name: "Schwert" }),
        {
          sharp: undefined,
          injury: undefined,
          damage: undefined,
        },
      );

      expect(result).toEqual([sword]);
    });

    it("only modifies the weapon that matches by name", () => {
      const sword = makeSheetWeapon({ name: "Schwert", damage: 4 });
      const dagger = makeSheetWeapon({ name: "Dolch", injury: 14, damage: 2 });

      const result = updateWeapon(
        [sword, dagger],
        makeGearWeapon({ name: "Schwert" }),
        { sharp: undefined, injury: undefined, damage: 3 },
      );

      expect(result).toEqual([
        makeSheetWeapon({ name: "Schwert", damage: 7 }),
        dagger,
      ]);
    });
  });
});
