import { describe, expect, it } from "vitest";
import { experienceCost, experienceSpent } from "./experienceCosts";

describe("Bisherige Erfahrung: fotografierte GRW-Tabelle S. 46", () => {
  it.each([
    [0, 1, 1],
    [1, 2, 2],
    [2, 3, 3],
    [3, 4, 5],
  ])("Fertigkeit %i -> %i kostet %i", (from, to, cost) => {
    expect(experienceCost(from, to, "skill")).toBe(cost);
    expect(experienceCost(to, from, "skill")).toBe(-cost);
  });
  it.each([
    [0, 1, 2],
    [1, 2, 4],
    [2, 3, 6],
  ])("Kampffähigkeit %i -> %i kostet %i", (from, to, cost) => {
    expect(experienceCost(from, to, "combat")).toBe(cost);
    expect(experienceCost(to, from, "combat")).toBe(-cost);
  });
  it("berechnet das Buchbeispiel Wissen 1 -> 4 mit genau zehn Punkten", () => {
    expect(experienceCost(1, 4, "skill")).toBe(10);
    expect(experienceCost(0, 4, "skill")).toBe(11);
    expect(experienceCost(2, 4, "skill")).toBe(8);
    expect(experienceCost(0, 3, "combat")).toBe(12);
  });
  it.each([-1, 1.5, NaN, Infinity, 5, 6])(
    "verhindert ungültigen Fertigkeitsrang %s",
    (rank) => {
      expect(experienceCost(0, rank, "skill")).toBe(Infinity);
      expect(experienceCost(rank, 0, "skill")).toBe(Infinity);
    },
  );
  it("erlaubt Kampffähigkeiten nur bis Rang 3 und bewahrt Startwerte", () => {
    const base = { skills: { Wissen: 1 }, combatCapabilities: { Bögen: 2 } };
    expect(experienceCost(0, 4, "combat")).toBe(Infinity);
    expect(
      experienceSpent(base, {
        skills: { Wissen: 4 },
        combatCapabilities: { Bögen: 2 },
      }),
    ).toBe(10);
    expect(
      experienceSpent(base, {
        skills: { Wissen: 0 },
        combatCapabilities: { Bögen: 2 },
      }),
    ).toBe(Infinity);
    expect(
      experienceSpent(base, {
        skills: { Wissen: 1 },
        combatCapabilities: { Bögen: 1 },
      }),
    ).toBe(Infinity);
  });
  it("rechnet auch bei wiederholter Anzeige gegen die ursprüngliche Basis", () => {
    const base = { skills: { Wissen: 1 }, combatCapabilities: { Bögen: 0 } };
    const raised = { skills: { Wissen: 4 }, combatCapabilities: { Bögen: 0 } };
    expect(experienceSpent(base, raised)).toBe(10);
    expect(experienceSpent(base, raised)).toBe(10);
    expect(experienceSpent(base, { ...raised, skills: { Wissen: 3 } })).toBe(5);
  });
});
