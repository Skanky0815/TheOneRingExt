import { describe, expect, it, vi } from "vitest";
import { character } from "../../storybook/fixtures";
import {
  buildSkillRollPlan,
  defaultRollSelection,
  magicalSuccessProblem,
} from "./rollPlan";
import { describeRoll, evaluateRoll } from "./evaluateRoll";
import { rollNativeDice } from "./nativeDice";
import {
  parsePublicRoll,
  parseLocalRoll,
  type PresentedRoll,
} from "./rollProtocol";

const elf = {
  ...character,
  sheet: {
    ...character.sheet,
    culture: "Elben aus Lindon",
    hope: 12,
    items: [],
    currentStats: { ...character.sheet.currentStats, hope: 3, shadow: 1 },
  },
};
const skill = { name: "Athletik" as const, value: 2, favorite: true };
const selection = { ...defaultRollSelection(skill, elf), magical: true };
const build = (patch: Partial<typeof selection> = {}) =>
  buildSkillRollPlan(elf, skill, 999, { ...selection, ...patch });

describe("Magische Erfolge: Elbengeschick und GRW S. 21", () => {
  it.each([
    [false, false, 1, 2],
    [true, false, 2, 3],
    [true, true, 2, 4],
  ] as const)(
    "Hoffnungsbonus %s und Inspiration %s kosten insgesamt %i Hoffnung",
    (hope, inspired, hopeCost, successDice) => {
      expect(build({ hope, inspired })).toMatchObject({
        magical: true,
        hopeCost,
        successDice,
        featDice: { count: 0, keep: "none" },
      });
    },
  );
  it("erlaubt nur eine bekannte anwendbare Gabe und den Zustand vor den Kosten", () => {
    expect(magicalSuccessProblem(elf)).toBeNull();
    const before = JSON.stringify(elf);
    build();
    expect(JSON.stringify(elf)).toBe(before);
    const other = {
      ...elf,
      sheet: { ...elf.sheet, culture: "Bardinger", blessing: "Elbengeschick" },
    };
    expect(() => buildSkillRollPlan(other, skill, 15, selection)).toThrow(
      "Keine anwendbare Gabe",
    );
    for (const hope of [0, 1]) {
      const miserable = {
        ...elf,
        sheet: {
          ...elf.sheet,
          currentStats: { ...elf.sheet.currentStats, hope },
        },
      };
      expect(() => buildSkillRollPlan(miserable, skill, 15, selection)).toThrow(
        "Verzweifelt",
      );
    }
    const lastHope = {
      ...elf,
      sheet: {
        ...elf.sheet,
        currentStats: { ...elf.sheet.currentStats, hope: 1, shadow: 0 },
      },
    };
    expect(buildSkillRollPlan(lastHope, skill, 15, selection).hopeCost).toBe(1);
    expect(() =>
      buildSkillRollPlan(lastHope, skill, 15, { ...selection, hope: true }),
    ).toThrow("2 Punkte Hoffnung");
  });
  it.each(["normal", "favoured", "illFavoured", "both"] as const)(
    "wirft auch im Modus %s keinen Heldenwürfel",
    (mode) => {
      expect(build({ mode }).featDice).toEqual({ count: 0, keep: "none" });
    },
  );
  it("verrechnet Unterstützung und situative Würfel, ohne magische Kosten als Bonuswürfel zu zählen", () => {
    expect(build({ support: true, adjustment: -1 })).toMatchObject({
      successDice: 2,
      hopeCost: 1,
      supportHopeCost: 1,
    });
    expect(build({ adjustment: -100 }).successDice).toBe(0);
    expect(() => build({ inspired: true })).toThrow("nicht allein");
  });
  it.each([
    [[], "success", 0],
    [[1, 2], "success", 0],
    [[6, 1], "great", 1],
    [[6, 6], "extraordinary", 2],
    [[6, 6, 6], "extraordinary", 3],
  ] as const)(
    "bestimmt den Erfolgsgrad allein durch Erfolgszeichen: %j",
    (successDice, degree, successIcons) => {
      const plan = {
        ...build(),
        successDice: successDice.length,
        conditions: { weary: true, miserable: false },
      };
      const result = evaluateRoll(plan, {
        featDice: [],
        successDice: [...successDice],
      });
      expect(result).toMatchObject({
        successful: true,
        reason: "magical",
        featFace: null,
        chosenFeatIndex: null,
        degree,
        successIcons,
      });
      expect(describeRoll("Athletik", result)).toContain(
        "Magischer Erfolg: automatisches Gelingen",
      );
      expect(describeRoll("Athletik", result)).not.toContain("SW");
    },
  );
  it("erzeugt nur W6, auch keinen Phantomwürfel bei Rang und Würfelzahl null", () => {
    const next = vi.fn(() => 5);
    const dice = rollNativeDice(build(), next);
    expect(dice).toEqual({ featDice: [], successDice: [6, 6] });
    expect(next).toHaveBeenCalledTimes(2);
    next.mockClear();
    const empty = { ...build(), successDice: 0 };
    expect(rollNativeDice(empty, next)).toEqual({
      featDice: [],
      successDice: [],
    });
    expect(next).not.toHaveBeenCalled();
    expect(
      evaluateRoll(empty, { featDice: [], successDice: [] }).successful,
    ).toBe(true);
  });
  it("erhält den Modus in öffentlichen und privaten Würfen und verwirft widersprüchliche Pläne", () => {
    const plan = build();
    const roll: PresentedRoll = {
      version: 1,
      provider: "native",
      visibility: "everyone",
      roomId: "room",
      rollId: "magic",
      playerId: "player",
      playerName: "Held",
      label: "Athletik",
      timestamp: 1,
      plan,
      dice: { featDice: [], successDice: [6, 6] },
    };
    expect(parsePublicRoll(roll, "room")?.plan.magical).toBe(true);
    expect(
      parseLocalRoll({ ...roll, visibility: "self" }, "room")?.dice.featDice,
    ).toEqual([]);
    for (const magical of [false, undefined, "true"])
      expect(
        parsePublicRoll({ ...roll, plan: { ...plan, magical } }, "room"),
      ).toBeNull();
    expect(
      parsePublicRoll(
        {
          ...roll,
          plan: { ...plan, featDice: { count: 1, keep: "single" } },
          dice: { featDice: ["gandalf"], successDice: [6, 6] },
        },
        "room",
      ),
    ).toBeNull();
    expect(() => evaluateRoll({ ...plan, magical: false }, roll.dice)).toThrow(
      "Probenmodus",
    );
  });
});
