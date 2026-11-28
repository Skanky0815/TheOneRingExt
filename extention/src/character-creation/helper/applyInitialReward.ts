import type { Sheet } from "../../character-sheet/context/CharacterSheetContext";
import type { Reward } from "../../assets/Rewards";
import type { Equipment } from "../../assets/WarGear";

export type InitialRewardSelection = {
  reward: Reward;
  equipment: Equipment;
} | null;

/** Ausschließlich auf den unveränderten Erstellungsentwurf anwenden. */
export default function applyInitialReward(
  base: Sheet,
  selection: InitialRewardSelection,
): Sheet {
  if (!selection) return base;
  const { reward, equipment } = selection;
  // Eine zwischenzeitlich abgelegte Ausrüstung erhält keine Belohnung mehr.
  const unchanged = { ...base, rewards: [] };
  if (!reward.equipmentTypes.includes(equipment.type)) return unchanged;
  const rewards = [`${reward.name} ${equipment.name}`];
  if (equipment.type === "Weapon") {
    if (
      !["pierce", "harmful", "injury_score"].includes(reward.type) ||
      !base.weapons.some((weapon) => weapon.name === equipment.name)
    )
      return unchanged;
    return {
      ...base,
      rewards,
      weapons: base.weapons.map((weapon) => {
        if (weapon.name !== equipment.name) return weapon;
        return {
          ...weapon,
          sharp: reward.type === "pierce" ? true : weapon.sharp,
          damage: weapon.damage + (reward.type === "harmful" ? 1 : 0),
          injury:
            weapon.injury === null
              ? null
              : weapon.injury + (reward.type === "injury_score" ? 2 : 0),
        };
      }),
    };
  }
  if (equipment.type === "Armor" || equipment.type === "Helm") {
    const key = equipment.type === "Armor" ? "armor" : "helm";
    const item = base[key];
    if (
      !item ||
      item.name !== equipment.name ||
      !["protection", "load"].includes(reward.type)
    )
      return unchanged;
    return {
      ...base,
      rewards,
      [key]: {
        ...item,
        protection:
          reward.type === "protection"
            ? `${item.protection}+2`
            : item.protection,
        load: reward.type === "load" ? Math.max(0, item.load - 2) : item.load,
      },
    };
  }
  const item = base.shield;
  if (
    !item ||
    item.name !== equipment.name ||
    !["parry", "load"].includes(reward.type)
  )
    return unchanged;
  return {
    ...base,
    rewards,
    shield: {
      ...item,
      parry: item.parry + (reward.type === "parry" ? 1 : 0),
      load: reward.type === "load" ? Math.max(0, item.load - 2) : item.load,
    },
  };
}
