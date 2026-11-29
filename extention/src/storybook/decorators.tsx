import { applyInitialVirtue } from "../character-creation/helper/applyInitialVirtue";
import type { InitialVirtue } from "../assets/Virtues";
import applyInitialReward from "../character-creation/helper/applyInitialReward";
import type { Decorator } from "@storybook/react-vite";
import {
  useState,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { fn } from "storybook/test";
import CreateContext, {
  CreateContextProvider,
} from "../character-creation/context/CreateContext";
import CharacterSheetContext from "../character-sheet/context/CharacterSheetContext";
import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { Cultures } from "../assets/Cultuers";
import { Callings } from "../assets/Callings";
import { character as example, culture, calling } from "./fixtures";

export const attributeCheck = fn(async (_options: unknown, _tn: number) => {});
export const attackCheck = fn(async (_weapon: unknown) => {});
export const setMetadataValue = fn(async (_key: string, _value: number) => {});

export type SheetStoryArgs<T extends ElementType> = ComponentProps<T> & {
  hero: Character;
  loading: boolean;
  empty: boolean;
};
export const sheetArgs = { hero: example, loading: false, empty: false };
export const sheetArgTypes = {
  hero: {
    control: "object" as const,
    description:
      "Beispielheld für diesen isolierten Kontext; Änderungen bleiben in Storybook.",
  },
  loading: {
    control: "boolean" as const,
    description: "Ladezustand des Beispielkontexts.",
  },
  empty: {
    control: "boolean" as const,
    description: "Kein aktiver Beispielheld.",
  },
};
export type CreationStoryArgs<T extends ElementType> = ComponentProps<T> & {
  hero: Character;
};
export const creationArgs = { hero: example };
export const creationArgTypes = { hero: sheetArgTypes.hero };

export const withSheet: Decorator = (Story, context) => (
  <CharacterSheetContext.Provider
    value={{
      character:
        (context.parameters.empty ?? context.args.empty)
          ? undefined
          : structuredClone(
              (context.args.hero as Character | undefined) ?? example,
            ),
      isLoading: context.parameters.loading ?? context.args.loading ?? false,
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
export const withPreparedCreation: Decorator = (Story, context) => (
  <PreparedCreation
    key={JSON.stringify(
      (context.args.hero as Character | undefined) ?? example,
    )}
    initialCharacter={(context.args.hero as Character | undefined) ?? example}
  >
    <Story />
  </PreparedCreation>
);
function PreparedCreation({
  initialCharacter,
  children,
}: {
  initialCharacter: Character;
  children: ReactNode;
}) {
  const [character, setCharacter] = useState(() =>
    structuredClone(initialCharacter),
  );
  const [selectedVirtue, setVirtue] = useState<InitialVirtue | null>(
    initialCharacter.sheet.initialVirtue ?? null,
  );
  const [portraitChoice, setPortraitChoice] = useState<string | null>(null);
  const [reward, setReward] =
    useState<NonNullable<CreationState>["selectedReward"]>(null);
  const value: CreationState = {
    experienceBase: {
      skills: Object.fromEntries(
        [
          ...initialCharacter.sheet.skills.strength,
          ...initialCharacter.sheet.skills.heart,
          ...initialCharacter.sheet.skills.wits,
        ].map(({ name, value }) => [name, value]),
      ),
      combatCapabilities: Object.fromEntries(
        initialCharacter.sheet.combatCapabilities.map(({ name, value }) => [
          name,
          value,
        ]),
      ),
    },
    character: {
      ...character,
      sheet: applyInitialVirtue(
        applyInitialReward(character.sheet, reward),
        selectedVirtue,
      ),
    },
    selectedCulture:
      Cultures.find((item) => item.name === character.sheet.culture) ?? culture,
    cultureChoices: null,
    callingFavorites: calling.favoriteSkills.skills.slice(
      0,
      calling.favoriteSkills.limit,
    ),
    patronSelection: { id: "bilbo", base: 4 },
    setPatron: fn(),
    selectedCalling:
      Callings.find((item) => item.name === character.sheet.calling) ?? calling,
    selectedVirtue,
    setVirtue,
    selectedReward: reward,
    addCulture: fn(),
    addCalling: fn(),
    saveCharacter: fn(),
    isSaving: false,
    creationError: null,
    portraitChoice,
    setPortrait: (portrait, choice = null) => {
      setCharacter((c) => ({ ...c, portrait }));
      setPortraitChoice(portrait ? choice : null);
    },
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
    <CreateContext.Provider value={value}>{children}</CreateContext.Provider>
  );
}
