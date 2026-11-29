import { describe, expect, it } from "vitest";
import { Cultures, type Culture } from "../../assets/Cultuers";
import { cultureProblems } from "./validateCulture";

const complete = Cultures.find(
  (culture) => culture.name === "Waldläufer des Nordens",
)!;

describe("Vollständigkeit der Kulturdaten", () => {
  it("akzeptiert die vorhandenen Waldläufer-Daten ohne sie zu verändern", () => {
    const before = structuredClone(complete);
    expect(cultureProblems(complete)).toEqual([]);
    expect(complete).toEqual(before);
  });

  it("akzeptiert die anhand der Fotos vervollständigten Bardinger", () => {
    expect(
      cultureProblems(
        Cultures.find((culture) => culture.name === "Bardinger")!,
      ),
    ).toEqual([]);
  });
  it("weist ungültige kulturelle Fertigkeitsoptionen zurück", () => {
    expect(
      cultureProblems({ ...complete, favoriteSkillOptions: [] }),
    ).toContain("Bevorzugte Fertigkeitsauswahl");
    expect(
      cultureProblems({
        ...complete,
        favoriteSkillOptions: ["Athletik", "Athletik"],
      }),
    ).toContain("Bevorzugte Fertigkeitsauswahl");
  });

  it.each([
    [
      "Gabe ohne Namen",
      (c: Culture) => {
        c.culturalBlessing[0].name = " ";
      },
    ],
    [
      "fehlende Attributreihe",
      (c: Culture) => {
        c.attributeTables.pop();
      },
    ],
    [
      "ungültiges Attribut",
      (c: Culture) => {
        c.attributeTables[0].strength = NaN;
      },
    ],
    [
      "ungültige abgeleitete Werte",
      (c: Culture) => {
        c.derivedStats.hope = -1;
      },
    ],
    [
      "ungültiger Bonus",
      (c: Culture) => {
        c.attributeBonus = 0.5;
      },
    ],
    [
      "fehlende Fertigkeit",
      (c: Culture) => {
        c.skills.heart.pop();
      },
    ],
    [
      "doppelte Fertigkeit",
      (c: Culture) => {
        c.skills.wits[0] = c.skills.wits[1];
      },
    ],
    [
      "falsche Fertigkeitsgruppe",
      (c: Culture) => {
        c.skills.strength[0] = c.skills.heart[0];
      },
    ],
    [
      "ungültiger Rang",
      (c: Culture) => {
        c.skills.strength[0].value = 1.5;
      },
    ],
    [
      "leere Kampfauswahl",
      (c: Culture) => {
        c.combatProficiencies[0].allowedTypes = [];
      },
    ],
    [
      "zu wenige Merkmale",
      (c: Culture) => {
        c.distinctiveFeatures.features = [];
      },
    ],
    [
      "doppelte Merkmale",
      (c: Culture) => {
        c.distinctiveFeatures.features[0] = c.distinctiveFeatures.features[1];
      },
    ],
  ] as const)("sperrt %s", (_, change) => {
    const culture = structuredClone(complete);
    change(culture);
    expect(cultureProblems(culture).length).toBeGreaterThan(0);
  });

  it("behandelt ganz fehlende Bereiche ohne Absturz", () => {
    expect(cultureProblems({ name: "Testkultur" } as Culture)).toHaveLength(8);
  });
});
