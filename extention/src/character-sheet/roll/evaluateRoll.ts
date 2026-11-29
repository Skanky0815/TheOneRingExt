import type { SkillRollPlan } from "./rollPlan";

export type FeatFace = number | "eye" | "gandalf";
export type TorDice = { featDice: FeatFace[]; successDice: number[] };
export type EvaluationPlan = Pick<
  SkillRollPlan,
  "featDice" | "successDice" | "targetNumber" | "conditions" | "magical"
>;
export type RollOutcome = {
  successful: boolean;
  degree: "failure" | "success" | "great" | "extraordinary";
  reason: "gandalf" | "miserable-eye" | "target" | "magical";
  chosenFeatIndex: number | null;
  featFace: FeatFace | null;
  total: number;
  targetNumber: number;
  successIcons: number;
  ignoredSuccessDice: number;
  conditions: SkillRollPlan["conditions"];
};

/** Reine TOR-Auswertung; Anbieter liefern Zahlen 1–10 oder ausdrücklich benannte Sonderseiten. */
export function evaluateRoll(plan: EvaluationPlan, dice: TorDice): RollOutcome {
  if (plan.magical !== undefined && typeof plan.magical !== "boolean")
    throw new Error("Ungültiger Modus für magischen Erfolg.");
  if (
    plan.magical
      ? plan.featDice.count !== 0 || plan.featDice.keep !== "none"
      : !(
          (plan.featDice.count === 1 && plan.featDice.keep === "single") ||
          (plan.featDice.count === 2 &&
            ["best", "worst"].includes(plan.featDice.keep))
        )
  )
    throw new Error("Heldenwürfel passen nicht zum Probenmodus.");
  if (
    dice.featDice.length !== plan.featDice.count ||
    dice.successDice.length !== plan.successDice
  )
    throw new Error("Würfelanzahl stimmt nicht mit der Probe überein.");
  if (
    dice.featDice.some(
      (face) =>
        face !== "eye" &&
        face !== "gandalf" &&
        (!Number.isInteger(face) || Number(face) < 1 || Number(face) > 10),
    ) ||
    dice.successDice.some(
      (value) => !Number.isInteger(value) || value < 1 || value > 6,
    )
  )
    throw new Error("Ungültige TOR-Würfelseite.");
  if (!Number.isSafeInteger(plan.targetNumber) || plan.targetNumber < 0)
    throw new Error("Ungültiger Schwellenwert.");
  const rank = (face: FeatFace) =>
    face === "eye" ? 0 : face === "gandalf" ? 11 : face;
  let chosenFeatIndex = 0;
  for (let index = 1; index < dice.featDice.length; index++) {
    const difference =
      rank(dice.featDice[index]) - rank(dice.featDice[chosenFeatIndex]);
    if (
      (plan.featDice.keep === "best" && difference > 0) ||
      (plan.featDice.keep === "worst" && difference < 0)
    )
      chosenFeatIndex = index;
  }
  const featFace = plan.magical ? null : dice.featDice[chosenFeatIndex];
  const ignoredSuccessDice = plan.conditions.weary
    ? dice.successDice.filter((value) => value <= 3).length
    : 0;
  const total =
    (typeof featFace === "number" ? featFace : 0) +
    dice.successDice.reduce(
      (sum, value) => sum + (plan.conditions.weary && value <= 3 ? 0 : value),
      0,
    );
  const successIcons = dice.successDice.filter((value) => value === 6).length;
  const reason = plan.magical
    ? "magical"
    : featFace === "gandalf"
      ? "gandalf"
      : featFace === "eye" && plan.conditions.miserable
        ? "miserable-eye"
        : "target";
  const successful =
    reason === "magical" ||
    reason === "gandalf" ||
    (reason !== "miserable-eye" && total >= plan.targetNumber);
  return {
    successful,
    degree: !successful
      ? "failure"
      : successIcons >= 2
        ? "extraordinary"
        : successIcons === 1
          ? "great"
          : "success",
    reason,
    chosenFeatIndex: plan.magical ? null : chosenFeatIndex,
    featFace,
    total,
    targetNumber: plan.targetNumber,
    successIcons,
    ignoredSuccessDice,
    conditions: { ...plan.conditions },
  };
}

export function describeRoll(label: string, result: RollOutcome): string {
  const degree = {
    failure: "Fehlschlag",
    success: "Erfolg",
    great: "Guter Erfolg",
    extraordinary: "Außergewöhnlicher Erfolg",
  }[result.degree];
  if (result.reason === "magical")
    return `${label}: ${degree} · Magischer Erfolg: automatisches Gelingen · ${result.successIcons} Erfolgszeichen`;
  const reason =
    result.reason === "gandalf"
      ? " · Gandalf: automatischer Erfolg"
      : result.reason === "miserable-eye"
        ? " · Auge bei Verzweifelt: automatischer Fehlschlag"
        : result.featFace === "eye"
          ? " · Auge zählt 0"
          : "";
  return (
    `${label}: ${degree} (${result.total} / SW ${result.targetNumber})${reason} · ${result.successIcons} Erfolgszeichen` +
    (result.ignoredSuccessDice
      ? ` · Erschöpft: ${result.ignoredSuccessDice} W6 zählen 0`
      : "")
  );
}
