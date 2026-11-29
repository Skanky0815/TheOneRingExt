import { describe, expect, it } from "vitest";
import { VIRTUES, isInitialVirtue, type InitialVirtue } from "./Virtues";
import { applyInitialVirtue } from "../character-creation/helper/applyInitialVirtue";
import { getSheetAttributeTargetNumber } from "../character-sheet/helper/attributeCheck";
import { character } from "../storybook/fixtures";
import { parseCharacters, serializeCharacters } from "../storage/transfer";
import { validateCharacter } from "../storage/validation";
const choices: InitialVirtue[] = [
  { id: "confidence" },
  { id: "sure-shot" },
  { id: "hardiness" },
  { id: "mastery", skills: ["Handwerk", "Heilen"] },
  { id: "nimbleness" },
  { id: "prowess", attribute: "heart" },
];

describe("Anfangsvorteile: bereitgestellte GRW-Fotos", () => {
  it("bietet die sechs bestätigten deutschen Namen an", () =>
    expect(VIRTUES.map((item) => item.name)).toEqual([
      "Selbstvertrauen",
      "Zielsicherheit",
      "Zähigkeit",
      "Können",
      "Gewandtheit",
      "Tüchtigkeit",
    ]));
  it.each(choices)(
    "erhält $id in JSON v6 ohne erneute Anwendung von Boni",
    (choice) => {
      const base = structuredClone(character.sheet);
      const applied = applyInitialVirtue(base, choice);
      expect(applied.initialVirtue).toEqual(choice);
      expect(applied.wisdom).toBe(1);
      expect(applied.valour).toBe(1);
      expect(applied.currentStats).toEqual(base.currentStats);
      const serialized = serializeCharacters([
        { ...character, sheet: applied },
      ]);
      expect(JSON.parse(serialized).version).toBe(6);
      expect(parseCharacters(serialized)[0].sheet).toEqual(applied);
      expect(base).toEqual(character.sheet);
    },
  );
  it("ändert nur die bestätigten Maximalwerte und keine aktuellen Ressourcen", () => {
    const base = character.sheet;
    for (const [choice, key, delta] of [
      [{ id: "confidence" }, "hope", 2],
      [{ id: "hardiness" }, "endurance", 2],
      [{ id: "nimbleness" }, "parry", 1],
    ] as const) {
      const result = applyInitialVirtue(base, choice);
      expect(result[key]).toBe(base[key] + delta);
      expect(result.strength).toBe(base.strength);
      expect(result.heart).toBe(base.heart);
      expect(result.wits).toBe(base.wits);
      expect(result.currentStats).toEqual(base.currentStats);
      expect(applyInitialVirtue(base, choice)).toEqual(result);
    }
    const sure = applyInitialVirtue(base, { id: "sure-shot" });
    expect(sure.weapons).toEqual(base.weapons);
  });
  it("macht zwei Fertigkeiten bevorzugt und stapelt Überschneidungen nicht", () => {
    const sheet = applyInitialVirtue(character.sheet, {
      id: "mastery",
      skills: ["Jagen", "Wissen"],
    });
    for (const name of ["Jagen", "Wissen"])
      expect(
        Object.values(sheet.skills)
          .flat()
          .find((skill) => skill.name === name)!.favorite,
      ).toBe(true);
    expect(
      Object.values(sheet.skills)
        .flat()
        .map((skill) => skill.value),
    ).toEqual(
      Object.values(character.sheet.skills)
        .flat()
        .map((skill) => skill.value),
    );
    expect(
      applyInitialVirtue(character.sheet, { id: "sure-shot" }).skills,
    ).toEqual(character.sheet.skills);
  });
  it.each(["strength", "heart", "wits"] as const)(
    "senkt mit Tüchtigkeit nur den %s-Schwellenwert",
    (attribute) => {
      const sheet = applyInitialVirtue(character.sheet, {
        id: "prowess",
        attribute,
      });
      for (const key of ["strength", "heart", "wits"] as const)
        expect(getSheetAttributeTargetNumber(sheet, key)).toBe(
          20 - sheet[key] - (key === attribute ? 1 : 0),
        );
      expect(sheet[attribute]).toBe(character.sheet[attribute]);
      expect(sheet.endurance).toBe(character.sheet.endurance);
      expect(sheet.hope).toBe(character.sheet.hope);
    },
  );
  it.each([
    {},
    { id: "unknown" },
    { id: "mastery", skills: [] },
    { id: "mastery", skills: ["Wissen", "Wissen"] },
    { id: "mastery", skills: ["Wissen", "Fliegen"] },
    { id: "prowess", attribute: "hope" },
    { id: "confidence", hope: 99 },
  ])("weist ungültige Auswahl %j vollständig zurück", (value) => {
    expect(isInitialVirtue(value)).toBe(false);
    expect(() =>
      validateCharacter({
        ...character,
        sheet: { ...character.sheet, initialVirtue: value },
      }),
    ).toThrow("initialVirtue");
  });
  it.each([1, 2, 3, 4])(
    "übernimmt v%i ohne Vorteil oder Maximalwertänderung",
    (version) => {
      const data = JSON.parse(serializeCharacters([character]));
      data.version = version;
      const [hero] = parseCharacters(JSON.stringify(data));
      expect(hero.sheet).toEqual(character.sheet);
      expect(hero.sheet.initialVirtue).toBeUndefined();
    },
  );
  it.each([0, 7, 1.5])(
    "verhindert ungültige Weisheit/Tapferkeit %s",
    (value) => {
      for (const key of ["wisdom", "valour"])
        expect(() =>
          validateCharacter({
            ...character,
            sheet: { ...character.sheet, [key]: value },
          }),
        ).toThrow(key);
    },
  );
});
