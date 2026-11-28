import type { CurrentStatsOptions, CurrentStats } from "../helper/currentStats";
import { useEffect } from "react";
import usePlayerScope from "../../hook/usePlayerScope";
import { useCharacterChanges } from "../../storage/changes";
import { isSuccessfulAttributeCheck } from "../helper/attributeCheck.ts";
import OBR from "@owlbear-rodeo/sdk";
import { createContext, type ReactNode, useCallback, useMemo } from "react";
import {
  type Armor,
  type Helm,
  type Shield,
  type Weapon as WeaponGear,
} from "../../assets/WarGear.ts";
import { type Override, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCharacterForRoom, updateCharacter, updateCurrentStats } from "../action/character.ts";
import { ID } from "../../App.tsx";
import {
  DICE_PLUS_CHANNELS,
  type RollRequest,
  type RollResult,
  rollResultChannel,
  type RollTarget,
} from "../../libs/dicePlus.ts";
import { CombatCapabilities } from "../../assets/CombatCapabilities.ts";
import type {
  HeartSkills,
  StrengthSkills,
  WitsSkills,
} from "../../assets/Skills.ts";

export type Sheet = {
  currentStats: CurrentStats;
  treasure: number;
  adventure: number;
  skill: number;
  fellowship: number;
  culture: string;
  blessing: string;
  calling: string;
  shadowPath: string;
  patreon: string;
  features: string[];
  flaws: string[];
  strength: number;
  endurance: number;
  heart: number;
  hope: number;
  wits: number;
  parry: number;
  skills: Skills;
  combatCapabilities: CombatCapability[];
  weapons: Weapon[];
  armor: Armor | null;
  helm: Helm | null;
  shield: Shield | null;
  items: Item[];
  rewards: string[];
};

export type Weapon = Override<
  WeaponGear,
  {
    injury: number | null;
  }
>;

export type Item = {
  name: string;
  skill: StrengthSkills | HeartSkills | WitsSkills;
};

export type CombatCapability = {
  name: CombatCapabilities;
  value: number;
};

export type Skills = {
  strength: Skill[];
  heart: Skill[];
  wits: Skill[];
};

export type Skill = {
  name: StrengthSkills | HeartSkills | WitsSkills;
  value: number;
  favorite: boolean;
};

export type Character = {
  id: string;
  roomId: string | null;
  name: string;
  sheet: Sheet;
};

export interface RollOptions {
  diceNotation: string;
  rollTarget?: RollTarget;
  showResults?: boolean;
  label: string;
}

interface CharacterSheetContextValue {
  character: Character | undefined;
  isLoading: boolean;
  error?: Error | null;
  retry?: () => void;
  saveCurrentStats: (patch: Partial<CurrentStats>, options?: CurrentStatsOptions) => Promise<void>;
  setMetadataValue: (key: string, value: number) => Promise<void>;
  attributeCheck: (options: RollOptions, targetNumber: number) => Promise<void>;
  attackCheck: (weapon: Weapon) => Promise<void>;
}

const CharacterSheetContext = createContext<
  CharacterSheetContextValue | undefined
>(undefined);

export function CharacterSheetProvider({ children }: { children?: ReactNode }) {
  const queryClient = useQueryClient();
  const { playerId, roomId } = usePlayerScope();
  useCharacterChanges();
  const { data: character, isLoading, error, refetch } = useQuery({
    queryKey: ["character", playerId, roomId],
    queryFn: async () => (await fetchCharacterForRoom(roomId)) ?? null,
  });

  useEffect(() => {
    if (character) void OBR.player.setName(character.name);
  }, [character]);

  const setMetadataValue = useCallback(
    async (key: string, value: number) => {
      await updateCharacter(character!.id!, {
        ...character!,
        sheet: { ...character!.sheet, [key]: value },
      });
      queryClient.invalidateQueries({ queryKey: ["character", playerId, roomId] });
    },
    [character, queryClient, playerId, roomId],
  );

  const saveCurrentStats = useCallback(async (patch: Partial<CurrentStats>, options?: CurrentStatsOptions) => {
    if (!character) throw new Error("Kein aktiver Charakter verfügbar.");
    await updateCurrentStats(character.id, patch, options);
    await queryClient.invalidateQueries({ queryKey: ["character", playerId, roomId] });
  }, [character, queryClient, playerId, roomId]);

  const attributeCheck = useCallback(
    (
      {
        diceNotation,
        rollTarget = "everyone",
        showResults = true,
        label,
      }: RollOptions,
      targetNumber: number,
    ): Promise<void> => {
      return new Promise((resolve) => {
        const rollId = `roll_${Date.now()}_${Math.random()
          .toString(36)
          .substring(2, 9)}`;

        const request: RollRequest = {
          rollId,
          playerId: OBR.player.id,
          playerName: character?.name,
          rollTarget,
          diceNotation: `${diceNotation} # ${label}`,
          showResults,
          timestamp: Date.now(),
          source: ID,
        };

        OBR.notification.show("Rolling dice...");

        const unsubscribe = OBR.broadcast.onMessage(
          rollResultChannel(ID),
          (message) => {
            const response = message.data as RollResult;
            if (response.rollId === rollId) {
              if (
                isSuccessfulAttributeCheck(
                  response.result.totalValue,
                  targetNumber,
                )
              ) {
                OBR.notification.show("Attribute Check successful", "SUCCESS");
              } else {
                OBR.notification.show("Attribute Check failed", "ERROR");
              }
              unsubscribe();
              resolve();
            }
          },
        );

        OBR.broadcast.sendMessage(DICE_PLUS_CHANNELS.rollRequest, request, {
          destination: "ALL",
        });
      });
    },
    [character?.name],
  );

  const attackCheck = useCallback((weapon: Weapon): Promise<void> => {
    console.log("attackCheck", weapon);
    return Promise.resolve();
  }, []);

  const value = useMemo<CharacterSheetContextValue>(
    () => ({
      character: character ?? undefined,
      error,
      retry: () => { void refetch(); },
      isLoading,
      setMetadataValue,
      saveCurrentStats,
      attributeCheck,
      attackCheck,
    }),
    [character, isLoading, error, refetch, setMetadataValue, saveCurrentStats, attributeCheck, attackCheck],
  );

  return (
    <CharacterSheetContext.Provider value={value}>
      {children}
    </CharacterSheetContext.Provider>
  );
}

export default CharacterSheetContext;
