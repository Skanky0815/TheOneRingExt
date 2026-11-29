import { describe, expect, it } from "vitest";
import { findMonster, MONSTERS } from "./catalog";

describe("Ork-Profile aus den Nutzerfotos", () => {
  it.each([
    ["goblin-archer", 2, 8, 1, 2, null, 1],
    ["orc-soldier", 3, 12, 1, 3, 1, 2],
    ["orc-guard", 4, 16, 1, 4, 2, 3],
    ["orc-chieftain", 5, 20, 1, 5, 3, 3],
    ["great-orc-bodyguard", 6, 24, 2, 6, 2, 3],
    ["great-orc-chieftain", 7, 48, 2, 7, 3, 4],
  ])(
    "erhält die Werte von %s",
    (id, attribute, endurance, might, hate, parry, armour) => {
      expect(findMonster(id)?.stats).toEqual({
        attribute,
        endurance,
        might,
        hate,
        parry,
        armour,
      });
    },
  );
  it("hält Bilder und IDs eindeutig und berücksichtigt die gemeinsamen Fähigkeiten", () => {
    expect(MONSTERS).toHaveLength(10);
    expect(new Set(MONSTERS.map(({ id }) => id)).size).toBe(MONSTERS.length);
    expect(new Set(MONSTERS.map(({ token }) => token)).size).toBe(
      MONSTERS.length,
    );
    expect(new Set(MONSTERS.map(({ ambience }) => ambience)).size).toBe(
      MONSTERS.length,
    );
    for (const monster of MONSTERS.filter(({ type }) => type === "Ork")) {
      expect(
        monster.abilities.find(({ name }) => name === "Hasst das Sonnenlicht"),
      ).toBeDefined();
      expect(
        monster.abilities
          .filter(({ optional }) => optional)
          .map(({ name }) => name),
      ).toEqual(["Abscheu (Ziel)"]);
      expect(monster.ambienceAlt).toContain(monster.name);
    }
  });
  it("vermischt die typischen Fähigkeiten der Varianten nicht", () => {
    const abilities = (id: string) =>
      findMonster(id)!
        .abilities.filter(
          ({ optional, name }) => !optional && name !== "Hasst das Sonnenlicht",
        )
        .map(({ name }) => name);
    expect(abilities("goblin-archer")).toEqual(["Feigheit", "Orkgift"]);
    expect(abilities("orc-guard")).toEqual([]);
    expect(abilities("orc-chieftain")).toEqual([
      "Großer Sprung",
      "Schlangengleiche Schnelligkeit",
      "Siegesgebrüll",
    ]);
    expect(abilities("great-orc-bodyguard")).toEqual([
      "Abscheuliche Zähigkeit",
    ]);
    expect(abilities("great-orc-chieftain")).toEqual([
      "Entsetzliche Stärke",
      "Schlangengleiche Schnelligkeit",
      "Siegesgebrüll",
    ]);
    expect(
      findMonster("goblin-archer")!.abilities.find(
        ({ name }) => name === "Orkgift",
      )!.description,
    ).toContain("Seite 134");
  });
  it.each([
    [
      "goblin-archer",
      [
        ["Hornbogen", 3, "3/14", "Durchstoßen"],
        ["Schartiges Messer", 2, "2/14", undefined],
      ],
    ],
    [
      "orc-guard",
      [
        ["Krummsäbel", 3, "3/16", undefined],
        ["Speer", 3, "3/14", "Durchstoßen"],
      ],
    ],
    [
      "orc-chieftain",
      [
        ["Krummsäbel", 3, "3/16", undefined],
        ["Speer", 3, "3/14", "Durchstoßen"],
      ],
    ],
    [
      "great-orc-bodyguard",
      [
        ["Ork-Axt", 3, "5/18", "Schild zertrümmern"],
        ["Breitkopfspeer", 3, "5/16", "Durchstoßen"],
      ],
    ],
    [
      "great-orc-chieftain",
      [
        ["Schwerer Krummsäbel", 3, "5/18", "Schild zertrümmern"],
        ["Breitkopfspeer", 3, "5/16", "Durchstoßen"],
      ],
    ],
  ])("erhält Waffenwerte und Ränge von %s", (id, expected) => {
    expect(
      findMonster(id)!.attacks.map(({ name, rank, values, note }) => [
        name,
        rank,
        values,
        note,
      ]),
    ).toEqual(expected);
  });
});
