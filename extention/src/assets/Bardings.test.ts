import { describe, expect, it } from "vitest";
import { Cultures } from "./Cultuers";
import { applyCreationSources } from "../character-creation/helper/creationSources";
import { creationProblems } from "../character-creation/helper/validateCreation";
import { character, calling } from "../storybook/fixtures";
const bardings = Cultures.find((culture) => culture.name === "Bardinger")!;
describe("Bardinger aus den bereitgestellten Regelbuchfotos", () => {
  it("übernimmt alle Attribute, abgeleiteten Werte und Fertigkeiten", () => {
    expect(
      bardings.attributeTables.map((row) => [
        row.strength,
        row.heart,
        row.wits,
      ]),
    ).toEqual([
      [5, 7, 2],
      [4, 7, 3],
      [5, 6, 3],
      [4, 6, 4],
      [5, 5, 4],
      [6, 6, 2],
    ]);
    expect(bardings.derivedStats).toEqual({
      endurance: 20,
      hope: 8,
      parry: 12,
    });
    expect(
      Object.fromEntries(
        Object.values(bardings.skills)
          .flat()
          .map((skill) => [skill.name, skill.value]),
      ),
    ).toEqual({
      Athletik: 1,
      Beeindrucken: 1,
      Handwerk: 1,
      Jagen: 2,
      Musizieren: 1,
      Wahrnehmung: 0,
      Auftreten: 2,
      Ermutigen: 2,
      Heilen: 0,
      Kriegskunst: 2,
      Reisen: 1,
      Verständnis: 2,
      Erkunden: 1,
      Heimlichkeit: 0,
      Rätseln: 0,
      Überreden: 3,
      Untersuchen: 1,
      Wissen: 1,
    });
    expect(bardings.distinctiveFeatures.limit).toBe(2);
    expect(
      bardings.distinctiveFeatures.features.map((feature) => feature.name),
    ).toEqual(["Eifrig", "Groß", "Großzügig", "Kühn", "Stolz", "Stur", "Wild"]);
    expect(bardings.culturalBlessing[0]).toMatchObject({
      name: "Standhaft",
      bonus: "Alle deine Würfe auf Tapferkeit sind bevorzugt.",
    });
  });
  it("bevorzugt nur die gewählte Kulturfertigkeit und entfernt die alte Wahl", () => {
    const first = applyCreationSources(
      character.sheet,
      bardings,
      [],
      null,
      [],
      "Athletik",
    );
    const second = applyCreationSources(
      first,
      bardings,
      [],
      null,
      [],
      "Ermutigen",
    );
    const favorite = (sheet: typeof first) =>
      Object.values(sheet.skills)
        .flat()
        .filter((skill) => skill.favorite)
        .map((skill) => skill.name);
    expect(favorite(first)).toEqual(["Athletik"]);
    expect(favorite(second)).toEqual(["Ermutigen"]);
    const withCalling = applyCreationSources(
      second,
      bardings,
      [],
      calling,
      ["Ermutigen", "Kriegskunst"],
      "Ermutigen",
    );
    expect(favorite(withCalling)).toEqual(["Ermutigen", "Kriegskunst"]);
    expect(
      applyCreationSources(withCalling, null, [], null, []).skills,
    ).toEqual(
      expect.objectContaining({
        strength: expect.arrayContaining([
          expect.objectContaining({ name: "Athletik", favorite: false }),
        ]),
        heart: expect.arrayContaining([
          expect.objectContaining({ name: "Ermutigen", favorite: false }),
        ]),
      }),
    );
  });
  it.each([undefined, "Heilen"])(
    "verhindert Speichern ohne gültige kulturelle Fertigkeitswahl: %s",
    (favoriteSkill) => {
      const problems = creationProblems(character, {
        culture: bardings,
        cultureChoices: {
          attributeRow: 0,
          favoriteSkill,
          features: ["Eifrig", "Groß"],
          combatCapabilities: [
            {
              name: bardings.combatProficiencies[0].allowedTypes![0],
              value: 2,
            },
            {
              name: bardings.combatProficiencies[0].allowedTypes![1],
              value: 1,
            },
          ],
        },
        calling: null,
        callingFavorites: [],
        hasPatron: false,
        base: { skills: {}, combatCapabilities: {} },
      });
      expect(problems).toContain("Bitte die Kulturwahl vervollständigen.");
    },
  );
});
