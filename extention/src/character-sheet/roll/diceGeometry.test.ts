import { describe, expect, it } from "vitest";
import {
  alignToFace,
  center,
  DICE_MESHES,
  dot,
  rotatePoint,
} from "./diceGeometry";

describe("3D-Ergebnisflächen", () => {
  it.each(["d6", "d12"] as const)(
    "richtet bei %s jede mögliche Ergebnisfläche eindeutig nach vorne aus",
    (kind) => {
      const mesh = DICE_MESHES[kind];
      expect(mesh.faces).toHaveLength(kind === "d6" ? 6 : 12);
      expect(mesh.vertices).toHaveLength(kind === "d6" ? 8 : 20);
      expect(new Set(mesh.faces.map((face) => face.length))).toEqual(
        new Set([kind === "d6" ? 4 : 5]),
      );
      mesh.faces.forEach((face, index) => {
        const vertices = alignToFace(mesh, index);
        expect(vertices.flat().every(Number.isFinite)).toBe(true);
        const chosen = center(face.map((i) => vertices[i]));
        expect(chosen[0]).toBeCloseTo(0);
        expect(chosen[1]).toBeCloseTo(0);
        mesh.faces.forEach((other, j) => {
          if (j !== index)
            expect(
              dot(center(other.map((i) => vertices[i])), [0, 0, 1]),
            ).toBeLessThan(chosen[2]);
        });
        const resting = vertices.map((point) => rotatePoint(point, 0));
        const resultDepth = center(face.map((i) => resting[i]))[2];
        mesh.faces.forEach((other, j) => {
          if (j !== index)
            expect(center(other.map((i) => resting[i]))[2]).toBeLessThan(
              resultDepth,
            );
        });
      });
    },
  );
});
