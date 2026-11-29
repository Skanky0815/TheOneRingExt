import { describe, expect, it } from "vitest";
import { Cultures } from "./Cultuers";
import { PREPARED_CULTURES } from "./PreparedCultures";
import { ALL_WEAPONS, ALL_SHIELDS, ALL_ARMORS, ALL_HELM } from "./WarGear";
import {
  cultureEquipmentProblem,
  culturalEquipmentLoad,
} from "./cultureEquipment";
import { cultureProblems } from "../character-creation/helper/validateCulture";
import { equipmentLoad, isWeary } from "../character-sheet/helper/currentStats";
import { applyEquipmentCommand } from "../character-sheet/equipment/inventory";
import { character } from "../storybook/fixtures";
import { CombatCapabilities } from "./CombatCapabilities";
import { randomCharacterName } from "../character-creation/helper/randomName";
const dwarves = Cultures.find(
  (culture) => culture.name === "Zwerge aus Durins Volk",
)!;
const elves = Cultures.find((culture) => culture.name === "Elben aus Lindon")!;

describe("Zwerge und Elben: bereitgestellte GRW-Fotos", () => {
  it.each([
    {
      culture: dwarves,
      rows: [
        [7, 2, 5],
        [7, 3, 4],
        [6, 3, 5],
        [6, 4, 4],
        [5, 4, 5],
        [6, 2, 6],
      ],
      derived: { endurance: 22, hope: 8, parry: 10 },
      skills: [
        [1, 2, 2, 0, 1, 0],
        [1, 0, 0, 1, 3, 0],
        [2, 0, 2, 0, 3, 1],
      ],
      favorite: ["Handwerk", "Reisen"],
      living: "Wohlhabend",
      combat: [CombatCapabilities.AXES, CombatCapabilities.SWORDS],
      traits: [
        "Ernst",
        "Gebieterisch",
        "Gerissen",
        "Stolz",
        "Stur",
        "Verschwiegen",
        "Vorsichtig",
        "Wild",
      ],
    },
    {
      culture: elves,
      rows: [
        [5, 2, 7],
        [4, 3, 7],
        [5, 3, 6],
        [4, 4, 6],
        [5, 4, 5],
        [6, 2, 6],
      ],
      derived: { endurance: 20, hope: 8, parry: 12 },
      skills: [
        [2, 2, 2, 0, 2, 2],
        [0, 0, 1, 0, 0, 0],
        [0, 3, 0, 0, 0, 3],
      ],
      favorite: ["Musizieren", "Wissen"],
      living: "Bescheiden",
      combat: [CombatCapabilities.BOWS, CombatCapabilities.SPEARS],
      traits: [
        "Feinsinnig",
        "Flink",
        "Fröhlich",
        "Gebieterisch",
        "Geduldig",
        "Scharfe Augen",
        "Schön",
        "Vorsichtig",
      ],
    },
  ])(
    "bestätigt sämtliche Startwerte für $culture.name",
    ({ culture, rows, derived, skills, favorite, living, combat, traits }) => {
      expect(
        Cultures.filter((item) => item.name === culture.name),
      ).toHaveLength(1);
      expect(PREPARED_CULTURES.some((item) => item.name === culture.name)).toBe(
        false,
      );
      expect(cultureProblems(culture)).toEqual([]);
      expect(
        culture.attributeTables.map(({ strength, heart, wits }) => [
          strength,
          heart,
          wits,
        ]),
      ).toEqual(rows);
      expect(culture.derivedStats).toEqual(derived);
      expect(
        Object.values(culture.skills).map((skills) =>
          skills.map((skill) => skill.value),
        ),
      ).toEqual(skills);
      expect(
        Object.values(culture.skills)
          .flat()
          .every((skill) => !skill.favorite),
      ).toBe(true);
      expect(culture.favoriteSkillOptions).toEqual(favorite);
      expect(culture.standardOfLiving).toBe(living);
      expect(culture.combatProficiencies.map((option) => option.value)).toEqual(
        [2, 1],
      );
      expect(culture.combatProficiencies[0].allowedTypes).toEqual(combat);
      expect(culture.combatProficiencies[1].allowedTypes).toBeUndefined();
      expect(culture.distinctiveFeatures.limit).toBe(2);
      expect(
        culture.distinctiveFeatures.features.map((feature) => feature.name),
      ).toEqual(traits);
      expect(randomCharacterName(culture.names!, "male", () => 0)).toBe(
        culture.names!.male[0],
      );
      expect(randomCharacterName(culture.names!, "female", () => 0)).toBe(
        culture.names!.female[0],
      );
    },
  );
  it.each([...ALL_WEAPONS, ...ALL_SHIELDS])(
    "Naugrim und Lebensstandard: prüft $name für Zwerge und Elben",
    (gear) => {
      expect(Boolean(cultureEquipmentProblem(dwarves, gear))).toBe(
        ["Großbogen", "Langspeer", "Großes Schild"].includes(gear.name),
      );
      expect(cultureEquipmentProblem(elves, gear) === null).toBe(
        !["Schild", "Großes Schild"].includes(gear.name),
      );
    },
  );
  it("weist unzulässige Zwergenausrüstung bei Inventaränderungen ab", () => {
    const sheet = { ...character.sheet, culture: dwarves.name };
    for (const name of ["Großbogen", "Langspeer"])
      expect(() =>
        applyEquipmentCommand(sheet, {
          type: "add",
          id: name,
          kind: "Weapon",
          name,
        }),
      ).toThrow("Naugrim");
    expect(() =>
      applyEquipmentCommand(sheet, {
        type: "add",
        id: "large",
        kind: "Shield",
        name: "Großes Schild",
      }),
    ).toThrow("Naugrim");
  });
  it("halbiert Rüstung und Helm einzeln aufgerundet, ohne Katalog und Ressourcen zu verändern", () => {
    for (const armor of ALL_ARMORS)
      expect(culturalEquipmentLoad(dwarves, armor)).toBe(
        Math.ceil(armor.load / 2),
      );
    expect(culturalEquipmentLoad(dwarves, ALL_HELM[0])).toBe(2);
    for (const shield of ALL_SHIELDS)
      expect(culturalEquipmentLoad(dwarves, shield)).toBe(shield.load);
    const sheet = {
      ...structuredClone(character.sheet),
      culture: dwarves.name,
      weapons: [],
      armor: ALL_ARMORS[0],
      helm: ALL_HELM[0],
      shield: ALL_SHIELDS[0],
      inventory: undefined,
    };
    const snapshot = structuredClone(sheet);
    expect(equipmentLoad(sheet)).toBe(2 + 2 + 2);
    const equip = applyEquipmentCommand(sheet, {
      type: "equip",
      id: "legacy-armor",
    });
    expect(equipmentLoad(equip)).toBe(6);
    const off = applyEquipmentCommand(equip, {
      type: "unequip",
      id: "legacy-armor",
    });
    expect(equipmentLoad(off)).toBe(4);
    const on = applyEquipmentCommand(off, {
      type: "equip",
      id: "legacy-armor",
    });
    expect(equipmentLoad(on)).toBe(6);
    expect(on.currentStats).toEqual(sheet.currentStats);
    expect(sheet).toEqual(snapshot);
    expect(ALL_ARMORS[0].load).toBe(3);
    expect(isWeary(7, equipmentLoad(on), 0)).toBe(false);
    expect(isWeary(6, equipmentLoad(on), 0)).toBe(true);
  });
});
