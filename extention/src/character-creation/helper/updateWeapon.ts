import type { Weapon } from "../../character-sheet/context/CharacterSheetContext.tsx";
import type { Weapon as GearWeapon } from "../../assets/WarGear.ts";

export default function updateWeapon(
  prevWeapons: Weapon[],
  newWeapon: GearWeapon,
  modifier: {
    sharp: boolean | undefined;
    injury: number | undefined;
    damage: number | undefined;
  } | null = null,
): Weapon[] {
  if (modifier !== null) {
    return prevWeapons.map((weapon): Weapon => {
      if (weapon.name === newWeapon.name) {
        return {
          ...weapon,
          sharp: modifier.sharp ? modifier.sharp : weapon.sharp,
          injury: modifier.injury
            ? weapon.injury! + modifier.injury
            : weapon.injury,
          damage: modifier.damage
            ? weapon.damage + modifier.damage
            : weapon.damage,
        };
      }
      return weapon;
    });
  }

  // check if the weapon is already equipped
  const alreadyEquipped = prevWeapons.some(
    (prevWeapon) => prevWeapon.name === newWeapon.name,
  );

  // if equipped, remove it — a weapon that can be wielded one- or two-handed is
  // listed once per injury value, so every entry with that name has to go
  if (alreadyEquipped) {
    return prevWeapons.filter(
      (prevWeapon) => prevWeapon.name !== newWeapon.name,
    );
  }

  // if not, add it: one entry per injury value. Weapons usable one- or
  // two-handed carry a separate injury rating per grip (e.g. Langschwert
  // [16, 18]) and are therefore added twice; every other weapon is added once.
  return [...prevWeapons, ...toSheetWeapons(newWeapon)];
}

/**
 * Expands a gear weapon into the weapon entries stored on the character sheet:
 * one entry per injury value, or a single entry when the weapon has no injury
 * rating (e.g. "Waffenlos").
 */
function toSheetWeapons(weapon: GearWeapon): Weapon[] {
  if (weapon.injury === null) {
    return [{ ...weapon, injury: null }];
  }

  return weapon.injury.map((injury) => ({ ...weapon, injury }));
}
