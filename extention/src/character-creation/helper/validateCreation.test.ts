import { Callings } from "../../assets/Callings";
import { describe, expect, it } from "vitest";
import { creationProblems } from "./validateCreation";
import { character, culture, calling } from "../../storybook/fixtures";
import { CombatCapabilities } from "../../assets/CombatCapabilities";

const purchases = Object.values(culture.skills)
  .flat()
  .filter((skill) => skill.value === 0)
  .slice(0, 3)
  .map((skill, index) => ({ name: skill.name, value: 3 - index }));
const hero = {
  ...character,
  sheet: {
    ...character.sheet,
    initialVirtue: { id: "sure-shot" as const },
    rewards: ["Scharf Schwert"],
    skills: Object.fromEntries(
      Object.entries(character.sheet.skills).map(([key, skills]) => [
        key,
        skills.map((skill) =>
          purchases.some((entry) => entry.name === skill.name)
            ? {
                ...skill,
                value: purchases.find((entry) => entry.name === skill.name)!
                  .value,
              }
            : skill,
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

it("verlangt eine gültige Feindart beim Streiter, aber nicht bei anderen Berufungen", () => {
  const champion = Callings.find((item) => item.name === "Streiter")!;
  const choices = {
    ...selection,
    calling: champion,
    callingFavorites: ["Athletik", "Jagen"],
  };
  for (const callingSpecialization of [undefined, "Drachen"])
    expect(
      creationProblems(hero, { ...choices, callingSpecialization }),
    ).toContain("Bitte die Berufungswahl vervollständigen.");
  expect(
    creationProblems(hero, { ...choices, callingSpecialization: "Orks" }),
  ).toEqual([]);
});

it("prüft Ranggrenzen auch bei direkter Übergabe an die Speicherprüfung", () => {
  for (const value of [5, 6, 1.5]) {
    const invalid = {
      ...hero,
      sheet: {
        ...hero.sheet,
        skills: {
          ...hero.sheet.skills,
          strength: hero.sheet.skills.strength.map((skill, index) =>
            index === 0 ? { ...skill, value } : skill,
          ),
        },
      },
    };
    expect(creationProblems(invalid, selection)).toContainEqual(
      expect.stringContaining("höchstens Rang 4"),
    );
  }
  const invalid = {
    ...hero,
    sheet: {
      ...hero.sheet,
      combatCapabilities: hero.sheet.combatCapabilities.map((skill, index) =>
        index === 0 ? { ...skill, value: 4 } : skill,
      ),
    },
  };
  expect(creationProblems(invalid, selection)).toContainEqual(
    expect.stringContaining("höchstens Rang 3"),
  );
});

it("verlangt genau einen vollständig gewählten Anfangsvorteil", () => {
  expect(
    creationProblems(
      { ...hero, sheet: { ...hero.sheet, initialVirtue: null } },
      selection,
    ),
  ).toContain("Bitte einen gültigen Anfangsvorteil wählen.");
});
