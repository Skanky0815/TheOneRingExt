import { describe, expect, it } from "vitest";
import { Cultures } from "./Cultuers";
import { RANGER_NAMES } from "./RangerNames";
import { CombatCapabilities } from "./CombatCapabilities";
import { cultureProblems } from "../character-creation/helper/validateCulture";
import { applyCreationSources } from "../character-creation/helper/creationSources";
import { randomCharacterName } from "../character-creation/helper/randomName";
import { character } from "../storybook/fixtures";
const rangers = Cultures.find(
  (culture) => culture.name === "Waldläufer des Nordens",
)!;

describe("Waldläufer: GRW-Fotos S. 40–41", () => {
  it("enthält die fotografierten Startwerte und Auswahlmöglichkeiten", () => {
    expect(cultureProblems(rangers)).toEqual([]);
    expect(rangers.attributeBonus).toBe(1);
    expect(rangers.attributeTables).toEqual([
      { strength: 7, heart: 5, wits: 2 },
      { strength: 7, heart: 4, wits: 3 },
      { strength: 6, heart: 5, wits: 3 },
      { strength: 6, heart: 4, wits: 4 },
      { strength: 5, heart: 5, wits: 4 },
      { strength: 6, heart: 6, wits: 2 },
    ]);
    expect(rangers.derivedStats).toEqual({ endurance: 20, hope: 6, parry: 14 });
    expect(
      Object.values(rangers.skills).map((skills) =>
        skills.map((skill) => skill.value),
      ),
    ).toEqual([
      [2, 1, 0, 2, 0, 2],
      [0, 0, 2, 2, 2, 0],
      [2, 2, 0, 0, 1, 2],
    ]);
    expect(rangers.standardOfLiving).toBe("Bescheiden");
    expect(rangers.favoriteSkillOptions).toEqual(["Jagen", "Wissen"]);
    expect(
      Object.values(rangers.skills)
        .flat()
        .some((skill) => skill.favorite),
    ).toBe(false);
    expect(rangers.combatProficiencies).toEqual([
      {
        name: "Speere ODER Schwerter",
        allowedTypes: [CombatCapabilities.SPEARS, CombatCapabilities.SWORDS],
        value: 2,
      },
      {
        name: "Eine Kampffähigkeit nach Wahl",
        allowedTypes: undefined,
        value: 1,
      },
    ]);
    expect(rangers.distinctiveFeatures.limit).toBe(2);
    expect(
      rangers.distinctiveFeatures.features.map((feature) => feature.name),
    ).toEqual([
      "Ehrenhaft",
      "Ehrlich",
      "Ernst",
      "Feinsinnig",
      "Flink",
      "Groß",
      "Kühn",
      "Verschwiegen",
    ]);
    expect(rangers.culturalBlessing[1].name).toBe("Treuepflicht der Dúnedain");
    expect(rangers.culturalBlessing[1].bonus).toContain("Hälfte (aufgerundet)");
    expect(rangers.culturalBlessing[1].bonus).toContain("nicht Julfest");
  });
  it("ersetzt Jagen durch Wissen ohne doppelte kulturelle Markierungen", () => {
    const first = applyCreationSources(
      { ...character.sheet, skills: rangers.skills },
      rangers,
      [],
      null,
      [],
      "Jagen",
    );
    const next = applyCreationSources(first, rangers, [], null, [], "Wissen");
    expect(
      Object.values(first.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name),
    ).toEqual(["Jagen"]);
    expect(
      Object.values(next.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name),
    ).toEqual(["Wissen"]);
  });
  it("würfelt ausschließlich Vornamen ohne erfundene Familiennamen oder Leerzeichen am Ende", () => {
    expect(rangers.names).toEqual(RANGER_NAMES);
    expect(randomCharacterName(rangers.names!, "male", () => 0)).toBe(
      "Adrahil",
    );
    expect(randomCharacterName(rangers.names!, "female", () => 0)).toBe(
      "Anwen",
    );
    const numbers = [1, 0];
    expect(
      randomCharacterName(rangers.names!, "random", () => numbers.shift()!),
    ).toBe("Anwen");
  });
});
