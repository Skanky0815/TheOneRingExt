import { describe, expect, it } from "vitest";
import { PREPARED_PATRONS } from "./PreparedPatrons";
import { findPatron, startingFellowship } from "./Patrons";

describe("Vorläufige Gönner", () => {
  it.each(PREPARED_PATRONS)(
    "verhindert unbestätigte Boni für $name",
    (patron) => {
      expect(() => startingFellowship(4, patron.id)).toThrow();
      expect(findPatron(patron.id)).toBeUndefined();
      expect(findPatron(patron.name)).toBeUndefined();
    },
  );
});
