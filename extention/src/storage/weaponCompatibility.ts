import type { Sheet } from "../character-sheet/context/CharacterSheetContext";
import { CombatCapabilities } from "../assets/CombatCapabilities";
import { ALL_REWARDS } from "../assets/Rewards";
import { BOW_NOTE, DAGGER_NOTE } from "../assets/weaponNotes";

/** Idempotente Datenkorrektur nach der Strukturprüfung; Zahlen/Boni bleiben erhalten. */
export function migrateWeaponData(sheet: Sheet): Sheet {
  const legacyBow = sheet.weapons.some(
    (weapon) =>
      weapon.name === "Langspeer" &&
      weapon.combatCapability === CombatCapabilities.BOWS,
  );
  const ambiguousReward = sheet.weapons.some(
    (weapon) =>
      weapon.name === "Langspeer" &&
      weapon.combatCapability !== CombatCapabilities.BOWS,
  );
  return {
    ...sheet,
    weapons: sheet.weapons.map((weapon) => {
      const name =
        weapon.name === "Langspeer" &&
        weapon.combatCapability === CombatCapabilities.BOWS
          ? "Großbogen"
          : weapon.name;
      let description = weapon.description;
      // Nur bekannte Standardtexte ersetzen; individuelle Hinweise erhalten.
      if (
        weapon.combatCapability === CombatCapabilities.BOWS &&
        ["Bogen", "Großbogen"].includes(name) &&
        (description === null || description === "Fernkampfwaffe")
      )
        description = BOW_NOTE;
      if (
        name === "Dolch" &&
        weapon.combatCapability === CombatCapabilities.GRAPPLE &&
        description === null
      )
        description = DAGGER_NOTE;
      return { ...weapon, name, description };
    }),
    rewards: sheet.rewards.map((text) => {
      // Freitext verrät bei zwei gleichnamigen Waffen nicht den Empfänger.
      if (!legacyBow || ambiguousReward) return text;
      const reward = ALL_REWARDS.find(
        (reward) =>
          reward.equipmentTypes.includes("Weapon") &&
          [reward.name, ...(reward.aliases ?? [])].some(
            (name) => text === `${name} Langspeer`,
          ),
      );
      return reward ? `${text.slice(0, -"Langspeer".length)}Großbogen` : text;
    }),
  };
}
