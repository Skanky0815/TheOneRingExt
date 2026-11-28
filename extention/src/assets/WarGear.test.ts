import { describe, expect, it } from "vitest";
import { ALL_WEAPONS } from "./WarGear";
import { CombatCapabilities } from "./CombatCapabilities";
import updateWeapon from "../character-creation/helper/updateWeapon";
import applyInitialReward from "../character-creation/helper/applyInitialReward";
import { ALL_REWARDS } from "./Rewards";
import { character } from "../storybook/fixtures";
import { equipmentLoad } from "../character-sheet/helper/currentStats";

const spear = ALL_WEAPONS.find(
  (weapon) =>
    weapon.name === "Langspeer" &&
    weapon.combatCapability === CombatCapabilities.SPEARS,
)!;
const greatBow = ALL_WEAPONS.find(
  (weapon) =>
    weapon.combatCapability === CombatCapabilities.BOWS && weapon.damage === 4,
)!;

describe("Waffenstammdaten (#8)", () => {
  it("verwendet eindeutige Namen und trennt Großbogen und Langspeer", () => {
    expect(new Set(ALL_WEAPONS.map((weapon) => weapon.name)).size).toBe(
      ALL_WEAPONS.length,
    );
    expect(greatBow.name).toBe("Großbogen");
    expect(spear.combatCapability).toBe(CombatCapabilities.SPEARS);
  });

  it("zeigt die in der Errata ergänzten Waffenhinweise", () => {
    for (const bow of ALL_WEAPONS.filter(
      (weapon) => weapon.combatCapability === CombatCapabilities.BOWS,
    )) {
      expect(bow.description).toMatch(/2-händig/);
      expect(bow.description).toContain("Fernkampfwaffe");
    }
    expect(
      ALL_WEAPONS.find((weapon) => weapon.name === "Dolch")?.description,
    ).toMatch(/Pierce.*Schwert/);
  });

  it("rüstet Großbogen und Langspeer gemeinsam aus und legt sie getrennt ab", () => {
    const both = updateWeapon(updateWeapon([], spear), greatBow);
    expect(both.map((weapon) => weapon.name)).toEqual([
      "Langspeer",
      "Großbogen",
    ]);
    expect(updateWeapon(both, greatBow)).toEqual(updateWeapon([], spear));
    expect(updateWeapon(both, spear)).toEqual(updateWeapon([], greatBow));
    expect(
      equipmentLoad({ weapons: both, armor: null, helm: null, shield: null }),
    ).toBe(8);
  });

  it.each(["pierce", "harmful", "injury_score"])(
    "ordnet die Belohnung %s nur dem gewählten Großbogen zu",
    (type) => {
      const weapons = updateWeapon(updateWeapon([], spear), greatBow);
      const reward = ALL_REWARDS.find((candidate) => candidate.type === type)!;
      const result = applyInitialReward(
        { ...character.sheet, weapons },
        { reward, equipment: greatBow },
      );
      expect(result.weapons).toHaveLength(2);
      expect(result.weapons[0]).toEqual(weapons[0]);
      expect(result.weapons[1]).toMatchObject({
        name: "Großbogen",
        sharp: type === "pierce",
        damage: 4 + (type === "harmful" ? 1 : 0),
        injury: 16 + (type === "injury_score" ? 2 : 0),
      });
      expect(result.rewards).toEqual([`${reward.name} Großbogen`]);
    },
  );
});
