import { describe, expect, it } from "vitest";
import {
  CULTURAL_VIRTUES,
  culturalVirtuesFor,
  meetsCulturalVirtueBasics,
} from "./CulturalVirtues";
import { Cultures } from "./Cultuers";
import {
  VIRTUES,
  GENERAL_VIRTUES_REPEATABLE,
  isInitialVirtue,
  virtueName,
} from "./Virtues";

describe("Kulturelle Vorteile nach den bereitgestellten GRW-Fotos S. 81–89", () => {
  it("enthält genau 36 eindeutige Regeln und sechs für jede Grundkultur", () => {
    expect(CULTURAL_VIRTUES).toHaveLength(36);
    expect(new Set(CULTURAL_VIRTUES.map((virtue) => virtue.id)).size).toBe(36);
    for (const culture of Cultures) {
      const entries = culturalVirtuesFor(culture.name);
      expect(entries).toHaveLength(6);
      expect(
        entries.every(
          (entry) =>
            entry.minimumWisdom === 2 &&
            entry.page >= 81 &&
            entry.page <= 89 &&
            entry.effect.length > 30,
        ),
      ).toBe(true);
    }
    expect(culturalVirtuesFor("Beorninger")).toEqual([]);
  });
  it.each([
    [
      "Bardinger",
      [
        "Cram",
        "Die Sprache der Vögel",
        "Drachentöter",
        "Heftiger Schuss",
        "Hohe Bestimmung",
        "Zwergenfreund",
      ],
    ],
    [
      "Elben aus Lindon",
      [
        "Elbenträume",
        "Elbereth Gilthoniel!",
        "Erinnerung an alte Zeiten",
        "Gegen das Unsichtbare",
        "Gleißender Zorn",
        "Tödlicher Schütze",
      ],
    ],
    [
      "Hobbits aus dem Auenland",
      [
        "Drei Mann hoch",
        "Kleines Volk",
        "Kunst des Verschwindens",
        "Sichere Hand",
        "Tapfer in der Not",
        "Zäh wie alte Baumwurzeln",
      ],
    ],
    [
      "Menschen aus Bree",
      [
        "Beständigkeit",
        "Bree-Pony",
        "Die Kunst des Rauchens",
        "Freundschaftlich und vertraut",
        "Mut der Verzweiflung",
        "Seltsam wie Neuigkeiten aus Bree",
      ],
    ],
    [
      "Waldläufer des Nordens",
      [
        "Ausdauer des Waldläufers",
        "Erbe von Arnor",
        "Königliche Offenbarung",
        "Voraussicht der Ahnen",
        "Wege der Wildnis",
        "Willensstärke",
      ],
    ],
    [
      "Zwerge aus Durins Volk",
      [
        "Baruk Khazâd!",
        "Bruchstückhafte Zauber",
        "Dunkelheit für die dunklen Geschäfte",
        "Durins Weg",
        "Hart wie Stein",
        "Unbezähmbarer Geist",
      ],
    ],
  ] as const)("ordnet %s die bestätigten Vorteile zu", (culture, names) =>
    expect(culturalVirtuesFor(culture).map((entry) => entry.name)).toEqual(
      names,
    ),
  );
  it.each(CULTURAL_VIRTUES)(
    "verhindert $name als Anfangsvorteil oder für fremde Kulturen",
    (virtue) => {
      expect(meetsCulturalVirtueBasics(virtue.culture, 1, virtue.id)).toBe(
        false,
      );
      expect(meetsCulturalVirtueBasics(virtue.culture, 2, virtue.id)).toBe(
        true,
      );
      expect(meetsCulturalVirtueBasics("Beorninger", 2, virtue.id)).toBe(false);
      expect(meetsCulturalVirtueBasics(virtue.culture, 7, virtue.id)).toBe(
        false,
      );
      expect(isInitialVirtue({ id: virtue.id })).toBe(false);
    },
  );
  it("korrigiert allgemeine Namen und Zielsicherheit ohne gespeicherte IDs zu ändern", () => {
    expect(virtueName({ id: "hardiness" })).toBe("Zähigkeit");
    expect(virtueName({ id: "sure-shot" })).toBe("Zielsicherheit");
    expect(
      VIRTUES.find((virtue) => virtue.id === "sure-shot")!.effect,
    ).toContain("Heldenwürfelergebnis +1");
    expect(GENERAL_VIRTUES_REPEATABLE).toBe(true);
    expect(isInitialVirtue({ id: "sure-shot" })).toBe(true);
    expect(isInitialVirtue({ id: "hardiness" })).toBe(true);
  });
});
