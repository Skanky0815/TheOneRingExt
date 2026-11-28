import { requestDicePlusRoll } from "../../libs/dicePlusClient";
import { decodeDicePlusTorRoll } from "../../libs/dicePlusTorAdapter";
import { EXTENSION_ID } from "../../libs/extension";
import type { RollTarget } from "../../libs/dicePlus";
import type { TorDice } from "./evaluateRoll";
import { dicePlusNotation, type SkillRollPlan } from "./rollPlan";
import { rollNativeDice } from "./nativeDice";

export type DiceProviderId = "native" | "dicePlus";
export type RollMetadata = {
  rollId: string;
  roomId: string;
  playerId: string;
  playerName: string;
  label: string;
  timestamp: number;
  visibility: RollTarget;
};
export type DiceProvider = (
  plan: SkillRollPlan,
  metadata: RollMetadata,
  options: { signal: AbortSignal },
) => Promise<TorDice>;

export const ROLL_PROVIDERS: Record<DiceProviderId, DiceProvider> = {
  native: async (plan, _metadata, { signal }) => {
    if (signal.aborted)
      throw new DOMException("Wurf abgebrochen.", "AbortError");
    return rollNativeDice(plan);
  },
  dicePlus: async (plan, metadata, options) =>
    decodeDicePlusTorRoll(
      await requestDicePlusRoll(
        {
          rollId: metadata.rollId,
          playerId: metadata.playerId,
          playerName: metadata.playerName,
          rollTarget: metadata.visibility,
          timestamp: metadata.timestamp,
          source: EXTENSION_ID,
          diceNotation: `${dicePlusNotation(plan)} # ${metadata.label} Rohwurf 11 Auge 12 Gandalf`,
          showResults: false,
        },
        options,
      ),
      plan,
    ),
};
