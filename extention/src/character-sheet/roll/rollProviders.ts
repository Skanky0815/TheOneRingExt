import type { TorDice } from "./evaluateRoll";
import type { SkillRollPlan } from "./rollPlan";
import { rollNativeDice } from "./nativeDice";

export type RollVisibility = "everyone" | "self";
export type RollMetadata = {
  rollId: string;
  roomId: string;
  playerId: string;
  playerName: string;
  label: string;
  timestamp: number;
  visibility: RollVisibility;
};
/** Injectable only for deterministic tests; production always rolls locally. */
export type DiceProvider = (
  plan: SkillRollPlan,
  metadata: RollMetadata,
  options: { signal: AbortSignal },
) => Promise<TorDice>;

export const nativeDiceProvider: DiceProvider = async (
  plan,
  _metadata,
  { signal },
) => {
  signal.throwIfAborted();
  return rollNativeDice(plan);
};
