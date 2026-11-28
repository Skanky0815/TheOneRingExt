import { describe, expect, it } from "vitest";
import { randomFace, rollNativeDice, MAX_SUCCESS_DICE } from "./nativeDice";
import { buildSkillRollPlan, defaultRollSelection } from "./rollPlan";
import { character } from "../../storybook/fixtures";
import { evaluateRoll } from "./evaluateRoll";

const skill = { name: "Athletik" as const, value: 2, favorite: true };
const plan = buildSkillRollPlan(character, skill, 14, {
  ...defaultRollSelection(skill, character),
  item: false,
});

describe("Eigene Zufallswürfel", () => {
  it.each(Array.from({ length: 12 }, (_, i) => i))(
    "liefert die W12-Seite für Zufallswert %i",
    (value) => {
      const dice = rollNativeDice(
        { ...plan, featDice: { count: 1, keep: "single" }, successDice: 0 },
        () => value,
      );
      expect(dice.featDice).toEqual([
        value === 10 ? "eye" : value === 11 ? "gandalf" : value + 1,
      ]);
    },
  );
  it.each([0, 1, 2, 3, 4, 5])(
    "liefert die W6-Seite für Zufallswert %i",
    (value) => {
      expect(randomFace(6, () => value)).toBe(value + 1);
    },
  );
  it("verwirft den verzerrenden Rest der 32-Bit-Verteilung", () => {
    const values = [0xffffffff, 0xfffffffe, 7];
    expect(randomFace(6, () => values.shift()!)).toBe(2);
    expect(values).toHaveLength(0);
  });
  it.each([NaN, -1, 0x1_0000_0000, 0.5])(
    "weist ungültige Zufallswerte %s zurück",
    (value) => {
      expect(() => randomFace(6, () => value)).toThrow("Zufallsquelle");
    },
  );
  it("beendet eine defekte Zufallsquelle und akzeptiert keine unbekannten Würfel", () => {
    expect(() => randomFace(6, () => 0xffffffff)).toThrow("keinen Wurf");
    expect(() => randomFace(20)).toThrow("Würfeltyp");
    expect(() =>
      rollNativeDice(plan, () => {
        throw new Error("Unavailable");
      }),
    ).toThrow("nicht verfügbar");
  });
  it("erzeugt jeden Würfel genau einmal und wertet denselben Datensatz aus", () => {
    const values = [10, 11, 5, 2],
      before = structuredClone(plan);
    const dice = rollNativeDice(plan, () => values.shift()!);
    expect(values).toHaveLength(0);
    expect(dice).toEqual({ featDice: ["eye", "gandalf"], successDice: [6, 3] });
    expect(evaluateRoll(plan, dice)).toMatchObject({
      successful: true,
      chosenFeatIndex: 1,
      successIcons: 1,
    });
    expect(plan).toEqual(before);
  });
  it("begrenzt nur die technische Würfelanzahl", () => {
    expect(
      rollNativeDice({ ...plan, successDice: 0 }, () => 0).successDice,
    ).toEqual([]);
    expect(
      rollNativeDice({ ...plan, successDice: MAX_SUCCESS_DICE }, () => 0)
        .successDice,
    ).toHaveLength(MAX_SUCCESS_DICE);
    for (const count of [-1, 0.5, MAX_SUCCESS_DICE + 1])
      expect(() => rollNativeDice({ ...plan, successDice: count })).toThrow(
        "bis zu",
      );
  });
});
