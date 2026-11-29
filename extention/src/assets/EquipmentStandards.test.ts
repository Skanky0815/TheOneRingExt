import { describe, expect, it } from "vitest";
import { Cultures, type StandardOfLiving } from "./Cultuers";
import { ALL_ARMORS, ALL_SHIELDS, ALL_HELM } from "./WarGear";
import { cultureEquipmentProblem } from "./cultureEquipment";
import { character } from "../storybook/fixtures";
import {
  applyEquipmentCommand,
  inventoryFor,
} from "../character-sheet/equipment/inventory";
import { validateCharacter } from "../storage/validation";

const culture = Cultures.find((entry) => entry.name === "Bardinger")!;
describe("Mindest-Lebensstandard nach GRW S. 100", () => {
  it.each([
    ["Arm", false, false],
    ["Bescheiden", false, false],
    ["Gewöhnlich", true, false],
    ["Wohlhabend", true, true],
    ["Reich", true, true],
    ["Sehr Reich", true, true],
  ] as const)("prüft %s", (standardOfLiving, common, prosperous) => {
    const data = {
      ...culture,
      standardOfLiving: standardOfLiving as StandardOfLiving,
    };
    expect(cultureEquipmentProblem(data, ALL_ARMORS[2]) === null).toBe(common);
    expect(cultureEquipmentProblem(data, ALL_SHIELDS[1]) === null).toBe(common);
    expect(cultureEquipmentProblem(data, ALL_ARMORS[3]) === null).toBe(
      prosperous,
    );
    expect(cultureEquipmentProblem(data, ALL_SHIELDS[2]) === null).toBe(
      prosperous,
    );
    for (const gear of [
      ALL_ARMORS[0],
      ALL_ARMORS[1],
      ALL_HELM[0],
      ALL_SHIELDS[0],
    ])
      expect(cultureEquipmentProblem(data, gear)).toBeNull();
  });
  it.each([ALL_ARMORS[2], ALL_ARMORS[3], ALL_SHIELDS[1], ALL_SHIELDS[2]])(
    "sperrt $name beim Hinzufügen und erneuten Anlegen, bewahrt aber den Gegenstand",
    (gear) => {
      const sheet = {
        ...character.sheet,
        culture: "Elben aus Lindon",
        armor: null,
        shield: null,
        weapons: [],
        inventory: undefined,
      };
      expect(() =>
        applyEquipmentCommand(sheet, {
          type: "add",
          id: "gear",
          kind: gear.type,
          name: gear.name,
        }),
      ).toThrow("Lebensstandard");
      const inherited = {
        ...sheet,
        armor: gear.type === "Armor" ? gear : null,
        shield: gear.type === "Shield" ? gear : null,
      };
      const inventory = inventoryFor(inherited);
      const id = inventory.items.find(
        (item) => item.gear.name === gear.name,
      )!.id;
      const off = applyEquipmentCommand(
        { ...inherited, inventory },
        { type: "unequip", id },
      );
      expect(() => applyEquipmentCommand(off, { type: "equip", id })).toThrow(
        "Lebensstandard",
      );
      const ground = applyEquipmentCommand(off, {
        type: "location",
        id,
        location: "ground",
      });
      expect(
        ground.inventory!.items.find((item) => item.id === id)!.location,
      ).toBe("ground");
      expect(
        validateCharacter({ ...character, sheet: ground }).sheet.inventory!
          .items,
      ).toHaveLength(inventory.items.length);
    },
  );
});
