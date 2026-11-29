import { describe, expect, it } from "vitest";
import applyInitialReward from "./applyInitialReward";
import { character } from "../../storybook/fixtures";
import {
  ALL_ARMORS,
  ALL_HELM,
  ALL_SHIELDS,
  ALL_WEAPONS,
} from "../../assets/WarGear";
import { ALL_REWARDS } from "../../assets/Rewards";
import updateWeapon from "./updateWeapon";

const longSword = ALL_WEAPONS.find((weapon) => weapon.name === "Langschwert")!;
const sword = ALL_WEAPONS.find((weapon) => weapon.name === "Schwert")!;
const base = {
  ...character.sheet,
  weapons: updateWeapon(updateWeapon([], sword), longSword),
  armor: ALL_ARMORS[0],
  helm: ALL_HELM[0],
  shield: ALL_SHIELDS[0],
};
const reward = (type: string) =>
  ALL_REWARDS.find((reward) => reward.type === type)!;

describe("Anfangsbelohnung", () => {
  it.each([
    ["pierce", [16, 18], 5, true],
    ["harmful", [16, 18], 6, false],
    ["injury_score", [18, 20], 5, false],
  ] as const)(
    "erhält beide Griffvarianten bei %s und lässt andere Waffen unverändert",
    (type, injuries, damage, sharp) => {
      const before = structuredClone(base);
      const result = applyInitialReward(base, {
        reward: reward(type),
        equipment: longSword,
      });
      expect(result.weapons).toHaveLength(3);
      expect(result.weapons[0]).toEqual(base.weapons[0]);
      expect(result.weapons.slice(1)).toEqual(
        injuries.map((injury) => ({ ...longSword, injury, damage, sharp })),
      );
      expect(result.rewards).toEqual([`${reward(type).name} Langschwert`]);
      expect(base).toEqual(before);
    },
  );

  it("übernimmt keine bereits modifizierten Werte aus dem ausgewählten Ausrüstungsobjekt", () => {
    const selection = {
      reward: reward("harmful"),
      equipment: { ...sword, damage: 100 },
    };
    const result = applyInitialReward(base, selection);
    expect(result.weapons[0].damage).toBe(5);
    expect(applyInitialReward(base, selection)).toEqual(result);
  });

  it("erhält null-Verletzungswerte", () => {
    const unarmed = ALL_WEAPONS[0];
    const result = applyInitialReward(
      { ...base, weapons: [{ ...unarmed, injury: null }] },
      {
        reward: reward("injury_score"),
        equipment: unarmed,
      },
    );
    expect(result.weapons[0].injury).toBeNull();
  });

  it("belohnt keine abgelegte oder unpassende Ausrüstung", () => {
    expect(
      applyInitialReward(
        { ...base, weapons: [] },
        { reward: reward("pierce"), equipment: sword },
      ).rewards,
    ).toEqual([]);
    expect(
      applyInitialReward(base, {
        reward: reward("protection"),
        equipment: sword,
      }),
    ).toEqual(base);
    expect(applyInitialReward(base, null)).toBe(base);
  });

  it("wendet Schutz-, Belastungs- und Paradeboni auf die Grundwerte an", () => {
    for (const [key, item] of [
      ["armor", base.armor],
      ["helm", base.helm],
    ] as const) {
      const protectedSheet = applyInitialReward(base, {
        reward: reward("protection"),
        equipment: item,
      });
      expect(protectedSheet[key]?.protection).toBe(`${item.protection}+2`);
      const lightSheet = applyInitialReward(base, {
        reward: reward("load"),
        equipment: { ...item, load: 0 },
      });
      expect(lightSheet[key]?.load).toBe(Math.max(0, item.load - 2));
    }
    expect(
      applyInitialReward(base, {
        reward: reward("parry"),
        equipment: base.shield,
      }).shield?.parry,
    ).toBe(base.shield.parry + 1);
    expect(
      applyInitialReward(base, {
        reward: reward("load"),
        equipment: base.shield,
      }).shield?.load,
    ).toBe(Math.max(0, base.shield.load - 2));
    expect(
      applyInitialReward(
        { ...base, shield: { ...base.shield, load: 1 } },
        {
          reward: reward("load"),
          equipment: base.shield,
        },
      ).shield?.load,
    ).toBe(0);
  });
});

it("zieht die Belastungsbelohnung vom Gegenstand ab und halbiert Zwergenrüstung anschließend aufgerundet", async () => {
  const { equipmentLoad } =
    await import("../../character-sheet/helper/currentStats");
  const sheet = {
    ...base,
    culture: "Zwerge aus Durins Volk",
    weapons: [],
    shield: null,
    helm: null,
    armor: ALL_ARMORS[0],
  };
  const light = applyInitialReward(sheet, {
    reward: reward("load"),
    equipment: ALL_ARMORS[0],
  });
  expect(light.armor?.load).toBe(1);
  expect(equipmentLoad(light)).toBe(1);
  const shield = applyInitialReward(
    { ...sheet, armor: null, shield: ALL_SHIELDS[0] },
    { reward: reward("load"), equipment: ALL_SHIELDS[0] },
  );
  expect(shield.shield?.load).toBe(0);
  expect(equipmentLoad(shield)).toBe(0);
});
