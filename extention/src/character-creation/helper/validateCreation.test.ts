import { describe, expect, it } from "vitest";
import { creationProblems } from "./validateCreation";
import { character, culture, calling } from "../../storybook/fixtures";
import { CombatCapabilities } from "../../assets/CombatCapabilities";

const zeroSkill = Object.values(character.sheet.skills)
  .flat()
  .find((skill) => skill.value === 0)!;
const hero = {
  ...character,
  sheet: {
    ...character.sheet,
    rewards: ["Scharf Schwert"],
    skills: Object.fromEntries(
      Object.entries(character.sheet.skills).map(([key, skills]) => [
        key,
        skills.map((skill) =>
          skill.name === zeroSkill.name ? { ...skill, value: 4 } : skill,
        ),
      ]),
    ) as typeof character.sheet.skills,
  },
};
const selection = {
  culture,
  calling,
  hasPatron: true,
  cultureChoices: {
    attributeRow: 0,
    favoriteSkill: "Jagen",
    bonusAttribute: "strength" as const,
    features: culture.distinctiveFeatures.features
      .slice(0, culture.distinctiveFeatures.limit)
      .map((feature) => feature.name),
    combatCapabilities: [
      { name: CombatCapabilities.SWORDS, value: 2 },
      { name: CombatCapabilities.BOWS, value: 1 },
    ],
  },
  callingFavorites: calling.favoriteSkills.skills.slice(
    0,
    calling.favoriteSkills.limit,
  ),
  base: {
    skills: Object.fromEntries(
      Object.values(character.sheet.skills)
        .flat()
        .map((skill) => [skill.name, skill.value]),
    ),
    combatCapabilities: Object.fromEntries(
      character.sheet.combatCapabilities.map((skill) => [
        skill.name,
        skill.value,
      ]),
    ),
  },
};

describe("Speicherprüfung der verfügbaren Erstellungsschritte", () => {
  it("akzeptiert eine vollständige Auswahl mit genau zehn ausgegebenen Erfahrungspunkten", () =>
    expect(creationProblems(hero, selection)).toEqual([]));
  it("nennt fehlenden Namen, Gönner und Belohnung", () => {
    expect(
      creationProblems(
        { ...hero, name: "  ", sheet: { ...hero.sheet, rewards: [] } },
        { ...selection, hasPatron: false },
      ),
    ).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Namen"),
        expect.stringContaining("Anfangsbelohnung"),
        expect.stringContaining("Gönner"),
      ]),
    );
  });
  it("weist unvollständige Kultur- und Berufungswahl ab", () => {
    expect(
      creationProblems(hero, {
        ...selection,
        cultureChoices: { ...selection.cultureChoices, combatCapabilities: [] },
        callingFavorites: [],
      }),
    ).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Kulturwahl"),
        expect.stringContaining("Berufungswahl"),
      ]),
    );
  });
  it("weist eine nachträglich ungültige Erfahrungsverteilung ab", () => {
    expect(creationProblems(character, selection)).toContainEqual(
      expect.stringContaining("10 Erfahrungspunkte"),
    );
  });
});
