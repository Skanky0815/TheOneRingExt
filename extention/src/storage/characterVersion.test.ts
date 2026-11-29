import { describe, expect, it } from "vitest";
import {
  CHARACTER_DATA_VERSION,
  characterVersionNotice,
} from "./characterVersion";
import {
  parseCharacters,
  serializeCharacters,
  BACKUP_VERSION,
} from "./transfer";
import { validateCharacter } from "./validation";
import { character } from "../storybook/fixtures";

describe("Charakter-Datenstand unabhängig vom Sicherungsformat", () => {
  it("erhält den expliziten Datenstand ohne Werte neu zu berechnen", () => {
    const hero = { ...character, dataVersion: CHARACTER_DATA_VERSION };
    const json = serializeCharacters([hero]);
    expect(JSON.parse(json).version).toBe(BACKUP_VERSION);
    expect(JSON.parse(json).characters[0].dataVersion).toBe(1);
    expect(parseCharacters(json)[0]).toEqual({ ...hero, roomId: null });
    expect(characterVersionNotice(1)).toBeNull();
  });
  it("kennzeichnet unversionierte Helden, statt sie als aktuell zu deklarieren", () => {
    const legacy = { ...character, dataVersion: undefined };
    const hero = parseCharacters(serializeCharacters([legacy]))[0];
    expect(hero).not.toHaveProperty("dataVersion");
    expect(characterVersionNotice(hero.dataVersion)).toContain(
      "Unversionierter Charakter",
    );
    expect(hero.sheet).toEqual(character.sheet);
  });
  it.each([0, 2, 99])(
    "weist inkompatiblen Datenstand %i vor einem Import zurück",
    (dataVersion) => {
      const backup = JSON.parse(serializeCharacters([character, character]));
      backup.characters[1].dataVersion = dataVersion;
      expect(() => parseCharacters(JSON.stringify(backup))).toThrow(
        `Inkompatibler Charakter-Datenstand ${dataVersion}`,
      );
      expect(() => validateCharacter({ ...character, dataVersion })).toThrow(
        "Unterstützt wird Version 1",
      );
    },
  );
  it.each(["1", null, -1.5, true, {}, Number.NaN])(
    "weist ungültigen Datenstand zurück: %j",
    (dataVersion) => {
      expect(() => validateCharacter({ ...character, dataVersion })).toThrow(
        "dataVersion",
      );
    },
  );
  it.each([1, 2, 3, 4, 5])(
    "erkennt alte Sicherungscontainer v%i getrennt von der Charakterversion",
    (version) => {
      const backup = JSON.parse(serializeCharacters([character]));
      backup.version = version;
      expect(parseCharacters(JSON.stringify(backup))[0].dataVersion).toBe(1);
    },
  );
});
