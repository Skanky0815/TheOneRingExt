/** Bisherige Erfahrung, deutsches GRW S. 46 (bereitgestelltes Foto). */
export const STARTING_EXPERIENCE = 10;
export const SKILL_RANK_LIMIT = 4;
export const COMBAT_RANK_LIMIT = 3;
const cumulative = {
  skill: [0, 1, 3, 6, 11],
  combat: [0, 2, 6, 12],
} as const;
export type ExperienceKind = keyof typeof cumulative;
export type ExperienceValues = {
  skills: Record<string, number>;
  combatCapabilities: Record<string, number>;
};

/** Negative values refund exactly the cost of the ranks being removed. */
export function experienceCost(
  from: number,
  to: number,
  kind: ExperienceKind,
): number {
  const costs = cumulative[kind];
  if (
    ![from, to].every(
      (value) =>
        Number.isSafeInteger(value) && value >= 0 && value < costs.length,
    )
  )
    return Infinity;
  return costs[to] - costs[from];
}

/** Invalid/unknown ranks or values below cultural bases cannot be saved. */
export function experienceSpent(
  base: ExperienceValues,
  values: ExperienceValues,
): number {
  let total = 0;
  for (const [key, kind] of [
    ["skills", "skill"],
    ["combatCapabilities", "combat"],
  ] as const) {
    for (const [name, value] of Object.entries(values[key])) {
      const start = base[key][name] ?? 0;
      if (value < start) return Infinity;
      total += experienceCost(start, value, kind);
    }
  }
  return total;
}
