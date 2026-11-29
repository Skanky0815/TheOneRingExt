import { describe, expect, it } from "vitest";
import {
  filterPortraits,
  PORTRAIT_LIBRARY,
  PORTRAIT_CULTURES,
  PORTRAIT_CALLINGS,
} from "./library";

describe("Porträtbibliothek", () => {
  it("findet nur die passende Kombination, ohne benachbarte Berufungen/Geschlechter unterzuschieben", () => {
    expect(
      filterPortraits({
        culture: "Waldläufer des Nordens",
        calling: "Bote",
        gender: "weiblich",
      }).map(({ id }) => id),
    ).toEqual(["ranger-messenger-female"]);
    expect(
      filterPortraits({
        culture: "Waldläufer des Nordens",
        calling: "Befehlshaber",
        gender: "",
      }),
    ).toHaveLength(2);
  });
  it("zeigt für nicht abgedeckte und unbekannte Kombinationen keine Ersatztreffer", () => {
    for (const filters of [
      { culture: "", calling: "", gender: "divers" as const },
      { culture: "Eigene Kultur", calling: "", gender: "" as const },
    ])
      expect(filterPortraits(filters)).toEqual([]);
  });
  it("hält stabile eindeutige IDs und nutzt vorhandene Kultur-/Berufungsnamen einschließlich Vorschauen", () => {
    expect(PORTRAIT_LIBRARY).toHaveLength(
      PORTRAIT_CULTURES.length * PORTRAIT_CALLINGS.length * 2,
    );
    for (const culture of PORTRAIT_CULTURES) {
      for (const gender of ["weiblich", "männlich"] as const) {
        const identities = new Set<string>();
        for (const calling of PORTRAIT_CALLINGS) {
          const matches = filterPortraits({ culture, calling, gender });
          expect(matches, `${culture} / ${calling} / ${gender}`).toHaveLength(
            1,
          );
          expect(matches[0].image).not.toBe("");
          identities.add(matches[0].identity);
        }
        expect(identities.size).toBe(1);
      }
    }
    expect(new Set(PORTRAIT_LIBRARY.map(({ id }) => id)).size).toBe(
      PORTRAIT_LIBRARY.length,
    );
    expect(PORTRAIT_CULTURES).toContain("Hobbits aus dem Auenland");
    expect(PORTRAIT_CALLINGS).toContain("Gelehrter");
    for (const portrait of PORTRAIT_LIBRARY) {
      expect(PORTRAIT_CULTURES).toContain(portrait.culture);
      expect(PORTRAIT_CALLINGS).toContain(portrait.calling);
    }
  });
});
