import { isInitialVirtue, type InitialVirtue } from "../../assets/Virtues";
import type { Sheet } from "../../character-sheet/context/CharacterSheetContext";

/** Apply once to the unmodified creation base, never to stored hero maxima. */
export function applyInitialVirtue(
  base: Sheet,
  choice: InitialVirtue | null,
): Sheet {
  if (!isInitialVirtue(choice))
    return { ...base, initialVirtue: null, wisdom: 1, valour: 1 };
  return {
    ...base,
    initialVirtue: structuredClone(choice),
    wisdom: 1,
    valour: 1,
    hope: base.hope + (choice.id === "confidence" ? 2 : 0),
    endurance: base.endurance + (choice.id === "hardiness" ? 2 : 0),
    parry: base.parry + (choice.id === "nimbleness" ? 1 : 0),
    skills: Object.fromEntries(
      Object.entries(base.skills).map(([key, skills]) => [
        key,
        skills.map((skill) => ({
          ...skill,
          favorite:
            skill.favorite ||
            (choice.id === "mastery" && choice.skills.includes(skill.name)),
        })),
      ]),
    ) as Sheet["skills"],
  };
}
