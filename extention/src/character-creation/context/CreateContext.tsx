import { initialCurrentStats } from "../../character-sheet/helper/currentStats";
import usePlayerScope from "../../hook/usePlayerScope";
import type { Culture, Skill } from "../../assets/Cultuers.ts";
import { createContext, type ReactNode, useCallback, useMemo, useState } from "react";
import type { Calling } from "../../assets/Callings.ts";
import { useMutation } from "@tanstack/react-query";
import { createCharacter } from "../../character-sheet/action/character.ts";
import OBR from "@owlbear-rodeo/sdk";
import {
  ALL_WEAPONS,
  type Armor,
  type Equipment,
  type Helm,
  type Shield,
  type Weapon,
} from "../../assets/WarGear.ts";
import { v4 as uuidv4 } from "uuid";
import type {
  Character,
  CombatCapability,
  Item,
} from "../../character-sheet/context/CharacterSheetContext.tsx";
import { CombatCapabilities } from "../../assets/CombatCapabilities.ts";
import updateSkillValue from "../helper/updateSkillValue.ts";
import { ID } from "../../App.tsx";
import type { Reward } from "../../assets/Rewards.ts";
import applyInitialReward from "../helper/applyInitialReward.ts";
import updateWeapon from "../helper/updateWeapon.ts";

interface CreateContextValue {
  experienceBase: {
    skills: Record<string, number>;
    combatCapabilities: Record<string, number>;
  };
  selectedCulture: Culture | null;
  addCulture: (
    culture: Culture,
    selectedAttributeRow: number,
    selectedFeatures: string[],
    selectedCombatCapabilities: CombatCapability[],
  ) => void;
  selectedCalling: Calling | null;
  addCalling: (calling: Calling, selectedFavoriteSkill: string[]) => void;
  addPersonality: (name: string) => void;
  setSkillValue: (skill: Skill, newValue: number) => void;
  setCombatCapabilities: (
    combatCapability: CombatCapability,
    newValue: number,
  ) => void;
  saveCharacter: () => void;
  character: Character;
  addWeapon: (weapon: Weapon) => void;
  addArmor: (armor: Armor | null) => void;
  addShield: (shield: Shield | null) => void;
  addHelm: (helm: Helm | null) => void;
  addItem: (item: Item) => void;
  removeItem: (item: Item) => void;
  selectedReward: { reward: Reward; equipment: Equipment } | null;
  addReward: (reward: Reward, equipment: Equipment) => void;
}

const CreateContext = createContext<CreateContextValue | undefined>(undefined);

