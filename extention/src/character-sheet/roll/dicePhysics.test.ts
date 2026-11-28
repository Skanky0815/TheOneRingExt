import { describe, expect, it } from "vitest";
import { DICE_MESHES, center } from "./diceGeometry";
import { labelsForResult, simulateDice, upwardFace } from "./dicePhysics";

describe("Physische Würfeldarstellung", () => {
  it.each(["d6", "d12"] as const)(
    "ordnet bei %s jede Ergebnisfläche vor dem Abspielen eindeutig zu",
    (kind) => {
      const sides = kind === "d6" ? 6 : 12;
      for (let face = 0; face < sides; face++) {
        for (let value = 1; value <= sides; value++) {
          const labels = labelsForResult(
            kind,
            value === 11 ? "eye" : value === 12 ? "gandalf" : value,
            face,
          );
          expect(labels[face]).toBe(value);
          expect([...labels].sort((a, b) => a - b)).toEqual(
            Array.from({ length: sides }, (_, i) => i + 1),
          );
          if (kind === "d6") {
            DICE_MESHES.d6.faces.forEach((indices, index) => {
              const c = center(indices.map((i) => DICE_MESHES.d6.vertices[i]));
              const opposite = DICE_MESHES.d6.faces.findIndex((other) => {
                const o = center(other.map((i) => DICE_MESHES.d6.vertices[i]));
                return c.every((v, i) => Math.abs(v + o[i]) < 0.00001);
              });
              expect(labels[index] + labels[opposite]).toBe(7);
            });
          }
        }
      }
    },
  );
  it("simuliert Bewegung und Kontakte, während alle obenliegenden Werte genau dem Wurf entsprechen", async () => {
    const dice = {
      featDice: ["eye", "gandalf"] as const,
      successDice: [1, 3, 6],
    };
    const motion = await simulateDice(
      { ...dice, featDice: [...dice.featDice] },
      "physics-check",
    );
    expect(motion.collisions).toBeGreaterThan(0);
    expect(motion.dieCollisions).toBeGreaterThan(0);
    expect(motion.frames.length).toBeGreaterThan(90);
    expect(motion.frames[0]).not.toEqual(motion.frames.at(-1));
    motion.dice.forEach((die, i) => {
      const pose = motion.frames.at(-1)![i];
      const top = upwardFace(die.kind, pose);
      expect(top.alignment).toBeGreaterThan(0.98);
      expect(motion.labels[i][top.index]).toBe(
        die.value === "eye" ? 11 : die.value === "gandalf" ? 12 : die.value,
      );
      expect(Math.abs(pose.position[0])).toBeLessThan(8);
      expect(Math.abs(pose.position[2])).toBeLessThan(4.5);
    });
    expect(dice.successDice).toEqual([1, 3, 6]);
  });
  it("stoppt abgebrochene Simulationen und begrenzt nur die Darstellung großer Würfe", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      simulateDice(
        { featDice: [1], successDice: [] },
        "abort",
        controller.signal,
      ),
    ).rejects.toThrow();
    await expect(
      simulateDice({ featDice: [1], successDice: Array(32).fill(1) }, "limit"),
    ).rejects.toThrow("Alle Ergebnisse");
  });
});
