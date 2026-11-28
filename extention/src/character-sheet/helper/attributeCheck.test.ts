import { describe, expect, it } from "vitest";
import {
  getAttributeTargetNumber,
  isSuccessfulAttributeCheck,
} from "./attributeCheck";

describe.each([
  { attribute: "Kraft", value: 6, targetNumber: 14 },
  { attribute: "Mut", value: 5, targetNumber: 15 },
  { attribute: "Verstand", value: 4, targetNumber: 16 },
])("reguläre Probe auf $attribute", ({ value, targetNumber }) => {
  it("berechnet den Schwellenwert aus dem Attributwert", () => {
    expect(getAttributeTargetNumber(value)).toBe(targetNumber);
  });
  it.each([
    { offset: -1, successful: false },
    { offset: 0, successful: true },
    { offset: 1, successful: true },
  ])(
    "wertet SW + $offset mit Erfolg=$successful aus",
    ({ offset, successful }) => {
      expect(
        isSuccessfulAttributeCheck(
          targetNumber + offset,
          getAttributeTargetNumber(value),
        ),
      ).toBe(successful);
    },
  );
});
