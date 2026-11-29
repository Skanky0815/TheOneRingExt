import { describe, expect, it } from "vitest";
import { applyCreationSources, sameStartingValues } from "./creationSources";
import { character, culture } from "../../storybook/fixtures";
import { Callings } from "../../assets/Callings";
import { PATRONS, startingFellowship } from "../../assets/Patrons";

describe("Herkunft der Erstellungsdaten", () => {
  it("ersetzt die Berufungsquelle ohne gekaufte Fertigkeitswerte oder kulturelle Bevorzugung zu verlieren", () => {
    const source = {
      ...character.sheet,
      skills: {
        ...character.sheet.skills,
        strength: character.sheet.skills.strength.map((skill) => ({
          ...skill,
          value: 4,
        })),
      },
    };
    const first = applyCreationSources(
      source,
      culture,
      ["Ehrenhaft", "Ehrlich"],
      Callings[0],
      ["Ermutigen", "Kriegskunst"],
      "Jagen",
    );
    const second = applyCreationSources(
      first,
      culture,
      ["Ehrenhaft", "Ehrlich"],
      Callings[1],
      ["Auftreten", "Musizieren"],
      "Jagen",
    );
    expect(second.features).toEqual([
      "Ehrenhaft",
      "Ehrlich",
      Callings[1].distinctiveFeature.name,
    ]);
    expect(second.features).not.toContain(Callings[0].distinctiveFeature.name);
    expect(
      second.skills.heart.find((skill) => skill.name === "Ermutigen")?.favorite,
    ).toBe(false);
    expect(
      second.skills.heart.find((skill) => skill.name === "Auftreten")?.favorite,
    ).toBe(true);
    expect(
      second.skills.strength.find((skill) => skill.name === "Jagen")?.favorite,
    ).toBe(true);
    expect(second.skills.strength.every((skill) => skill.value === 4)).toBe(
      true,
    );
    expect(
      applyCreationSources(
        second,
        culture,
        ["Ehrenhaft", "Ehrlich"],
        Callings[1],
        ["Auftreten", "Musizieren"],
        "Jagen",
      ),
    ).toEqual(second);
  });
  it("entfernt alte Kulturmerkmale, behält ein von beiden Quellen verliehenes Merkmal genau einmal", () => {
    const first = applyCreationSources(
      character.sheet,
      culture,
      [Callings[0].distinctiveFeature.name, "Ehrlich"],
      Callings[0],
      [],
    );
    expect(first.features).toEqual([
      Callings[0].distinctiveFeature.name,
      "Ehrlich",
    ]);
    const second = applyCreationSources(
      first,
      culture,
      ["Flink", "Groß"],
      Callings[0],
      [],
    );
    expect(second.features).toEqual([
      "Flink",
      "Groß",
      Callings[0].distinctiveFeature.name,
    ]);
    expect(first.features).toEqual([
      Callings[0].distinctiveFeature.name,
      "Ehrlich",
    ]);
  });
  it("erkennt dieselben Startwerte unabhängig von der Auswahlreihenfolge", () => {
    const left = {
      skills: { A: 1, B: 2 },
      combatCapabilities: { Bögen: 1, Schwerter: 2 },
    };
    const right = {
      skills: { B: 2, A: 1 },
      combatCapabilities: { Schwerter: 2, Bögen: 1 },
    };
    expect(sameStartingValues(left, right)).toBe(true);
    expect(
      sameStartingValues(left, {
        ...right,
        combatCapabilities: { Schwerter: 1, Bögen: 2 },
      }),
    ).toBe(false);
  });
});

describe("vorläufig freigegebene Gönnerboni", () => {
  it.each(PATRONS)("addiert $name einmalig zum Gruppenwert", (patron) => {
    expect(startingFellowship(4, patron.id)).toBe(4 + patron.bonus);
    expect(startingFellowship(4, patron.id)).toBe(4 + patron.bonus);
  });
  it.each([-1, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER])(
    "weist ungültigen Gruppenwert %s ab",
    (value) => {
      expect(() => startingFellowship(value, "bilbo")).toThrow();
    },
  );
  it("weist unbekannte Gönner ab", () =>
    expect(() => startingFellowship(4, "unbekannt")).toThrow());
});
