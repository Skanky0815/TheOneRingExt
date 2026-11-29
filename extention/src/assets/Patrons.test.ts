import { describe, expect, it } from "vitest";
import { findPatron, PATRONS, startingFellowship } from "./Patrons";
import { Callings } from "./Callings";

describe("Gönnertabelle aus dem bereitgestellten GRW-Foto", () => {
  it.each([
    [
      "balin",
      1,
      ["Befehlshaber", "Streiter"],
      ["Ein Gefährtenpunkt", "Angriffswurf"],
    ],
    [
      "bilbo",
      2,
      ["Schatzsucher", "Gelehrter"],
      ["Bilbo", "Gefährtenwert um 1"],
    ],
    [
      "cirdan",
      1,
      ["Bote", "Gelehrter"],
      ["1 Gefährtenpunkt", "allen Würfeln", "Gerücht"],
    ],
    [
      "gandalf",
      2,
      ["Bote", "Befehlshaber"],
      ["Ein Gefährtenpunkt", "Schattenprobe"],
    ],
    ["gilraen", 0, ["Streiter", "Hüter"], ["Arnor", "Grenzlanden", "Gerücht"]],
    [
      "bombadil",
      2,
      ["Hüter", "Schatzsucher"],
      ["In Toms Land", "alle Gefährtenpunkte", "Eingreifen"],
    ],
  ] as const)(
    "bewahrt Bonus und Bedingungen für %s",
    (id, bonus, callings, conditions) => {
      const patron = findPatron(id)!;
      expect(patron.bonus).toBe(bonus);
      expect(patron.preferredCallings).toEqual(callings);
      expect(patron.goal.length).toBeGreaterThan(20);
      for (const condition of conditions)
        expect(patron.effect).toContain(condition);
      expect(startingFellowship(4, id)).toBe(4 + bonus);
      for (const calling of callings)
        expect(Callings.some((item) => item.name === calling)).toBe(true);
    },
  );
  it("behält bestehende Namen und IDs auffindbar", () => {
    expect(PATRONS).toHaveLength(6);
    for (const patron of PATRONS) {
      for (const alias of [patron.id, patron.name, ...patron.aliases]) {
        expect(findPatron(alias)).toBe(patron);
      }
    }
  });
});
