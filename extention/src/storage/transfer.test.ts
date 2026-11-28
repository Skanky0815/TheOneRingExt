import { describe, expect, it } from "vitest";
import { character } from "../storybook/fixtures";
import { parseCharacters, serializeCharacters } from "./transfer";

describe("JSON-Sicherungen", () => {
  it("überträgt den vollständigen Bogen, aber keine Raumzuordnung", () => {
    const imported = parseCharacters(serializeCharacters([character]));
    expect(imported).toEqual([{ ...character, roomId: null }]);
    expect(character.roomId).toBe("storybook-room");
  });
  it.each([
    "{",
    "[]",
    "null",
    '{"format":"other","version":1,"characters":[]}',
    '{"format":"the-one-ring.characters","version":99,"characters":[]}',
  ])("weist ungültiges oder unbekanntes Format zurück: %s", (value) => {
    expect(() => parseCharacters(value)).toThrow();
  });
  it("validiert alle Bögen vor dem Import", () => {
    const backup = JSON.parse(serializeCharacters([character, character]));
    backup.characters[1].sheet.heart = -1;
    expect(() => parseCharacters(JSON.stringify(backup))).toThrow("heart");
  });
  it("weist fehlende Pflichtfelder und falsche Fertigkeiten zurück", () => {
    const backup = JSON.parse(serializeCharacters([character]));
    delete backup.characters[0].sheet.weapons;
    expect(() => parseCharacters(JSON.stringify(backup))).toThrow("weapons");
    backup.characters[0] = structuredClone(character);
    backup.characters[0].sheet.skills.strength[0].name = "Unbekannt";
    expect(() => parseCharacters(JSON.stringify(backup))).toThrow("name");
  });
  it("weist leere Namen und ungültige Waffenwerte zurück", () => {
    expect(() => serializeCharacters([{ ...character, name: " " }])).toThrow();
    const invalid = structuredClone(character);
    invalid.sheet.weapons[0].load = Number.POSITIVE_INFINITY;
    expect(() => serializeCharacters([invalid])).toThrow();
  });
  it("behält nur definierte Charakterfelder und übernimmt keine Spieler-ID", () => {
    const backup = JSON.parse(serializeCharacters([character]));
    backup.characters[0].playerId = "fremder-spieler";
    expect(parseCharacters(JSON.stringify(backup))[0]).not.toHaveProperty(
      "playerId",
    );
  });
});
