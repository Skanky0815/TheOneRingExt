export const CombatCapabilities = {
  GRAPPLE: "Raufen",
  SWORDS: "Schwerter",
  SPEARS: "Speere",
  AXES: "Äxte",
  BOWS: "Bögen",
} as const;

export type CombatCapabilities =
  (typeof CombatCapabilities)[keyof typeof CombatCapabilities];