export function CreateContextProvider({ children }: { children?: ReactNode }) {
  usePlayerScope();
  // Die kulturellen Startwerte überleben das Aus-/Einblenden des Erfahrungsschritts.
  const [experienceBase, setExperienceBase] = useState<
    CreateContextValue["experienceBase"]
  >({ skills: {}, combatCapabilities: {} });
  const [selectedCulture, setSelectedCulture] = useState<Culture | null>(null);
  const [selectedCalling, setSelectedCalling] = useState<Calling | null>(null);
  const [selectedReward, setSelectedReward] = useState<{
    reward: Reward;
    equipment: Equipment;
  } | null>(null);
  const [character, setCharacter] = useState<Character>({
    id: "",
    roomId: null,
    name: "",
    sheet: {
      currentStats: initialCurrentStats({ endurance: 0, hope: 0 }),
      culture: "",
      calling: "",
      weapons: [{ ...ALL_WEAPONS[0], injury: ALL_WEAPONS[0].injury?.[0] || 0 }],
      treasure: 0,
      adventure: 0,
      skill: 0,
      fellowship: 0,
      blessing: "",
      shadowPath: "",
      patreon: "",
      features: [],
      flaws: [],
      strength: 0,
      endurance: 0,
      heart: 0,
      hope: 0,
      wits: 0,
      parry: 0,
      skills: {
        strength: [],
        heart: [],
        wits: [],
      },
      armor: null,
      helm: null,
      shield: null,
      combatCapabilities: [
        {
          name: CombatCapabilities.AXES,
          value: 0,
        },
        {
          name: CombatCapabilities.BOWS,
          value: 0,
        },
        {
          name: CombatCapabilities.SWORDS,
          value: 0,
        },
        {
          name: CombatCapabilities.SPEARS,
          value: 0,
        },
      ],
      items: [],
      rewards: [],
    },
  });

  const createCharacterMutation = useMutation({
    mutationFn: createCharacter,
    onSuccess: (created) => {
      OBR.notification.show("Charakter wurde erstellt", "SUCCESS").then(() => {
        OBR.broadcast.sendMessage(`${ID}/character-created`, created, {
          destination: "LOCAL",
        });
        OBR.popover.close("character-create");
      });
    },
    onError: (error) => {
      OBR.notification
        .show("Fehler beim Erstellen des Charakters", "ERROR")
        .then(() => {
          console.error(error);
        });
    },
  });

  // Der Entwurf enthält immer die Grundausrüstung. Die einzige Anfangsbelohnung
  // wird daraus abgeleitet, sodass Wechsel und erneute Auswahl keine Boni stapeln.
  const rewardedCharacter = useMemo(() => ({
    ...character,
    sheet: applyInitialReward(character.sheet, selectedReward),
  }), [character, selectedReward]);

  const saveCharacter = useCallback(() => {
    createCharacterMutation.mutate({
      ...rewardedCharacter,
      sheet: { ...rewardedCharacter.sheet, currentStats: initialCurrentStats(rewardedCharacter.sheet) },
      id: uuidv4(),
    });
  }, [rewardedCharacter, createCharacterMutation]);

  const addPersonality = useCallback(
    (name: string) => {
      setCharacter((prev) => ({ ...prev, name }));
    },
    [setCharacter],
  );

  const addCulture = useCallback(
    (
      culture: Culture,
      selectedAttributeRow: number,
      selectedFeatures: string[],
      selectedCombatCapabilities: CombatCapability[],
    ) => {
      setExperienceBase({
        skills: Object.fromEntries(
          [
            ...culture.skills.strength,
            ...culture.skills.heart,
            ...culture.skills.wits,
          ].map(({ name, value }) => [name, value]),
        ),
        combatCapabilities: Object.fromEntries(
          selectedCombatCapabilities.map(({ name, value }) => [name, value]),
        ),
      });
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          culture: culture.name,
          blessing: culture.culturalBlessing[0].name,
          features: Array.from(
            new Set([...prev.sheet.features, ...selectedFeatures]),
          ),
          strength: culture.attributeTables[selectedAttributeRow].strength ?? 0,
          endurance:
            (culture.derivedStats.endurance ?? 0) +
            (culture.attributeTables[selectedAttributeRow].strength ?? 0),
          heart: culture.attributeTables[selectedAttributeRow].heart ?? 0,
          hope:
            (culture.derivedStats.hope ?? 0) +
            (culture.attributeTables[selectedAttributeRow].heart ?? 0),
          wits: culture.attributeTables[selectedAttributeRow].wits ?? 0,
          parry:
            (culture.derivedStats.parry ?? 0) +
            (culture.attributeTables[selectedAttributeRow].wits ?? 0),
          skills: {
            strength: culture.skills.strength.map((skill) => ({
              name: skill.name,
              value: skill.value,
              favorite: skill.favorite ?? false,
            })),
            heart: culture.skills.heart.map((skill) => ({
              name: skill.name,
              value: skill.value,
              favorite: skill.favorite ?? false,
            })),
            wits: culture.skills.wits.map((skill) => ({
              name: skill.name,
              value: skill.value,
              favorite: skill.favorite ?? false,
            })),
          },
          combatCapabilities: prev.sheet.combatCapabilities.map(
            (capability) => {
              const selected = selectedCombatCapabilities.find(
                (c) => c.name === capability.name,
              );

              return { ...capability, value: selected?.value ?? 0 };
            },
          ),
        },
      }));
      setSelectedCulture(culture);
    },
    [setCharacter, setSelectedCulture],
  );

  const addCalling = useCallback(
    (calling: Calling, selectedFavoriteSkill: string[]) => {
      const markFavorites = (skills: Skill[]) =>
        skills.map((skill) => ({
          ...skill,
          favorite:
            skill.favorite || selectedFavoriteSkill.includes(skill.name),
        }));

      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          calling: calling.name,
          features: Array.from(
            new Set([...prev.sheet.features, calling.distinctiveFeature.name]),
          ),
          shadowPath: calling.shadowPath.name,
          skills: {
            strength: markFavorites(prev.sheet.skills.strength),
            heart: markFavorites(prev.sheet.skills.heart),
            wits: markFavorites(prev.sheet.skills.wits),
          },
        },
      }));
      setSelectedCalling(calling);
    },
    [setCharacter, setSelectedCalling],
  );

  const setSkillValue = useCallback(
    (skill: Skill, newValue: number) => {
      setCharacter((pre) => ({
        ...pre,
        sheet: {
          ...pre.sheet,
          skills: updateSkillValue(pre.sheet.skills, skill, newValue),
        },
      }));
    },
    [setCharacter],
  );

  const setCombatCapabilities = useCallback(
    (combatCapability: CombatCapability, newValue: number) => {
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          combatCapabilities: prev.sheet.combatCapabilities.map((capability) =>
            capability.name === combatCapability.name
              ? { ...capability, value: newValue }
              : capability,
          ),
        },
      }));
    },
    [],
  );

  const addWeapon = useCallback((weapon: Weapon) => {
    setCharacter((prev) => {
      return {
        ...prev,
        sheet: {
          ...prev.sheet,
          weapons: updateWeapon(prev.sheet.weapons, weapon),
        },
      };
    });
  }, []);

  const addArmor = useCallback((armor: Armor | null) => {
    setCharacter((prev) => ({
      ...prev,
      sheet: {
        ...prev.sheet,
        armor: armor?.name === prev.sheet.armor?.name ? null : armor,
      },
    }));
  }, []);
  const addShield = useCallback((shield: Shield | null) => {
    setCharacter((prev) => ({
      ...prev,
      sheet: {
        ...prev.sheet,
        shield: shield?.name === prev.sheet.shield?.name ? null : shield,
      },
    }));
  }, []);
  const addHelm = useCallback((helm: Helm | null) => {
    setCharacter((prev) => ({
      ...prev,
      sheet: {
        ...prev.sheet,
        helm: helm?.name === prev.sheet.helm?.name ? null : helm,
      },
    }));
  }, []);

  const addItem = useCallback((item: Item) => {
    setCharacter((prev) => ({
      ...prev,
      sheet: {
        ...prev.sheet,
        items: [...prev.sheet.items, item],
      },
    }));
  }, []);

  const removeItem = useCallback((item: Item) => {
    setCharacter((prev) => ({
      ...prev,
      sheet: {
        ...prev.sheet,
        items: [...prev.sheet.items.filter((i) => i.name !== item.name)],
      },
    }));
  }, []);

  const addReward = useCallback((reward: Reward, equipment: Equipment) => {
    setSelectedReward({ reward, equipment });
  }, []);

  return (
    <CreateContext.Provider
      value={{
        experienceBase,
        selectedCulture,
        addCulture,
        selectedCalling,
        addCalling,
        saveCharacter,
        addPersonality,
        setSkillValue,
        setCombatCapabilities,
        character: rewardedCharacter,
        addWeapon,
        addArmor,
        addShield,
        addHelm,
        addItem,
        removeItem,
        selectedReward,
        addReward,
      }}
    >
      {children}
    </CreateContext.Provider>
  );
}

export default CreateContext;
