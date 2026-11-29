import type { SkillRollPlan } from "./rollPlan";
import type { FeatFace, TorDice } from "./evaluateRoll";
import { RollStartError } from "../../libs/rollErrors";

/** Technische Grenze für Darstellung und Broadcast, keine Spielregel. */
export const MAX_SUCCESS_DICE = 100;
const UINT32_RANGE = 0x1_0000_0000;
export const randomUint32 = () => crypto.getRandomValues(new Uint32Array(1))[0];

/** Rejection Sampling vermeidet die Verzerrung durch bloßes Modulo. */
export function randomFace(sides: number, next = randomUint32): number {
  if (![6, 12].includes(sides))
    throw new RollStartError("Unbekannter Würfeltyp.");
  const limit = Math.floor(UINT32_RANGE / sides) * sides;
  for (let attempt = 0; attempt < 128; attempt++) {
    const value = next();
    if (!Number.isInteger(value) || value < 0 || value >= UINT32_RANGE)
      throw new RollStartError("Die Zufallsquelle liefert ungültige Werte.");
    if (value < limit) return (value % sides) + 1;
  }
  throw new RollStartError("Die Zufallsquelle konnte keinen Wurf erzeugen.");
}

export function rollNativeDice(
  plan: SkillRollPlan,
  next = randomUint32,
): TorDice {
  if (
    (plan.magical
      ? plan.featDice.count !== 0 || plan.featDice.keep !== "none"
      : ![1, 2].includes(plan.featDice.count)) ||
    !Number.isInteger(plan.successDice) ||
    plan.successDice < 0 ||
    plan.successDice > MAX_SUCCESS_DICE
  )
    throw new RollStartError(
      `Eigene Würfel unterstützen bis zu ${MAX_SUCCESS_DICE} Erfolgswürfel pro Probe.`,
    );
  try {
    return {
      featDice: Array.from({ length: plan.featDice.count }, (): FeatFace => {
        const value = randomFace(12, next);
        return value === 11 ? "eye" : value === 12 ? "gandalf" : value;
      }),
      successDice: Array.from({ length: plan.successDice }, () =>
        randomFace(6, next),
      ),
    };
  } catch (error) {
    if (error instanceof RollStartError) throw error;
    throw new RollStartError(
      "Die sichere Zufallsquelle ist nicht verfügbar. Bitte die Browser-Unterstützung für sichere Zufallszahlen prüfen.",
    );
  }
}
