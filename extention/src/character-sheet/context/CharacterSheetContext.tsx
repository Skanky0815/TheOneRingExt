import { buildSkillRollPlan, dicePlusNotation, type SkillRollPlan } from "../roll/rollPlan";
import { requestDicePlusRoll, DicePlusStartError } from "../../libs/dicePlusClient";
import type { CurrentStatsOptions, CurrentStats } from "../helper/currentStats";
import { useEffect } from "react";
import usePlayerScope from "../../hook/usePlayerScope";
import { useCharacterChanges } from "../../storage/changes";
import { evaluateRoll, describeRoll } from "../roll/evaluateRoll";
import { decodeDicePlusTorRoll } from "../../libs/dicePlusTorAdapter";
import OBR from "@owlbear-rodeo/sdk";
import { createContext, type ReactNode, useCallback, useMemo, useRef } from "react";
import {
  type Armor,
  type Helm,
  type Shield,
  type Weapon as WeaponGear,
} from "../../assets/WarGear.ts";
import { type Override, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchCharacterForRoom, updateCharacter, updateCurrentStats, changeHope } from "../action/character.ts";
import { ID } from "../../App.tsx";
import {
  type RollRequest,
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
  plan: SkillRollPlan;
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

  const pendingRolls = useRef(new Set<AbortController>());
  useEffect(() => () => {
    for (const pending of pendingRolls.current) pending.abort();
    pendingRolls.current.clear();
  }, []);

  const attributeCheck = useCallback(async (
    { plan: selectedPlan, rollTarget = "everyone", showResults = true, label }: RollOptions,
    targetNumber: number,
  ): Promise<void> => {
    if (pendingRolls.current.size > 0) throw new Error("Es läuft bereits eine Probe. Bitte deren Ergebnis abwarten.");
    const controller = new AbortController();
    pendingRolls.current.add(controller);
    let charged = false;
    let sent = false;
    try {
      if (!OBR.isReady) throw new DicePlusStartError("Owlbear Rodeo ist noch nicht bereit.");
      if (targetNumber !== selectedPlan.targetNumber) throw new DicePlusStartError("Der Schwellenwert der Probe ist widersprüchlich.");
      const latest = await fetchCharacterForRoom(roomId);
      if (!latest || latest.id !== selectedPlan.characterId) throw new DicePlusStartError("Der aktive Held hat sich geändert. Bitte die Probe neu öffnen.");
      const findSkill = (hero: Character) => [...hero.sheet.skills.strength, ...hero.sheet.skills.heart, ...hero.sheet.skills.wits]
        .find(skill => skill.name === selectedPlan.skill.name);
      const skill = findSkill(latest);
      if (!skill) throw new DicePlusStartError("Fertigkeit nicht gefunden.");
      let plan = buildSkillRollPlan(latest, skill, targetNumber, selectedPlan.selection);
      if (controller.signal.aborted) throw new DOMException("Wurf abgebrochen.", "AbortError");
      if (plan.hopeCost) {
        const updated = await changeHope(latest.id, -1);
        charged = true;
        // Die Transaktion liefert den aktuellen Stand; für diese Probe gilt Hoffnung VOR den Kosten.
        const beforeCost = { ...updated, sheet: { ...updated.sheet, currentStats: {
          ...updated.sheet.currentStats, hope: updated.sheet.currentStats.hope + 1,
        } } };
        const updatedSkill = findSkill(beforeCost);
        if (!updatedSkill) throw new DicePlusStartError("Fertigkeit nicht gefunden.");
        plan = buildSkillRollPlan(beforeCost, updatedSkill, targetNumber, selectedPlan.selection);
      }
      const notation = dicePlusNotation(plan);
      if (controller.signal.aborted) throw new DOMException("Wurf abgebrochen.", "AbortError");
      const request: RollRequest = {
        rollId: crypto.randomUUID(), playerId: OBR.player.id, playerName: latest.name,
        rollTarget, diceNotation: `${notation} # ${label} Rohwurf 11 Auge 12 Gandalf`, showResults: false,
        timestamp: Date.now(), source: ID,
      };
      void OBR.notification.show("Rolling dice...");
      sent = true;
      const response = await requestDicePlusRoll(request, { signal: controller.signal });
      const outcome = evaluateRoll(plan, decodeDicePlusTorRoll(response, plan));
      if (showResults) void OBR.notification.show(describeRoll(label, outcome), outcome.successful ? "SUCCESS" : "ERROR");
    } catch (error) {
      if (charged && character) {
        if (!sent || error instanceof DicePlusStartError) {
          try { await changeHope(character.id, 1); }
          catch { throw new Error("Wurfstart fehlgeschlagen. Die Hoffnung konnte nicht zurückgebucht werden; bitte den Wert im Bogen prüfen."); }
        } else {
          throw new Error(`${error instanceof Error ? error.message : "Der Wurf ist fehlgeschlagen."} Der Hoffnungspunkt bleibt verbraucht, da der Wurf bereits gestartet sein kann. Vor einem neuen Wurf bitte das Ergebnis prüfen.`, { cause: error });
        }
      }
      throw error;
    } finally { pendingRolls.current.delete(controller); }
  }, [character, roomId]);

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
