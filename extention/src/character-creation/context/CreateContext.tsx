import { isInitialVirtue, type InitialVirtue } from "../../assets/Virtues";
import { applyInitialVirtue } from "../helper/applyInitialVirtue";
import { cultureEquipmentProblem } from "../../assets/cultureEquipment";
import { useDraftState, DraftContext } from "../drafts/context";
import { CHARACTER_DATA_VERSION } from "../../storage/characterVersion";
import { useUnsavedChanges } from "../../hook/useUnsavedChanges";
import type { Portrait } from "../../portraits/portrait";
import { creationProblems } from "../helper/validateCreation";
import { cultureProblems } from "../helper/validateCulture";
import { findPatron, startingFellowship } from "../../assets/Patrons";
import {
  applyCreationSources,
  sameStartingValues,
  type CultureChoices,
} from "../helper/creationSources";
import { initialCurrentStats } from "../../character-sheet/helper/currentStats";
import usePlayerScope from "../../hook/usePlayerScope";
import { useStandalone } from "../../context/StandaloneContext";
import type { Attribute, Culture, Skill } from "../../assets/Cultuers.ts";
import {
  createContext,
  type ReactNode,
  useCallback,
  useMemo,
  useState,
  useRef,
  useContext,
} from "react";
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
import type { Reward } from "../../assets/Rewards.ts";
import applyInitialReward from "../helper/applyInitialReward.ts";
import updateWeapon from "../helper/updateWeapon.ts";

interface CreateContextValue {
  experienceBase: {
    skills: Record<string, number>;
    combatCapabilities: Record<string, number>;
  };
  selectedCulture: Culture | null;
  cultureChoices: CultureChoices | null;
  callingFavorites: string[];
  callingSpecialization?: string;
  patronSelection: { id: string; base: number } | null;
  setPatron: (id: string, base: number) => void;
  addCulture: (
    culture: Culture,
    selectedAttributeRow: number,
    selectedFeatures: string[],
    selectedCombatCapabilities: CombatCapability[],
    bonusAttribute?: keyof Attribute,
    favoriteSkill?: string,
  ) => void;
  selectedCalling: Calling | null;
  addCalling: (
    calling: Calling,
    selectedFavoriteSkill: string[],
    specialization?: string,
  ) => void;
  addPersonality: (name: string) => void;
  portraitChoice: string | null;
  setPortrait: (portrait: Portrait | null, choice?: string | null) => void;
  setSkillValue: (skill: Skill, newValue: number) => void;
  setCombatCapabilities: (
    combatCapability: CombatCapability,
    newValue: number,
  ) => void;
  saveCharacter: () => void;
  isSaving: boolean;
  creationError: string | null;
  character: Character;
  addWeapon: (weapon: Weapon) => void;
  addArmor: (armor: Armor | null) => void;
  addShield: (shield: Shield | null) => void;
  addHelm: (helm: Helm | null) => void;
  addItem: (item: Item) => void;
  removeItem: (item: Item) => void;
  selectedVirtue: InitialVirtue | null;
  setVirtue: (choice: InitialVirtue | null) => void;
  selectedReward: { reward: Reward; equipment: Equipment } | null;
  addReward: (reward: Reward, equipment: Equipment) => void;
}

const CreateContext = createContext<CreateContextValue | undefined>(undefined);

