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
