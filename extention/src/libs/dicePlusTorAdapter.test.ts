import { describe, expect, it } from "vitest";
import { decodeDicePlusTorRoll } from "./dicePlusTorAdapter";
import type { RollResult } from "./dicePlus";

const plan = {
  featDice: { count: 2 as const, keep: "best" as const },
  successDice: 2,
};
const response = (): RollResult => ({
  rollId: "roll",
  result: {
    totalValue: 33,
    groups: [
      {
        diceType: "d12",
        dice: [
          { value: 11, kept: true },
          { value: 12, kept: true },
        ],
        total: 23,
      },
      {
        diceType: "d6",
        dice: [
          { value: 4, kept: true },
          { value: 6, kept: true },
        ],
        total: 10,
      },
    ],
  },
});

describe("DicePlus-Einzelwürfeladapter", () => {
  it("liest die dokumentierten Gruppen und vertraut nicht auf die Gesamtsumme", () => {
    const input = response();
    input.result.totalValue = 999;
    expect(decodeDicePlusTorRoll(input, plan)).toEqual({
      featDice: ["eye", "gandalf"],
      successDice: [4, 6],
    });
  });
  it("erlaubt eine Probe ohne Erfolgswürfel", () => {
    const input = response();
    input.result.groups!.pop();
    expect(
      decodeDicePlusTorRoll(input, { ...plan, successDice: 0 }).successDice,
    ).toEqual([]);
  });
  it("weist alte Antworten ohne Einzelwürfel zurück", () => {
    expect(() =>
      decodeDicePlusTorRoll(
        { rollId: "roll", result: { totalValue: 33 } },
        plan,
      ),
    ).toThrow("keine Einzelwürfel");
  });
  it.each([
    "condensed",
    "negative",
    "foreign",
    "count",
    "dropped",
    "fraction",
    "range",
    "null",
  ])("weist %s zurück", (kind) => {
    const input = response();
    const group = input.result.groups![0];
    if (kind === "condensed") group.isCondensed = true;
    if (kind === "negative") group.isNegative = true;
    if (kind === "foreign") group.diceType = "d20";
    if (kind === "count") group.dice.pop();
    if (kind === "dropped") group.dice[0].kept = false;
    if (kind === "fraction") group.dice[0].value = 1.5;
    if (kind === "range") group.dice[0].value = 13;
    if (kind === "null")
      input.result.groups = [null] as unknown as typeof input.result.groups;
    expect(() => decodeDicePlusTorRoll(input, plan)).toThrow();
  });
});
