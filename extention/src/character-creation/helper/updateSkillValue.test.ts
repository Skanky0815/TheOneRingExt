import { describe, expect, it } from "vitest";
import updateSkillValue from "./updateSkillValue.ts";
import type {
  Skill,
  Skills,
} from "../../character-sheet/context/CharacterSheetContext.tsx";

const makeSkills = (): Skills => ({
  strength: [
    { name: "Athletik", value: 1, favorite: false },
    { name: "Jagen", value: 2, favorite: true },
  ],
  heart: [{ name: "Heilen", value: 0, favorite: false }],
  wits: [{ name: "Wissen", value: 3, favorite: false }],
});

const skill = (name: Skill["name"]): Skill => ({
  name,
  value: 0,
  favorite: false,
});

describe("updateSkillValue", () => {
  it("updates a strength skill value", () => {
    const result = updateSkillValue(makeSkills(), skill("Athletik"), 4);

    expect(result.strength).toContainEqual({
      name: "Athletik",
      value: 4,
      favorite: false,
    });
  });

  it("updates a heart skill value", () => {
    const result = updateSkillValue(makeSkills(), skill("Heilen"), 5);

    expect(result.heart).toContainEqual({
      name: "Heilen",
      value: 5,
      favorite: false,
    });
  });

  it("updates a wits skill value", () => {
    const result = updateSkillValue(makeSkills(), skill("Wissen"), 6);

    expect(result.wits).toContainEqual({
      name: "Wissen",
      value: 6,
      favorite: false,
    });
  });

  it("preserves the favorite flag of the updated skill", () => {
    const result = updateSkillValue(makeSkills(), skill("Jagen"), 9);

    expect(result.strength).toContainEqual({
      name: "Jagen",
      value: 9,
      favorite: true,
    });
  });

  it("leaves the other skills untouched", () => {
    const prev = makeSkills();

    const result = updateSkillValue(prev, skill("Athletik"), 4);

    expect(result.heart).toEqual(prev.heart);
    expect(result.wits).toEqual(prev.wits);
    expect(result.strength).toContainEqual({
      name: "Jagen",
      value: 2,
      favorite: true,
    });
  });

  it("returns the skills unchanged when the skill is not found", () => {
    const prev = makeSkills();

    const result = updateSkillValue(prev, skill("Musizieren"), 7);

    expect(result).toEqual(prev);
  });

  it("does not mutate the previous skills", () => {
    const prev = makeSkills();

    updateSkillValue(prev, skill("Athletik"), 4);

    expect(prev.strength).toContainEqual({
      name: "Athletik",
      value: 1,
      favorite: false,
    });
  });
});
