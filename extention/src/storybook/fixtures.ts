import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { Cultures } from "../assets/Cultuers";
import { Callings } from "../assets/Callings";
import { ALL_WEAPONS, ALL_ARMORS, ALL_SHIELDS } from "../assets/WarGear";
import { CombatCapabilities } from "../assets/CombatCapabilities";

// Explizite Standard-Fixture, unabhängig von neu vervollständigten Kulturen.
export const culture = Cultures.find((c) => c.name === "Waldläufer des Nordens")!;
export const calling = Callings[0];
export const character: Character = {
  dataVersion: 1,
  id: "storybook-hero",
  roomId: "storybook-room",
  name: "Alaric",
  sheet: {
    currentStats: { endurance: 25, hope: 12, fatigue: 0, shadow: 0, shadowScars: 0, wounded: false, injury: "" },
    treasure: 0,
    adventure: 0,
    skill: 0,
    fellowship: 0,
    culture: culture.name,
    blessing: culture.culturalBlessing[0].name,
    calling: calling.name,
    shadowPath: calling.shadowPath.name,
    patreon: "Bilbo",
    features: culture.distinctiveFeatures.features
      .slice(0, culture.distinctiveFeatures.limit)
      .map((f) => f.name),
    flaws: [],
    strength: 5,
    endurance: 25,
    heart: 4,
    hope: 12,
    wits: 5,
    parry: 17,
    skills: {
      strength: culture.skills.strength.map((s) => ({
        ...s,
        favorite: s.favorite ?? false,
      })),
      heart: culture.skills.heart.map((s) => ({
        ...s,
        favorite: s.favorite ?? false,
      })),
      wits: culture.skills.wits.map((s) => ({
        ...s,
        favorite: s.favorite ?? false,
      })),
    },
    combatCapabilities: [
      { name: CombatCapabilities.AXES, value: 2 },
      { name: CombatCapabilities.BOWS, value: 1 },
      { name: CombatCapabilities.SWORDS, value: 0 },
      { name: CombatCapabilities.SPEARS, value: 0 },
    ],
    weapons: ALL_WEAPONS.slice(0, 2).map((w) => ({
      ...w,
      injury: w.injury?.[0] ?? null,
    })),
    armor: ALL_ARMORS[0],
    shield: ALL_SHIELDS[0],
    helm: null,
    items: [{ name: "Seil", skill: "Athletik" }],
    rewards: [],
  },
};
