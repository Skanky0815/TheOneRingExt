import { describe, expect, it } from "vitest";
import { character } from "../storybook/fixtures";
import { CombatCapabilities } from "../assets/CombatCapabilities";
import { validateCharacter } from "./validation";
import {
  parseCharacters,
  serializeCharacters,
  BACKUP_FORMAT,
} from "./transfer";

const oldBow = {
  name: "Langspeer",
  type: "Weapon" as const,
  combatCapability: CombatCapabilities.BOWS,
  damage: 5,
  injury: 18,
  load: 4,
  sharp: true,
  image: "alte-bogen-url.png",
  description: "Fernkampfwaffe",
};
const legacy = {
  ...character,
  sheet: {
    ...character.sheet,
    weapons: [oldBow],
    rewards: [
      "Scharf Langspeer",
      "Tödlich Langspeer",
      "Eigener Belohnungstext",
    ],
  },
};

describe("Kompatibilität alter Waffenbezeichnungen", () => {
  it("migriert eindeutig erkennbare Großbögen und ihre Belohnungstexte ohne Werteverlust", () => {
    const before = structuredClone(legacy);
    const result = validateCharacter(legacy);
    expect(result.sheet.weapons).toEqual([
      { ...oldBow, name: "Großbogen", description: "Fernkampfwaffe, 2-händig" },
    ]);
    expect(result.sheet.rewards).toEqual([
      "Scharf Großbogen",
      "Tödlich Großbogen",
      "Eigener Belohnungstext",
    ]);
    expect(result.roomId).toBe(legacy.roomId);
    expect(legacy).toEqual(before);
    expect(validateCharacter(result)).toEqual(result);
  });

  it("erhält den echten Langspeer und rät keine mehrdeutige Belohnungszuordnung", () => {
    const spear = {
      ...oldBow,
      combatCapability: CombatCapabilities.SPEARS,
      description: "2-händig",
    };
    const result = validateCharacter({
      ...legacy,
      sheet: { ...legacy.sheet, weapons: [spear, oldBow] },
    });
    expect(result.sheet.weapons[0]).toEqual(spear);
    expect(result.sheet.weapons[1].name).toBe("Großbogen");
    expect(result.sheet.rewards).toEqual(legacy.sheet.rewards);
    expect(validateCharacter(result)).toEqual(result);
    expect(
      validateCharacter({
        ...legacy,
        sheet: { ...legacy.sheet, weapons: [spear] },
      }).sheet.weapons,
    ).toEqual([spear]);
  });

  it("ergänzt alte Standardhinweise für Bögen und Dolche, erhält aber eigene Texte", () => {
    const weapons = [
      { ...oldBow, name: "Bogen" },
      {
        ...oldBow,
        name: "Dolch",
        combatCapability: CombatCapabilities.GRAPPLE,
        description: null,
      },
      { ...oldBow, name: "Großbogen", description: "Eigener Hinweis" },
    ];
    const result = validateCharacter({
      ...legacy,
      sheet: { ...legacy.sheet, weapons },
    });
    expect(result.sheet.weapons[0].description).toBe(
      "Fernkampfwaffe, 2-händig",
    );
    expect(result.sheet.weapons[1].description).toMatch(/Pierce.*Schwert/);
    expect(result.sheet.weapons[2].description).toBe("Eigener Hinweis");
  });

  it.each([1, 2, 3])(
    "übernimmt alte v%s-Sicherungen und exportiert die korrigierten Daten",
    (version) => {
      const json = JSON.stringify({
        format: BACKUP_FORMAT,
        version,
        characters: [legacy],
      });
      const [imported] = parseCharacters(json);
      expect(imported.sheet.weapons[0]).toMatchObject({
        ...oldBow,
        name: "Großbogen",
        description: "Fernkampfwaffe, 2-händig",
      });
      const exported = JSON.parse(serializeCharacters([imported]));
      expect(exported.version).toBe(4);
      expect(exported.characters[0].sheet.weapons[0].name).toBe("Großbogen");
      expect(exported.characters[0].roomId).toBeNull();
      expect(parseCharacters(JSON.stringify(exported))).toEqual([
        { ...imported, roomId: null },
      ]);
    },
  );

  it("führt die Korrektur erst nach vollständiger Strukturprüfung aus", () => {
    expect(() =>
      validateCharacter({
        ...legacy,
        sheet: { ...legacy.sheet, weapons: [{ ...oldBow, damage: -1 }] },
      }),
    ).toThrow("damage");
  });
});
