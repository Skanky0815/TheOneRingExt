import { EXTENSION_ID } from "../../libs/extension";
import {
  evaluateRoll,
  type EvaluationPlan,
  type FeatFace,
  type TorDice,
} from "./evaluateRoll";
import { MAX_SUCCESS_DICE } from "./nativeDice";
import type { RollMetadata } from "./rollProviders";

export const TOR_ROLL_CHANNEL = `${EXTENSION_ID}/tor-roll/v1`;
export type PresentedRoll = RollMetadata & {
  version: 1;
  provider: "native";
  plan: EvaluationPlan;
  dice: TorDice;
};
/** Einzelner privater W6 für die Attributreihe, keine Fertigkeitsprobe. */
export type AttributeRoll = RollMetadata & {
  version: 1;
  provider: "native";
  kind: "attribute";
  visibility: "self";
  dice: { featDice: []; successDice: [number] };
};
export type BoardRoll = PresentedRoll | AttributeRoll;
export function isAttributeRoll(roll: BoardRoll): roll is AttributeRoll {
  return "kind" in roll && roll.kind === "attribute";
}
const record = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Kein Objekt");
  return value as Record<string, unknown>;
};
const text = (value: unknown) => {
  if (typeof value !== "string" || !value.trim() || value.length > 200)
    throw new Error("Ungültiger Text");
  return value;
};

/** Nur vollständige öffentliche Ergebnisse des aktuellen Raums übernehmen. */
export function parsePublicRoll(
  value: unknown,
  roomId: string,
): PresentedRoll | null {
  try {
    const raw = record(value);
    if (
      raw.version !== 1 ||
      raw.kind === "attribute" ||
      raw.roomId !== roomId ||
      raw.visibility !== "everyone" ||
      raw.provider !== "native"
    )
      return null;
    const plan = record(raw.plan),
      feat = record(plan.featDice),
      conditions = record(plan.conditions),
      dice = record(raw.dice);
    if (
      (plan.magical !== undefined && typeof plan.magical !== "boolean") ||
      (plan.magical === true
        ? !(feat.count === 0 && feat.keep === "none")
        : !(feat.count === 1 && feat.keep === "single") &&
          !(
            feat.count === 2 &&
            (feat.keep === "best" || feat.keep === "worst")
          ))
    )
      return null;
    if (
      typeof conditions.weary !== "boolean" ||
      typeof conditions.miserable !== "boolean" ||
      !Number.isSafeInteger(plan.successDice) ||
      Number(plan.successDice) < 0 ||
      Number(plan.successDice) > MAX_SUCCESS_DICE ||
      !Number.isSafeInteger(plan.targetNumber) ||
      Number(plan.targetNumber) < 0 ||
      Number(plan.targetNumber) > 1000 ||
      !Number.isSafeInteger(raw.timestamp) ||
      Number(raw.timestamp) < 0
    )
      return null;
    if (!Array.isArray(dice.featDice) || !Array.isArray(dice.successDice))
      return null;
    const result: PresentedRoll = {
      version: 1,
      rollId: text(raw.rollId),
      roomId: text(raw.roomId),
      playerId: text(raw.playerId),
      playerName: text(raw.playerName),
      label: text(raw.label),
      timestamp: Number(raw.timestamp),
      visibility: "everyone",
      provider: "native",
      plan: {
        ...(plan.magical === true ? { magical: true } : {}),
        featDice: {
          count: feat.count as 0 | 1 | 2,
          keep: feat.keep as EvaluationPlan["featDice"]["keep"],
        },
        successDice: Number(plan.successDice),
        targetNumber: Number(plan.targetNumber),
        conditions: {
          weary: conditions.weary,
          miserable: conditions.miserable,
        },
      },
      dice: {
        featDice: [...dice.featDice] as FeatFace[],
        successDice: [...dice.successDice] as number[],
      },
    };
    evaluateRoll(result.plan, result.dice);
    return result;
  } catch {
    return null;
  }
}

/** Begrenzte Duplikaterkennung; Empfang erzeugt niemals Würfel oder Speicherzugriffe. */
export class RollInbox {
  private seen = new Set<string>();
  remember(roll: Pick<PresentedRoll, "roomId" | "rollId">) {
    const key = JSON.stringify([roll.roomId, roll.rollId]);
    if (this.seen.has(key)) return false;
    this.seen.add(key);
    if (this.seen.size > 200)
      this.seen.delete(this.seen.values().next().value!);
    return true;
  }
  receive(value: unknown, roomId: string) {
    const roll = parsePublicRoll(value, roomId);
    return roll && this.remember(roll) ? roll : null;
  }
}

/** Local-only transport/URL parser; never use this to accept private remote rolls. */
export function parseLocalRoll(
  value: unknown,
  roomId: string,
): BoardRoll | null {
  try {
    const raw = record(value);
    if (raw.kind === "attribute") {
      const dice = record(raw.dice);
      if (
        raw.version !== 1 ||
        raw.provider !== "native" ||
        raw.roomId !== roomId ||
        raw.visibility !== "self" ||
        !Number.isSafeInteger(raw.timestamp) ||
        Number(raw.timestamp) < 0 ||
        !Array.isArray(dice.featDice) ||
        dice.featDice.length !== 0 ||
        !Array.isArray(dice.successDice) ||
        dice.successDice.length !== 1 ||
        !Number.isInteger(dice.successDice[0]) ||
        dice.successDice[0] < 1 ||
        dice.successDice[0] > 6
      )
        return null;
      return {
        version: 1,
        provider: "native",
        kind: "attribute",
        visibility: "self",
        rollId: text(raw.rollId),
        roomId: text(raw.roomId),
        playerId: text(raw.playerId),
        playerName: text(raw.playerName),
        label: text(raw.label),
        timestamp: Number(raw.timestamp),
        dice: { featDice: [], successDice: [dice.successDice[0]] },
      };
    }
    if (raw.visibility === "self") {
      const parsed = parsePublicRoll(
        { ...raw, visibility: "everyone" },
        roomId,
      );
      return parsed && { ...parsed, visibility: "self" };
    }
    return parsePublicRoll(raw, roomId);
  } catch {
    return null;
  }
}
