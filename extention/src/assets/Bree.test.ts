import { describe, expect, it } from "vitest";
import { Cultures } from "./Cultuers";
import { PREPARED_CULTURES } from "./PreparedCultures";
import { BREE_NAMES } from "./BreeNames";
import { CombatCapabilities } from "./CombatCapabilities";
import { cultureProblems } from "../character-creation/helper/validateCulture";
import { applyCreationSources } from "../character-creation/helper/creationSources";
import { randomCharacterName } from "../character-creation/helper/randomName";
import { character } from "../storybook/fixtures";
const bree = Cultures.find((culture) => culture.name === "Menschen aus Bree")!;

describe("Menschen aus Bree: GRW-Fotos S. 38–39", () => {
  it("ist genau einmal freigeschaltet mit den fotografierten Startwerten", () => {
    expect(
      Cultures.filter((culture) => culture.name === bree.name),
    ).toHaveLength(1);
    expect(
      PREPARED_CULTURES.some((culture) => culture.name === bree.name),
    ).toBe(false);
    expect(cultureProblems(bree)).toEqual([]);
    expect(bree.attributeTables).toEqual([
      { strength: 2, heart: 5, wits: 7 },
      { strength: 3, heart: 4, wits: 7 },
      { strength: 3, heart: 5, wits: 6 },
      { strength: 4, heart: 4, wits: 6 },
      { strength: 4, heart: 5, wits: 5 },
      { strength: 2, heart: 6, wits: 6 },
    ]);
    expect(bree.derivedStats).toEqual({ endurance: 20, hope: 10, parry: 10 });
    expect(
      Object.values(bree.skills).map((skills) =>
        skills.map((skill) => skill.value),
      ),
    ).toEqual([
      [1, 0, 2, 1, 1, 1],
      [3, 2, 0, 0, 1, 2],
      [1, 1, 2, 2, 1, 0],
    ]);
    expect(bree.standardOfLiving).toBe("Gewöhnlich");
    expect(bree.favoriteSkillOptions).toEqual(["Rätseln", "Verständnis"]);
    expect(
      Object.values(bree.skills)
        .flat()
        .some((skill) => skill.favorite),
    ).toBe(false);
    expect(bree.combatProficiencies).toEqual([
      {
        name: "Äxte ODER Speere",
        allowedTypes: [CombatCapabilities.AXES, CombatCapabilities.SPEARS],
        value: 2,
      },
      {
        name: "Eine Kampffähigkeit nach Wahl",
        allowedTypes: undefined,
        value: 1,
      },
    ]);
    expect(bree.distinctiveFeatures.limit).toBe(2);
    expect(
      bree.distinctiveFeatures.features.map((feature) => feature.name),
    ).toEqual([
      "Ehrlich",
      "Geduldig",
      "Gerissen",
      "Großzügig",
      "Höflich",
      "Rustikal",
      "Treu",
      "Wissbegierig",
    ]);
    expect(bree.culturalBlessing[0]).toMatchObject({
      name: "Breeblut",
      bonus:
        "Jeder Mensch aus Bree in der Gemeinschaft erhöht deren Gemeinschaftswert um 1.",
    });
    expect(bree.equipmentRestrictions).toBeUndefined();
  });
  it("ersetzt die kulturelle Fertigkeitswahl ohne doppelte Markierungen", () => {
    const first = applyCreationSources(
      { ...character.sheet, skills: bree.skills },
      bree,
      ["Geduldig", "Gerissen"],
      null,
      [],
      "Rätseln",
    );
    const next = applyCreationSources(
      first,
      bree,
      ["Geduldig", "Gerissen"],
      null,
      [],
      "Verständnis",
    );
    expect(
      Object.values(first.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name),
    ).toEqual(["Rätseln"]);
    expect(
      Object.values(next.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name),
    ).toEqual(["Verständnis"]);
  });
  it("verwendet die Bree-Namenslisten statt der Hobbitnamen", () => {
    expect(bree.names).toEqual(BREE_NAMES);
    expect(randomCharacterName(bree.names!, "male", () => 0)).toBe(
      "Adalfried Affalter",
    );
    expect(randomCharacterName(bree.names!, "female", () => 0)).toBe(
      "Emma Affalter",
    );
  });
});
