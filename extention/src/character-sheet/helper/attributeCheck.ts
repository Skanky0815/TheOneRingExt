import type { Sheet } from "../context/CharacterSheetContext";
/** Schwellenwert einer Attributprobe, getrennt vom zugrunde liegenden Attributwert. */
export function getAttributeTargetNumber(attributeValue: number): number {
  return 20 - attributeValue;
}

/** Reguläre numerische Probe; Sonderwürfelsymbole werden hier nicht ausgewertet. */
export function isSuccessfulAttributeCheck(
  totalValue: number,
  targetNumber: number,
): boolean {
  return totalValue >= targetNumber;
}

export function getSheetAttributeTargetNumber(
  sheet: Sheet | undefined,
  attribute: "strength" | "heart" | "wits",
): number {
  const virtue = sheet?.initialVirtue;
  return (
    getAttributeTargetNumber(sheet?.[attribute] ?? 0) -
    (virtue?.id === "prowess" && virtue.attribute === attribute ? 1 : 0)
  );
}
