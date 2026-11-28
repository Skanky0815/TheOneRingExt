import { describe, expect, it } from "vitest";
import {
  equipmentLoad,
  initialCurrentStats,
  isWeary,
  isMiserable,
  applyCurrentStatsPatch,
} from "./currentStats";
import { character } from "../../storybook/fixtures";
import { ALL_WEAPONS } from "../../assets/WarGear";
import updateWeapon from "../../character-creation/helper/updateWeapon";

describe("Aktuelle Ressourcen", () => {
  it("startet mit vollen Ressourcen ohne Verletzung oder Schatten", () => {
    expect(initialCurrentStats({ endurance: 27, hope: 11 })).toEqual({
      endurance: 27,
      hope: 11,
      fatigue: 0,
      shadow: 0,
      shadowScars: 0,
      wounded: false,
      injury: "",
    });
  });
  it.each([
    [8, false],
    [7, true],
    [6, true],
    [0, true],
  ])(
    "Ausdauer %i bei Belastung 5 und Erschöpfung 2: erschöpft=%s",
    (endurance, expected) => {
      expect(isWeary(endurance, 5, 2)).toBe(expected);
    },
  );
  it("zählt eine mehrhändig geführte Waffe nur einmal zur Belastung", () => {
    const longSword = ALL_WEAPONS.find(
      (weapon) => weapon.name === "Langschwert",
    )!;
    const weapons = updateWeapon(character.sheet.weapons, longSword);
    expect(
      weapons.filter((weapon) => weapon.name === longSword.name),
    ).toHaveLength(2);
    expect(equipmentLoad({ ...character.sheet, weapons })).toBe(
      equipmentLoad(character.sheet) + longSword.load,
    );
  });
  it.each([
    [4, 3, false],
    [3, 3, true],
    [2, 3, true],
    [0, 0, true],
  ])(
    "Hoffnung %i und Gesamt-Schatten %i: verzweifelt=%s",
    (hope, shadow, expected) => {
      expect(isMiserable(hope, shadow)).toBe(expected);
    },
  );
  it("erhält Schattenmale beim gewöhnlichen Senken des Gesamt-Schattens", () => {
    const previous = {
      ...character.sheet.currentStats,
      shadow: 5,
      shadowScars: 2,
    };
    expect(applyCurrentStatsPatch(previous, { shadow: 2 })).toMatchObject({
      shadow: 2,
      shadowScars: 2,
    });
    expect(() => applyCurrentStatsPatch(previous, { shadowScars: 1 })).toThrow(
      "Julfest",
    );
    expect(
      applyCurrentStatsPatch(
        previous,
        { shadow: 1, shadowScars: 1 },
        { healScarsAtYule: true },
      ),
    ).toMatchObject({ shadow: 1, shadowScars: 1 });
    expect(previous).toMatchObject({ shadow: 5, shadowScars: 2 });
  });
});
