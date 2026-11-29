import { describe, expect, it } from "vitest";
import { findSheetDetail } from "./sheetDetails";
import { Cultures } from "../../assets/Cultuers";
import { PATRONS, startingFellowship } from "../../assets/Patrons";
import { Callings } from "../../assets/Callings";

describe("Beschreibungen im Charakterbogen", () => {
  it("erkennt ältere Gönnerbezeichnungen und normalisiert Schreibweise/Leerraum", () => {
    for (const value of [
      "Bilbo",
      "bilbo",
      "  Bilbo   Baggins ",
      "Bilbo Beutlin",
    ]) {
      expect(findSheetDetail("patron", value)?.name).toBe("Bilbo Beutlin");
    }
    expect(findSheetDetail("culture", "  waldläufer des nordens ")?.name).toBe(
      "Waldläufer des Nordens",
    );
  });
  it.each(["", " ", "Unbekannter alter Eintrag"])(
    "erfindet keine Beschreibung für %j",
    (name) => {
      expect(findSheetDetail("culture", name)).toBeUndefined();
      expect(findSheetDetail("patron", name)).toBeUndefined();
      expect(findSheetDetail("calling", name)).toBeUndefined();
      expect(findSheetDetail("shadowPath", name)).toBeUndefined();
    },
  );
  it("zeigt ausschließlich die vorhandenen Schattenpfadtexte", () => {
    expect(
      findSheetDetail("shadowPath", "  Versuchung   der Macht "),
    ).toMatchObject({
      name: "Versuchung der Macht",
      description: Callings[0].shadowPath.description,
      image: null,
    });
    expect(findSheetDetail("shadowPath", "wandertrieb")?.description).toBe(
      Callings[1].shadowPath.description,
    );
  });
  it("verwendet Berufungstexte und Bilder aus den vorhandenen Quellen", () => {
    expect(findSheetDetail("calling", " Bote ")?.image).toBeTruthy();
    expect(
      findSheetDetail("calling", "Befehlshaber")?.description,
    ).toBeTruthy();
    expect(findSheetDetail("calling", "Scholar")?.name).toBe("Gelehrter");
    expect(findSheetDetail("calling", "Hüter")?.image).toBeTruthy();
  });
  it("zeigt Vorschautexte ohne Gönnerregeln freizuschalten oder Vorlagen zu ändern", () => {
    const before = JSON.stringify({ Cultures, PATRONS });
    expect(
      findSheetDetail("culture", "Hobbits aus dem Auenland")?.description,
    ).toBeTruthy();
    expect(findSheetDetail("patron", "frora")?.image).toBeTruthy();
    expect(() => startingFellowship(4, "frora")).toThrow();
    for (const name of ["Saruman", "Elrond"]) {
      expect(findSheetDetail("patron", name)?.image).toBeTruthy();
      expect(findSheetDetail("patron", name)?.description).toBeTruthy();
      expect(() => startingFellowship(4, name.toLowerCase())).toThrow();
    }
    expect(JSON.stringify({ Cultures, PATRONS })).toBe(before);
  });
});
