import { describe, expect, it } from "vitest";
import { Cultures } from "./Cultuers";
import { PREPARED_CULTURES } from "./PreparedCultures";
import { ALL_WEAPONS, ALL_SHIELDS, ALL_ARMORS } from "./WarGear";
import { cultureEquipmentProblem } from "./cultureEquipment";
import { cultureProblems } from "../character-creation/helper/validateCulture";
import { creationProblems } from "../character-creation/helper/validateCreation";
import { character, calling } from "../storybook/fixtures";
import { applyCreationSources } from "../character-creation/helper/creationSources";
import {
  applyEquipmentCommand,
  inventoryFor,
} from "../character-sheet/equipment/inventory";
import { CombatCapabilities } from "./CombatCapabilities";
import { randomCharacterName } from "../character-creation/helper/randomName";
const hobbits = Cultures.find(
  (item) => item.name === "Hobbits aus dem Auenland",
)!;
const allowed = [
  "Waffenlos",
  "Axt",
  "Bogen",
  "Dolch",
  "Keule",
  "Knüppel",
  "Kurzschwert",
  "Kurzspeer",
  "Speer",
];

describe("Hobbits: GRW-Fotos S. 36–37", () => {
  it("ist genau einmal auswählbar und enthält die bestätigten Startwerte", () => {
    expect(cultureProblems(hobbits)).toEqual([]);
    expect(PREPARED_CULTURES.some((item) => item.name === hobbits.name)).toBe(
      false,
    );
    expect(hobbits.standardOfLiving).toBe("Gewöhnlich");
    expect(
      hobbits.attributeTables.map((row) => [row.strength, row.heart, row.wits]),
    ).toEqual([
      [3, 6, 5],
      [3, 7, 4],
      [2, 7, 5],
      [4, 6, 4],
      [4, 5, 5],
      [2, 6, 6],
    ]);
    expect(hobbits.derivedStats).toEqual({
      endurance: 18,
      hope: 10,
      parry: 12,
    });
    expect(
      Object.values(hobbits.skills).map((skills) =>
        skills.map((skill) => skill.value),
      ),
    ).toEqual([
      [0, 0, 1, 0, 2, 2],
      [2, 0, 1, 0, 0, 2],
      [0, 3, 3, 2, 0, 0],
    ]);
    expect(hobbits.favoriteSkillOptions).toEqual(["Auftreten", "Heimlichkeit"]);
    expect(hobbits.distinctiveFeatures.limit).toBe(2);
    expect(
      hobbits.distinctiveFeatures.features.map((feature) => feature.name),
    ).toEqual([
      "Ehrenhaft",
      "Eifrig",
      "Fröhlich",
      "Höflich",
      "Rustikal",
      "Scharfe Augen",
      "Treu",
      "Wissbegierig",
    ]);
    expect(hobbits.combatProficiencies).toEqual([
      {
        name: "Bögen ODER Schwerter",
        allowedTypes: [CombatCapabilities.BOWS, CombatCapabilities.SWORDS],
        value: 2,
      },
      {
        name: "Eine Kampffähigkeit nach Wahl",
        allowedTypes: undefined,
        value: 1,
      },
    ]);
  });
  it("bevorzugt genau die gewählte Kulturfertigkeit und erhält Berufungsquellen", () => {
    const first = applyCreationSources(
      { ...character.sheet, skills: hobbits.skills },
      hobbits,
      [],
      null,
      [],
      "Auftreten",
    );
    const second = applyCreationSources(
      first,
      hobbits,
      [],
      null,
      [],
      "Heimlichkeit",
    );
    expect(
      Object.values(first.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name),
    ).toEqual(["Auftreten"]);
    expect(
      Object.values(second.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name),
    ).toEqual(["Heimlichkeit"]);
  });
  it.each(ALL_WEAPONS.map((weapon) => [weapon.name, weapon] as const))(
    "prüft %s anhand der fotografierten Waffenliste",
    (name, gear) => {
      expect(cultureEquipmentProblem(hobbits, gear) === null).toBe(
        allowed.includes(name),
      );
      expect(
        cultureEquipmentProblem("Waldläufer des Nordens", gear),
      ).toBeNull();
    },
  );
  it("sperrt das große Schild und Kettenrüstung, erlaubt sonst den gewöhnlichen Lebensstandard", () => {
    for (const shield of ALL_SHIELDS)
      expect(cultureEquipmentProblem(hobbits, shield) === null).toBe(
        shield.name !== "Großes Schild",
      );
    for (const armor of ALL_ARMORS)
      expect(cultureEquipmentProblem(hobbits, armor) === null).toBe(
        armor.name !== "Kettenrüstung",
      );
  });
  it("prüft die Regel im Speicherbefehl, erhält Altbestand und lässt ihn ablegen", () => {
    const sheet = {
      ...character.sheet,
      culture: hobbits.name,
      weapons: [
        { ...ALL_WEAPONS.find((item) => item.name === "Schwert")!, injury: 16 },
      ],
      shield: ALL_SHIELDS[2],
    };
    const before = structuredClone(sheet);
    expect(() =>
      applyEquipmentCommand(sheet, {
        type: "add",
        id: "bad",
        kind: "Weapon",
        name: "Schwert",
      }),
    ).toThrow("Halblinge");
    expect(() =>
      applyEquipmentCommand(sheet, {
        type: "add",
        id: "bad",
        kind: "Shield",
        name: "Großes Schild",
      }),
    ).toThrow("Halblinge");
    expect(() =>
      applyEquipmentCommand(sheet, { type: "equip", id: "legacy-weapon-0" }),
    ).toThrow("Halblinge");
    expect(() =>
      applyEquipmentCommand(sheet, { type: "equip", id: "legacy-shield" }),
    ).toThrow("Halblinge");
    expect(sheet).toEqual(before);
    const off = applyEquipmentCommand(sheet, {
      type: "unequip",
      id: "legacy-shield",
    });
    expect(off.shield).toBeNull();
    expect(
      inventoryFor(off).items.some(
        (item) => item.gear.name === "Großes Schild",
      ),
    ).toBe(true);
    expect(off.currentStats).toEqual(before.currentStats);
    const spear = applyEquipmentCommand(off, {
      type: "add",
      id: "spear",
      kind: "Weapon",
      name: "Speer",
    });
    expect(
      applyEquipmentCommand(spear, { type: "equip", id: "spear", hands: 2 })
        .inventory!.activeWeaponId,
    ).toBe("spear");
  });
  it("verweigert unzulässige Erstausrüstung vor dem Speichern", () => {
    const combat = [
      { name: CombatCapabilities.BOWS, value: 2 },
      { name: CombatCapabilities.SWORDS, value: 1 },
    ];
    const base = {
      skills: Object.fromEntries(
        Object.values(hobbits.skills)
          .flat()
          .map((skill) => [skill.name, skill.value]),
      ),
      combatCapabilities: Object.fromEntries(
        combat.map((skill) => [skill.name, skill.value]),
      ),
    };
    const hero = {
      ...character,
      sheet: {
        ...character.sheet,
        culture: hobbits.name,
        initialVirtue: { id: "sure-shot" as const },
        weapons: [
          {
            ...ALL_WEAPONS.find((item) => item.name === "Kurzschwert")!,
            injury: 16,
          },
        ],
        shield: null,
        skills: {
          ...hobbits.skills,
          strength: hobbits.skills.strength.map((skill) =>
            skill.name === "Athletik" ? { ...skill, value: 1 } : skill,
          ),
          wits: hobbits.skills.wits.map((skill) =>
            skill.name === "Wissen"
              ? { ...skill, value: 3 }
              : skill.name === "Erkunden"
                ? { ...skill, value: 2 }
                : skill,
          ),
        },
        combatCapabilities: combat,
        rewards: ["Scharf Kurzschwert"],
      },
    };
    const selection = {
      culture: hobbits,
      cultureChoices: {
        attributeRow: 0,
        favoriteSkill: "Heimlichkeit",
        features: ["Ehrenhaft", "Eifrig"],
        combatCapabilities: combat,
      },
      calling,
      callingFavorites: calling.favoriteSkills.skills.slice(
        0,
        calling.favoriteSkills.limit,
      ),
      hasPatron: true,
      base,
    };
    expect(creationProblems(hero, selection)).toEqual([]);
    expect(
      creationProblems(
        { ...hero, sheet: { ...hero.sheet, shield: ALL_SHIELDS[2] } },
        selection,
      ),
    ).toContainEqual(expect.stringContaining("Ausrüstung"));
    const sword = {
      ...ALL_WEAPONS.find((item) => item.name === "Schwert")!,
      injury: 16,
    };
    expect(
      creationProblems(
        { ...hero, sheet: { ...hero.sheet, weapons: [sword] } },
        selection,
      ),
    ).toContainEqual(expect.stringContaining("Ausrüstung"));
  });
});

describe("Zufällige Hobbitnamen", () => {
  it("kombiniert bestätigte Vor- und Familiennamen für beide Listen", () => {
    expect(randomCharacterName(hobbits.names!, "male", () => 0)).toBe(
      "Andweis Beutlin",
    );
    expect(randomCharacterName(hobbits.names!, "female", () => 0)).toBe(
      "Adaldrida Beutlin",
    );
    const values = [1, 0, 0];
    expect(
      randomCharacterName(hobbits.names!, "random", () => values.shift()!),
    ).toBe("Adaldrida Beutlin");
  });
  it("vermeidet Modulo-Verzerrung und meldet defekte Zufallsquellen", () => {
    const values = [0xffffffff, 0, 1];
    expect(
      randomCharacterName(
        { male: ["A", "B", "C"], female: ["D"], family: ["X", "Y"] },
        "male",
        () => values.shift()!,
      ),
    ).toBe("A Y");
    expect(() => randomCharacterName(hobbits.names!, "male", () => -1)).toThrow(
      "Zufallsquelle",
    );
    expect(() =>
      randomCharacterName({ male: [], female: [], family: [] }, "male"),
    ).toThrow("keine Namen");
  });
});
