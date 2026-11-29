import { describe, expect, it } from "vitest";
import { evaluateRoll, describeRoll, type FeatFace } from "./evaluateRoll";
import { buildSkillRollPlan, defaultRollSelection } from "./rollPlan";
import { character } from "../../storybook/fixtures";

const skill = { name: "Athletik" as const, value: 2, favorite: false };
const base = buildSkillRollPlan(character, skill, 15, {
  ...defaultRollSelection(skill, character),
  item: false,
});
const plan = { ...base, conditions: { weary: false, miserable: false } };

describe("TOR-Regelauswertung", () => {
  it.each([
    [14, false],
    [15, true],
    [16, true],
  ] as const)("Summe %i am Schwellenwert 15", (sum, successful) => {
    expect(
      evaluateRoll(
        { ...plan, successDice: 2 },
        { featDice: [sum - 10], successDice: [5, 5] },
      ).successful,
    ).toBe(successful);
  });
  it("Gandalf gelingt ohne Erfolgswürfel und trotz beider Zustände", () => {
    expect(
      evaluateRoll(
        {
          ...plan,
          targetNumber: 999,
          successDice: 0,
          conditions: { weary: true, miserable: true },
        },
        { featDice: ["gandalf"], successDice: [] },
      ),
    ).toMatchObject({ successful: true, reason: "gandalf", degree: "success" });
  });
  it("Auge ist numerisch null und kann trotzdem gelingen", () => {
    expect(
      evaluateRoll(
        { ...plan, targetNumber: 12 },
        { featDice: ["eye"], successDice: [6, 6] },
      ),
    ).toMatchObject({
      successful: true,
      total: 12,
      degree: "extraordinary",
      successIcons: 2,
    });
  });
  it("Auge bei Verzweifelt scheitert selbst mit ausreichender Summe und Erfolgszeichen", () => {
    expect(
      evaluateRoll(
        {
          ...plan,
          targetNumber: 1,
          conditions: { weary: false, miserable: true },
        },
        { featDice: ["eye"], successDice: [6, 6] },
      ),
    ).toMatchObject({
      successful: false,
      degree: "failure",
      reason: "miserable-eye",
      successIcons: 2,
    });
  });
  it.each([1, 2, 3, 4, 5, 6])(
    "Erschöpft wertet W6-Seite %i korrekt",
    (value) => {
      const result = evaluateRoll(
        {
          ...plan,
          successDice: 1,
          conditions: { weary: true, miserable: false },
        },
        { featDice: [5], successDice: [value] },
      );
      expect(result.total).toBe(5 + (value <= 3 ? 0 : value));
      expect(result.successIcons).toBe(value === 6 ? 1 : 0);
    },
  );
  it("Erschöpft kann eine zuvor gelungene Probe scheitern lassen", () => {
    const dice = { featDice: [10], successDice: [3, 2] };
    expect(evaluateRoll(plan, dice).successful).toBe(true);
    expect(
      evaluateRoll(
        { ...plan, conditions: { weary: true, miserable: false } },
        dice,
      ),
    ).toMatchObject({ successful: false, total: 10, ignoredSuccessDice: 2 });
  });
  it.each([
    [[5, 5], "success", 0],
    [[6, 4], "great", 1],
    [[6, 6], "extraordinary", 2],
  ] as const)("Erfolgsgrad für %j", (successDice, degree, successIcons) => {
    expect(
      evaluateRoll(plan, { featDice: [10], successDice: [...successDice] }),
    ).toMatchObject({ degree, successIcons });
  });
  it("zählt mehr als zwei Erfolgszeichen ohne sie abzuschneiden", () => {
    expect(
      evaluateRoll(
        { ...plan, successDice: 3 },
        { featDice: ["gandalf"], successDice: [6, 6, 6] },
      ),
    ).toMatchObject({ degree: "extraordinary", successIcons: 3 });
  });
  it.each([
    ["eye", 10, 1, 0],
    [10, "eye", 0, 1],
    ["eye", "gandalf", 1, 0],
    ["gandalf", "eye", 0, 1],
    [5, 8, 1, 0],
    ["gandalf", 10, 0, 1],
  ] as [FeatFace, FeatFace, number, number][])(
    "Rangfolge %s / %s",
    (first, second, best, worst) => {
      for (const [keep, expected] of [
        ["best", best],
        ["worst", worst],
      ] as const) {
        const result = evaluateRoll(
          {
            ...plan,
            featDice: { count: 2, keep },
            conditions: { weary: true, miserable: true },
          },
          { featDice: [first, second], successDice: [6, 6] },
        );
        expect(result.chosenFeatIndex).toBe(expected);
        expect(result.featFace).toBe([first, second][expected]);
      }
    },
  );
  it("nur der gewählte Heldenwürfel löst die Sonderseite aus", () => {
    const dice = {
      featDice: ["gandalf", "eye"] as FeatFace[],
      successDice: [6, 6],
    };
    expect(
      evaluateRoll(
        {
          ...plan,
          featDice: { count: 2, keep: "best" },
          conditions: { weary: false, miserable: true },
        },
        dice,
      ).successful,
    ).toBe(true);
    expect(
      evaluateRoll(
        {
          ...plan,
          featDice: { count: 2, keep: "worst" },
          conditions: { weary: false, miserable: true },
        },
        dice,
      ).successful,
    ).toBe(false);
  });
  it("erhält Eingaben und erklärt die wirksamen Zustände", () => {
    const dice = { featDice: ["eye"] as FeatFace[], successDice: [3, 6] };
    const copy = structuredClone(dice);
    const result = evaluateRoll(
      { ...plan, conditions: { weary: true, miserable: true } },
      dice,
    );
    expect(dice).toEqual(copy);
    expect(describeRoll("Athletik", result)).toContain("Auge bei Verzweifelt");
    expect(describeRoll("Athletik", result)).toContain(
      "Erschöpft: 1 W6 zählen 0",
    );
  });
  it.each([0, 11, 12, 1.5, NaN])(
    "weist nicht normalisierte Heldenwürfel %s ab",
    (value) => {
      expect(() =>
        evaluateRoll(plan, { featDice: [value], successDice: [5, 5] }),
      ).toThrow();
    },
  );
  it("weist fehlende Würfel und ungültige W6 ab", () => {
    expect(() =>
      evaluateRoll(plan, { featDice: [], successDice: [5, 5] }),
    ).toThrow();
    expect(() =>
      evaluateRoll(plan, { featDice: [5], successDice: [0, 7] }),
    ).toThrow();
  });
});

it("benennt einen Erfolg mit einem Zeichen gemäß deutschem GRW als Guten Erfolg", () => {
  const result = evaluateRoll(plan, { featDice: [10], successDice: [6, 4] });
  expect(describeRoll("Athletik", result)).toContain("Guter Erfolg");
});
