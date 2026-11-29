import { describe, expect, it } from "vitest";
import { character } from "../../storybook/fixtures";
import {
  buildSkillRollPlan,
  defaultRollSelection,
  inspirationSources,
  isShadowIllFavoured,
} from "./rollPlan";
import type { Skill } from "../context/CharacterSheetContext";
const skill: Skill = { name: "Athletik", value: 2, favorite: true };
const defaults = defaultRollSelection(skill, character);
const build = (patch: Partial<typeof defaults> = {}) =>
  buildSkillRollPlan(character, skill, 15, { ...defaults, ...patch });

describe("Würfelplan", () => {
  it("berücksichtigt Fertigkeit und Gegenstand nur einmal", () => {
    const plan = build();
    expect(plan).toMatchObject({
      mode: "favoured",
      featDice: { count: 2, keep: "best" },
      successDice: 3,
      hopeCost: 0,
    });
    const multiple = {
      ...character,
      sheet: {
        ...character.sheet,
        items: [
          ...character.sheet.items,
          { name: "Zweites Seil", skill: skill.name },
        ],
      },
    };
    expect(buildSkillRollPlan(multiple, skill, 15, defaults).successDice).toBe(
      3,
    );
    expect(build({ item: false }).successDice).toBe(2);
  });
  it.each([
    [false, false, 3, 0],
    [true, false, 4, 1],
    [true, true, 5, 1],
  ] as const)(
    "Hoffnung %s, Inspiration %s: %i Würfel für %i Hoffnung",
    (hope, inspired, successDice, hopeCost) => {
      expect(build({ hope, inspired })).toMatchObject({
        successDice,
        hopeCost,
      });
    },
  );
  it("rechnet genau einen Unterstützer mit eigenen Hoffnungskosten", () => {
    expect(build({ support: true })).toMatchObject({
      successDice: 4,
      hopeCost: 0,
      supportHopeCost: 1,
    });
    expect(build({ support: true, hope: true, inspired: true })).toMatchObject({
      successDice: 6,
      hopeCost: 1,
      supportHopeCost: 1,
    });
  });
  it.each([
    ["normal", 1, "single"],
    ["favoured", 2, "best"],
    ["illFavoured", 2, "worst"],
    ["both", 1, "single"],
  ] as const)("Modus %s verändert nur Heldenwürfel", (mode, count, keep) => {
    const plan = build({ mode });
    expect(plan.featDice).toEqual({ count, keep });
    expect(plan.successDice).toBe(3);
  });
  it("erlaubt situative Würfel ohne Begründung und begrenzt auf null", () => {
    const plan = build({ adjustment: -10 });
    expect(plan.successDice).toBe(0);
    expect(build({ adjustment: 1 }).successDice).toBe(4);
    expect(() => build({ adjustment: 0.5 })).toThrow("ganze Zahlen");
  });
  it("zeigt Merkmale und Volk aus dem Bogen als Hinweise für Inspiration", () => {
    const sources = inspirationSources(character);
    expect(sources).toContainEqual({
      id: `culture:${character.sheet.culture}`,
      label: `Volk: ${character.sheet.culture}`,
    });
    expect(
      sources.some(
        (source) => source.id === `feature:${character.sheet.features[0]}`,
      ),
    ).toBe(true);
  });
  it("weist fehlende Ressourcen und unzulässige Bonusquellen ab", () => {
    expect(() => build({ inspired: true })).toThrow("nicht allein");
    const empty = {
      ...character,
      sheet: {
        ...character.sheet,
        items: [],
        currentStats: { ...character.sheet.currentStats, hope: 0 },
      },
    };
    expect(() => buildSkillRollPlan(empty, skill, 15, defaults)).toThrow(
      "Gegenstand",
    );
    expect(() =>
      buildSkillRollPlan(empty, skill, 15, {
        ...defaults,
        item: false,
        hope: true,
      }),
    ).toThrow("Hoffnung");
  });
  it("hält Zustände vor Hoffnungseinsatz im Plan fest und verändert den Helden nicht", () => {
    const hero = {
      ...character,
      sheet: {
        ...character.sheet,
        currentStats: {
          ...character.sheet.currentStats,
          hope: 1,
          shadow: 0,
          endurance: 0,
        },
      },
    };
    expect(
      buildSkillRollPlan(hero, skill, 15, { ...defaults, hope: true })
        .conditions,
    ).toEqual({ weary: true, miserable: false });
    expect(hero.sheet.currentStats.hope).toBe(1);
  });
});

describe("Schatten und Benachteiligung nach GRW S. 20", () => {
  it.each([
    [9, "normal", "normal"],
    [10, "normal", "illFavoured"],
    [11, "normal", "illFavoured"],
    [10, "favoured", "normal"],
    [10, "illFavoured", "illFavoured"],
    [10, "both", "normal"],
  ] as const)(
    "Schatten %i und Modus %s ergeben %s",
    (shadow, mode, expected) => {
      const hero = {
        ...character,
        sheet: {
          ...character.sheet,
          hope: 10,
          currentStats: { ...character.sheet.currentStats, hope: 5, shadow },
        },
      };
      const before = JSON.stringify(hero);
      const plan = buildSkillRollPlan(hero, skill, 15, { ...defaults, mode });
      expect(plan.mode).toBe(expected);
      expect(plan.featDice).toEqual(
        expected === "normal"
          ? { count: 1, keep: "single" }
          : { count: 2, keep: "worst" },
      );
      expect(plan.conditions.miserable).toBe(true);
      expect(isShadowIllFavoured(hero)).toBe(shadow >= 10);
      expect(plan.selection.mode).toBe(mode);
      expect(JSON.stringify(hero)).toBe(before);
    },
  );
  it("verwendet die maximale Hoffnung einschließlich Vorteil statt der aktuellen Hoffnung", () => {
    const hero = {
      ...character,
      sheet: {
        ...character.sheet,
        hope: 12,
        currentStats: { ...character.sheet.currentStats, hope: 1, shadow: 10 },
      },
    };
    const plan = buildSkillRollPlan(hero, skill, 15, {
      ...defaults,
      mode: "normal",
    });
    expect(plan.conditions.miserable).toBe(true);
    expect(plan.mode).toBe("normal");
  });
});