export function CreateContextProvider({
  children,
  persist = createCharacter,
  onSaved,
}: {
  children?: ReactNode;
  persist?: (character: Character) => Promise<Character>;
  onSaved?: (character: Character) => void;
}) {
  usePlayerScope();
  const standalone = useStandalone();
  const draftSession = useContext(DraftContext);
  const saving = useRef(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [portraitChoice, setPortraitChoice] = useDraftState<string | null>(
    "portraitChoice",
    null,
  );
  const [creationError, setCreationError] = useState<string | null>(null);
  // Die kulturellen Startwerte überleben das Aus-/Einblenden des Erfahrungsschritts.
  const [experienceBase, setExperienceBase] = useDraftState<
    CreateContextValue["experienceBase"]
  >("experienceBase", { skills: {}, combatCapabilities: {} });
  const [selectedCulture, setSelectedCulture] = useDraftState<Culture | null>(
    "selectedCulture",
    null,
  );
  const [patronSelection, setPatronSelection] = useDraftState<
    CreateContextValue["patronSelection"]
  >("patronSelection", null);
  const [cultureChoices, setCultureChoices] =
    useDraftState<CultureChoices | null>("cultureChoices", null);
  const [callingFavorites, setCallingFavorites] = useDraftState<string[]>(
    "callingFavorites",
    [],
  );
  const [callingSpecialization, setCallingSpecialization] = useDraftState<
    string | undefined
  >("callingSpecialization", undefined);
  const [selectedCalling, setSelectedCalling] = useDraftState<Calling | null>(
    "selectedCalling",
    null,
  );
  const [selectedVirtue, setSelectedVirtue] =
    useDraftState<InitialVirtue | null>("selectedVirtue", null);
  const setVirtue = useCallback(
    (choice: InitialVirtue | null) => {
      if (choice !== null && !isInitialVirtue(choice)) {
        setCreationError("Bitte einen gültigen Anfangsvorteil wählen.");
        return;
      }
      setSelectedVirtue(choice);
      setCreationError(null);
    },
    [setSelectedVirtue],
  );
  const [selectedReward, setSelectedReward] = useDraftState<{
    reward: Reward;
    equipment: Equipment;
  } | null>("selectedReward", null);
  const [character, setCharacter] = useDraftState<Character>("character", {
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
  const [initialCharacter] = useState(character);
  useUnsavedChanges(
    !draftSession &&
      !hasSaved &&
      (character !== initialCharacter ||
        !!selectedCulture ||
        !!selectedCalling ||
        !!patronSelection ||
        !!selectedReward ||
        !!selectedVirtue),
  );

  const createCharacterMutation = useMutation({
    mutationFn: persist,
    onSuccess: async (created) => {
      setHasSaved(true);
      try {
        draftSession?.clear();
      } catch (error) {
        setCreationError(
          `Der Charakter wurde gespeichert. Der Entwurf konnte nicht entfernt werden: ${error instanceof Error ? error.message : "Speicherfehler"}`,
        );
      }
      if (standalone) {
        onSaved?.(created);
        return;
      }
      // Character changes already travel through the local storage event channel.
      // Sending the portrait through Owlbear's size-limited broadcast can fail.
      await OBR.notification
        .show("Charakter wurde erstellt", "SUCCESS")
        .catch(() => {});
      try {
        await OBR.popover.close("character-create");
      } catch {
        setCreationError(
          "Der Charakter wurde gespeichert. Das Erstellungsfenster konnte nicht automatisch geschlossen werden; bitte selbst schließen.",
        );
      }
    },
    onError: (error) => {
      saving.current = false;
      setCreationError(error.message);
      if (!standalone)
        void OBR.notification
          .show("Fehler beim Erstellen des Charakters", "ERROR")
          .catch(() => {});
    },
  });

  // Der Entwurf enthält immer die Grundausrüstung. Die einzige Anfangsbelohnung
  // wird daraus abgeleitet, sodass Wechsel und erneute Auswahl keine Boni stapeln.
  const rewardedCharacter = useMemo(() => {
    const sheet = applyInitialVirtue(
      applyInitialReward(
        applyCreationSources(
          character.sheet,
          selectedCulture,
          cultureChoices?.features ?? [],
          selectedCalling,
          callingFavorites,
          cultureChoices?.favoriteSkill,
          callingSpecialization,
        ),
        selectedReward,
      ),
      selectedVirtue,
    );
    return {
      ...character,
      sheet: patronSelection
        ? {
            ...sheet,
            patreon: findPatron(patronSelection.id)!.name,
            fellowship: startingFellowship(
              patronSelection.base,
              patronSelection.id,
            ),
          }
        : sheet,
    };
  }, [
    character,
    selectedReward,
    selectedVirtue,
    selectedCulture,
    cultureChoices,
    selectedCalling,
    callingFavorites,
    callingSpecialization,
    patronSelection,
  ]);

  const setPatron = useCallback(
    (id: string, base: number) => {
      startingFellowship(base, id);
      setPatronSelection({ id, base });
    },
    [setPatronSelection],
  );

  const saveCharacter = useCallback(() => {
    if (saving.current) return;
    const problems = creationProblems(rewardedCharacter, {
      culture: selectedCulture,
      cultureChoices,
      calling: selectedCalling,
      callingFavorites,
      callingSpecialization,
      hasPatron: Boolean(patronSelection),
      base: experienceBase,
    });
    if (problems.length) {
      setCreationError(problems.join(" "));
      return;
    }
    saving.current = true;
    setCreationError(null);
    createCharacterMutation.mutate({
      ...rewardedCharacter,
      dataVersion: CHARACTER_DATA_VERSION,
      name: rewardedCharacter.name.trim(),
      sheet: {
        ...rewardedCharacter.sheet,
        currentStats: initialCurrentStats(rewardedCharacter.sheet),
      },
      id: uuidv4(),
    });
  }, [
    rewardedCharacter,
    createCharacterMutation,
    selectedCulture,
    cultureChoices,
    selectedCalling,
    callingFavorites,
    callingSpecialization,
    patronSelection,
    experienceBase,
  ]);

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
      bonusAttribute?: keyof Attribute,
      favoriteSkill?: string,
    ) => {
      if (
        cultureProblems(culture).length > 0 ||
        !culture.attributeTables[selectedAttributeRow] ||
        !culture.culturalBlessing.length ||
        (culture.attributeBonus && !bonusAttribute) ||
        (culture.favoriteSkillOptions &&
          !culture.favoriteSkillOptions.some((name) => name === favoriteSkill))
      ) {
        setCreationError("Die ausgewählte Kultur ist noch unvollständig.");
        if (!standalone)
          void OBR.notification.show(
            "Die ausgewählte Kultur ist noch unvollständig.",
            "ERROR",
          );
        return;
      }
      const attributes = { ...culture.attributeTables[selectedAttributeRow] };
      if (bonusAttribute)
        attributes[bonusAttribute] += culture.attributeBonus ?? 0;
      const newBase = {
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
      };
      const preserveExperience =
        selectedCulture?.name === culture.name &&
        sameStartingValues(experienceBase, newBase);
      setExperienceBase(newBase);
      setCultureChoices({
        attributeRow: selectedAttributeRow,
        bonusAttribute,
        ...(culture.favoriteSkillOptions ? { favoriteSkill } : {}),
        features: [...selectedFeatures],
        combatCapabilities: selectedCombatCapabilities.map((value) => ({
          ...value,
        })),
      });

      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          culture: culture.name,
          blessing: culture.culturalBlessing[0].name,
          features: [...selectedFeatures],
          strength: attributes.strength ?? 0,
          endurance:
            (culture.derivedStats.endurance ?? 0) + (attributes.strength ?? 0),
          heart: attributes.heart ?? 0,
          hope: (culture.derivedStats.hope ?? 0) + (attributes.heart ?? 0),
          wits: attributes.wits ?? 0,
          parry: (culture.derivedStats.parry ?? 0) + (attributes.wits ?? 0),
          skills: {
            strength: culture.skills.strength.map((skill) => ({
              name: skill.name,
              value: preserveExperience
                ? (prev.sheet.skills.strength.find(
                    (previous) => previous.name === skill.name,
                  )?.value ?? skill.value)
                : skill.value,
              favorite: skill.favorite ?? false,
            })),
            heart: culture.skills.heart.map((skill) => ({
              name: skill.name,
              value: preserveExperience
                ? (prev.sheet.skills.heart.find(
                    (previous) => previous.name === skill.name,
                  )?.value ?? skill.value)
                : skill.value,
              favorite: skill.favorite ?? false,
            })),
            wits: culture.skills.wits.map((skill) => ({
              name: skill.name,
              value: preserveExperience
                ? (prev.sheet.skills.wits.find(
                    (previous) => previous.name === skill.name,
                  )?.value ?? skill.value)
                : skill.value,
              favorite: skill.favorite ?? false,
            })),
          },
          combatCapabilities: prev.sheet.combatCapabilities.map(
            (capability) => {
              const selected = selectedCombatCapabilities.find(
                (c) => c.name === capability.name,
              );

              return {
                ...capability,
                value: preserveExperience
                  ? capability.value
                  : (selected?.value ?? 0),
              };
            },
          ),
        },
      }));
      setSelectedCulture(culture);
    },
    [
      setCharacter,
      setSelectedCulture,
      setCultureChoices,
      setExperienceBase,
      selectedCulture,
      experienceBase,
      standalone,
    ],
  );

  const addCalling = useCallback(
    (
      calling: Calling,
      selectedFavoriteSkill: string[],
      specialization?: string,
    ) => {
      if (
        calling.distinctiveFeatureOptions &&
        !calling.distinctiveFeatureOptions.includes(specialization ?? "")
      ) {
        setCreationError("Bitte eine gültige Feindart für Feindwissen wählen.");
        return;
      }
      setCreationError(null);
      setCallingSpecialization(
        calling.distinctiveFeatureOptions ? specialization : undefined,
      );
      setSelectedCalling(calling);
      setCallingFavorites([...selectedFavoriteSkill]);
    },
    [setSelectedCalling, setCallingFavorites, setCallingSpecialization],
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
    [setCharacter],
  );

  const addWeapon = useCallback(
    (weapon: Weapon) => {
      const problem = cultureEquipmentProblem(selectedCulture, weapon);
      if (
        problem &&
        !character.sheet.weapons.some((entry) => entry.name === weapon.name)
      ) {
        setCreationError(problem);
        return;
      }
      setCreationError(null);
      setCharacter((prev) => {
        return {
          ...prev,
          sheet: {
            ...prev.sheet,
            weapons: updateWeapon(prev.sheet.weapons, weapon),
          },
        };
      });
    },
    [setCharacter, selectedCulture, character.sheet.weapons],
  );

  const addArmor = useCallback(
    (armor: Armor | null) => {
      const problem = armor && cultureEquipmentProblem(selectedCulture, armor);
      if (problem && character.sheet.armor?.name !== armor?.name) {
        setCreationError(problem);
        return;
      }
      setCreationError(null);
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          armor: armor?.name === prev.sheet.armor?.name ? null : armor,
        },
      }));
    },
    [setCharacter, selectedCulture, character.sheet.armor],
  );
  const addShield = useCallback(
    (shield: Shield | null) => {
      const problem =
        shield && cultureEquipmentProblem(selectedCulture, shield);
      if (problem && character.sheet.shield?.name !== shield?.name) {
        setCreationError(problem);
        return;
      }
      setCreationError(null);
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          shield: shield?.name === prev.sheet.shield?.name ? null : shield,
        },
      }));
    },
    [setCharacter, selectedCulture, character.sheet.shield],
  );
  const addHelm = useCallback(
    (helm: Helm | null) => {
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          helm: helm?.name === prev.sheet.helm?.name ? null : helm,
        },
      }));
    },
    [setCharacter],
  );

  const addItem = useCallback(
    (item: Item) => {
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          items: [...prev.sheet.items, item],
        },
      }));
    },
    [setCharacter],
  );

  const removeItem = useCallback(
    (item: Item) => {
      setCharacter((prev) => ({
        ...prev,
        sheet: {
          ...prev.sheet,
          items: [...prev.sheet.items.filter((i) => i.name !== item.name)],
        },
      }));
    },
    [setCharacter],
  );

  const addReward = useCallback(
    (reward: Reward, equipment: Equipment) => {
      setSelectedReward({ reward, equipment });
    },
    [setSelectedReward],
  );

  return (
    <CreateContext.Provider
      value={{
        experienceBase,
        selectedCulture,
        cultureChoices,
        callingFavorites,
        callingSpecialization,
        patronSelection,
        setPatron,
        addCulture,
        selectedCalling,
        addCalling,
        portraitChoice,
        setPortrait: (portrait, choice = null) => {
          setCharacter((previous) => ({ ...previous, portrait }));
          setPortraitChoice(portrait ? choice : null);
        },
        saveCharacter,
        isSaving: createCharacterMutation.isPending || hasSaved,
        creationError,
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
        selectedVirtue,
        setVirtue,
        selectedReward,
        addReward,
      }}
    >
      {children}
    </CreateContext.Provider>
  );
}

export default CreateContext;
