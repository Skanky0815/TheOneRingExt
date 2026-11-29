import { describe, expect, it } from "vitest";
import {
  TROLLS,
  CAVE_TROLL_PROWLER,
  GREAT_CAVE_TROLL,
  STONE_TROLL_CHIEF,
  STONE_TROLL_ROBBER,
} from "./trolls";
import { findMonster } from "./catalog";

describe("Troll-Profile aus den drei Nutzerfotos", () => {
  it.each([
    ["great-cave-troll", 10, 80, 10],
    ["cave-troll-prowler", 6, 50, 6],
    ["stone-troll-robber", 8, 60, 8],
    ["stone-troll-chief", 9, 70, 9],
  ])("übernimmt die Werte von %s", (id, attribute, endurance, hate) => {
    const monster = findMonster(id)!;
    expect(monster.type).toBe("Troll");
    expect(monster.stats).toEqual({
      attribute,
      endurance,
      hate,
      might: 2,
      parry: null,
      armour: 3,
    });
    expect(monster.ambienceAlt).toContain(monster.name);
  });

  it("übernimmt Rang, Waffenwerte und besondere Angriffe", () => {
    expect(GREAT_CAVE_TROLL.attacks).toEqual([
      { name: "Zerquetschen", rank: 3, values: "6/12", note: "Ergreifen" },
      { name: "Biss", rank: 2, values: "6/14", note: "Durchstoßen" },
    ]);
    expect(CAVE_TROLL_PROWLER.attacks).toEqual([
      { name: "Keule", rank: 3, values: "6/16", note: "Schild zertrümmern" },
      { name: "Biss", rank: 2, values: "6/14", note: "Durchstoßen" },
    ]);
    for (const troll of [STONE_TROLL_CHIEF, STONE_TROLL_ROBBER])
      expect(troll.attacks).toEqual([
        { name: "Keule", rank: 3, values: "6/16", note: "Schild zertrümmern" },
        { name: "Zerquetschen", rank: 2, values: "6/12", note: "Ergreifen" },
      ]);
  });

  it("unterscheidet gemeinsame Fähigkeiten, Höhlen- und Steintrolle", () => {
    for (const troll of TROLLS) {
      expect(troll.abilities.map(({ name }) => name)).toEqual(
        expect.arrayContaining(["Abscheuliche Zähigkeit", "Begriffsstutzig"]),
      );
      expect(troll.abilities.map(({ name }) => name)).not.toContain(
        "Hasst das Sonnenlicht",
      );
      expect(
        troll.abilities.find(({ name }) => name === "Begriffsstutzig")
          ?.description,
      ).toContain("Rätseln-Probe");
    }
    for (const troll of [GREAT_CAVE_TROLL, CAVE_TROLL_PROWLER]) {
      expect(troll.abilities.map(({ name }) => name)).not.toContain(
        "Versteinert im Sonnenlicht",
      );
      expect(
        troll.abilities.find(({ name }) => name === "Dicke Haut")?.description,
      ).toContain("2W");
    }
    for (const troll of [STONE_TROLL_ROBBER, STONE_TROLL_CHIEF]) {
      expect(troll.abilities.map(({ name }) => name)).toEqual(
        expect.arrayContaining([
          "Abscheu (Zwerge)",
          "Versteinert im Sonnenlicht",
          "Entsetzliche Stärke",
        ]),
      );
      expect(
        troll.abilities.find(({ name }) => name === "Abscheu (Zwerge)")
          ?.optional,
      ).not.toBe(true);
    }
    expect(
      GREAT_CAVE_TROLL.abilities.find(({ name }) => name === "Furcht einflößen")
        ?.description,
    ).toContain("die die Schattenprobe bestehen");
    const cry = STONE_TROLL_CHIEF.abilities.find(
      ({ name }) => name === "Siegesgebrüll",
    )!.description;
    expect(cry).toContain("jedem anderen am Kampf beteiligten Troll");
    expect(cry).not.toContain("Ork");
  });
});
