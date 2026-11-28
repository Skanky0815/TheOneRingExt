import type { RollResult } from "./dicePlus";
import type { SkillRollPlan } from "../character-sheet/roll/rollPlan";

import type { TorDice } from "../character-sheet/roll/evaluateRoll";

type RawTorRoll = { featDice: number[]; successDice: number[] };

/** Nur vollständige Rohwürfe auswerten; Summen ersetzen keine Einzelwürfel. */
export function decodeDicePlusTorRoll(
  response: RollResult,
  plan: Pick<SkillRollPlan, "featDice" | "successDice">,
): TorDice {
  const groups: unknown = response.result.groups;
  if (!Array.isArray(groups) || groups.length === 0)
    throw new Error(
      "DicePlus liefert keine Einzelwürfel. Die TOR-Probe kann nicht ausgewertet werden.",
    );
  const result: RawTorRoll = { featDice: [], successDice: [] };
  for (const group of groups) {
    if (
      !group ||
      typeof group !== "object" ||
      group.isCondensed ||
      group.isNegative ||
      !["d12", "d6"].includes(group.diceType) ||
      !Array.isArray(group.dice)
    )
      throw new Error(
        "DicePlus liefert unvollständige oder unerwartete Würfelgruppen.",
      );
    const target =
      group.diceType === "d12" ? result.featDice : result.successDice;
    const sides = group.diceType === "d12" ? 12 : 6;
    for (const die of group.dice) {
      if (
        !die ||
        typeof die !== "object" ||
        die.kept !== true ||
        !Number.isInteger(die.value) ||
        die.value < 1 ||
        die.value > sides
      )
        throw new Error(
          "DicePlus liefert ungültige oder bereits aussortierte Einzelwürfel.",
        );
      target.push(die.value);
    }
  }
  if (
    result.featDice.length !== plan.featDice.count ||
    result.successDice.length !== plan.successDice
  )
    throw new Error(
      "Die DicePlus-Würfelanzahl stimmt nicht mit der bestätigten Probe überein.",
    );
  // Bewusste Adapterkonvention für gewöhnliche W12, keine TOR-Unterstützung von DicePlus.
  return {
    ...result,
    featDice: result.featDice.map((value) =>
      value === 11 ? "eye" : value === 12 ? "gandalf" : value,
    ),
  };
}
