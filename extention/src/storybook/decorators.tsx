import applyInitialReward from "../character-creation/helper/applyInitialReward";
import type { Decorator } from "@storybook/react-vite";
import { useState, type ComponentProps } from "react";
import { fn } from "storybook/test";
import CreateContext, {
  CreateContextProvider,
} from "../character-creation/context/CreateContext";
import CharacterSheetContext from "../character-sheet/context/CharacterSheetContext";
import { character as example, culture, calling } from "./fixtures";

export const attributeCheck = fn(async (_options: unknown, _tn: number) => {});
export const attackCheck = fn(async (_weapon: unknown) => {});
export const setMetadataValue = fn(async (_key: string, _value: number) => {});

export const withSheet: Decorator = (Story, context) => (
  <CharacterSheetContext.Provider
    value={{
      character: context.parameters.empty
        ? undefined
        : structuredClone(example),
      isLoading: context.parameters.loading ?? false,
      attributeCheck,
      attackCheck,
      setMetadataValue,
      saveCurrentStats: fn(async () => {}),
    }}
  >
    <Story />
  </CharacterSheetContext.Provider>
);
export const withCreation: Decorator = (Story) => (
  <CreateContextProvider>
    <Story />
  </CreateContextProvider>
);

type CreationState = ComponentProps<typeof CreateContext.Provider>["value"];
export const withPreparedCreation: Decorator = function PreparedCreation(
  Story,
) {
  const [character, setCharacter] = useState(() => structuredClone(example));
  const [reward, setReward] =
    useState<NonNullable<CreationState>["selectedReward"]>(null);
  const value: CreationState = {
    experienceBase: {
      skills: Object.fromEntries(
        [
          ...example.sheet.skills.strength,
          ...example.sheet.skills.heart,
          ...example.sheet.skills.wits,
        ].map(({ name, value }) => [name, value]),
      ),
      combatCapabilities: Object.fromEntries(
        example.sheet.combatCapabilities.map(({ name, value }) => [
          name,
          value,
        ]),
      ),
    },
    character: { ...character, sheet: applyInitialReward(character.sheet, reward) },
    selectedCulture: culture,
    cultureChoices: null,
    callingFavorites: calling.favoriteSkills.skills.slice(0, calling.favoriteSkills.limit),
    patronSelection: { id: "bilbo", base: 4 },
    setPatron: fn(),
    selectedCalling: calling,
    selectedReward: reward,
    addCulture: fn(),
    addCalling: fn(),
    saveCharacter: fn(),
    isSaving: false,
    creationError: null,
    setPortrait: (portrait) => setCharacter(c => ({...c, portrait})),
    addPersonality: (name) => setCharacter((c) => ({ ...c, name })),
    setSkillValue: (skill, newValue) =>
      setCharacter((c) => ({
        ...c,
        sheet: {
          ...c.sheet,
          skills: {
            strength: c.sheet.skills.strength.map((s) =>
              s.name === skill.name ? { ...s, value: newValue } : s,
            ),
            heart: c.sheet.skills.heart.map((s) =>
              s.name === skill.name ? { ...s, value: newValue } : s,
            ),
            wits: c.sheet.skills.wits.map((s) =>
              s.name === skill.name ? { ...s, value: newValue } : s,
            ),
          },
        },
      })),
    setCombatCapabilities: (capability, newValue) =>
      setCharacter((c) => ({
        ...c,
        sheet: {
          ...c.sheet,
          combatCapabilities: c.sheet.combatCapabilities.map((v) =>
            v.name === capability.name ? { ...v, value: newValue } : v,
          ),
        },
      })),
    addWeapon: (weapon) =>
      setCharacter((c) => ({
        ...c,
        sheet: {
          ...c.sheet,
          weapons: [
            ...c.sheet.weapons,
            { ...weapon, injury: weapon.injury?.[0] ?? null },
          ],
        },
      })),
    addArmor: (armor) =>
      setCharacter((c) => ({ ...c, sheet: { ...c.sheet, armor } })),
    addShield: (shield) =>
      setCharacter((c) => ({ ...c, sheet: { ...c.sheet, shield } })),
    addHelm: (helm) =>
      setCharacter((c) => ({ ...c, sheet: { ...c.sheet, helm } })),
    addItem: (item) =>
      setCharacter((c) => ({
        ...c,
        sheet: { ...c.sheet, items: [...c.sheet.items, item] },
      })),
    removeItem: (item) =>
      setCharacter((c) => ({
        ...c,
        sheet: { ...c.sheet, items: c.sheet.items.filter((i) => i !== item) },
      })),
    addReward: (reward, equipment) => setReward({ reward, equipment }),
  };
  return (
    <CreateContext.Provider value={value}>
      <Story />
    </CreateContext.Provider>
  );
};
