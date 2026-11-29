import { describe, expect, it } from "vitest";
import { Callings, callingFeatureName } from "./Callings";
import { PREPARED_CALLINGS } from "./PreparedCallings";
import { CALLING_ILLUSTRATIONS } from "./illustrations";
import { applyCreationSources } from "../character-creation/helper/creationSources";
import { character, culture } from "../storybook/fixtures";

describe("Berufungen gemäß bereitgestellten GRW-Fotos", () => {
  it.each([
    [
      "Befehlshaber",
      ["Ermutigen", "Kriegskunst", "Überreden"],
      "Führung",
      "Versuchung der Macht",
    ],
    [
      "Bote",
      ["Auftreten", "Musizieren", "Reisen"],
      "Volkskunde",
      "Wandertrieb",
    ],
    [
      "Gelehrter",
      ["Handwerk", "Rätseln", "Wissen"],
      "Überlieferte Reime",
      "Verlockung der Geheimnisse",
    ],
    [
      "Hüter",
      ["Heilen", "Verständnis", "Wahrnehmung"],
      "Schattenkunde",
      "Pfad der Verzweiflung",
    ],
    [
      "Schatzsucher",
      ["Erkunden", "Heimlichkeit", "Untersuchen"],
      "Diebstahl",
      "Drachenkrankheit",
    ],
    [
      "Streiter",
      ["Athletik", "Beeindrucken", "Jagen"],
      "Feindwissen",
      "Fluch der Rache",
    ],
  ] as const)(
    "schaltet %s mit den bestätigten Optionen frei",
    (name, skills, feature, shadow) => {
      expect(Callings.filter((calling) => calling.name === name)).toHaveLength(
        1,
      );
      const calling = Callings.find((calling) => calling.name === name)!;
      expect(calling.favoriteSkills.limit).toBe(2);
      expect(calling.favoriteSkills.skills).toEqual(skills);
      expect(calling.distinctiveFeature.name).toBe(feature);
      expect(calling.shadowPath.name).toBe(shadow);
      expect(CALLING_ILLUSTRATIONS[name]).toBeTruthy();
      expect(PREPARED_CALLINGS.some((item) => item.name === name)).toBe(false);
    },
  );
  it("bietet genau die sechs Feindarten an und ersetzt die Quelle ohne Stapelung", () => {
    const champion = Callings.find((calling) => calling.name === "Streiter")!;
    expect(champion.distinctiveFeatureOptions).toEqual([
      "Böse Menschen",
      "Orks",
      "Spinnen",
      "Trolle",
      "Warge",
      "Untote",
    ]);
    expect(callingFeatureName(champion, "Orks")).toBe("Feindwissen: Orks");
    const first = applyCreationSources(
      character.sheet,
      culture,
      ["Ehrenhaft", "Ehrlich"],
      champion,
      ["Athletik", "Jagen"],
      "Jagen",
      "Orks",
    );
    const second = applyCreationSources(
      first,
      culture,
      ["Ehrenhaft", "Ehrlich"],
      champion,
      ["Athletik", "Jagen"],
      "Jagen",
      "Trolle",
    );
    expect(second.features).toEqual([
      "Ehrenhaft",
      "Ehrlich",
      "Feindwissen: Trolle",
    ]);
    expect(
      second.skills.strength.find((skill) => skill.name === "Jagen")!.favorite,
    ).toBe(true);
    const reset = applyCreationSources(
      second,
      culture,
      ["Ehrenhaft", "Ehrlich"],
      Callings[1],
      ["Auftreten", "Reisen"],
      "Jagen",
    );
    expect(reset.features).toEqual(["Ehrenhaft", "Ehrlich", "Volkskunde"]);
    expect(Callings).toHaveLength(6);
  });
});
