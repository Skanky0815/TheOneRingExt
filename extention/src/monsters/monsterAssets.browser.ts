import { expect, it } from "vitest";
import { MONSTERS } from "./catalog";

it.each(MONSTERS)(
  "liefert transparente Tokens und Ambientebilder für $name aus",
  async (monster) => {
    const tokenResponse = await fetch(monster.token);
    expect(tokenResponse.ok).toBe(true);
    const token = await createImageBitmap(await tokenResponse.blob());
    try {
      expect([token.width, token.height]).toEqual([512, 512]);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 512;
      const context = canvas.getContext("2d")!;
      context.drawImage(token, 0, 0);
      for (const [x, y] of [
        [0, 0],
        [511, 0],
        [0, 511],
        [511, 511],
      ])
        // Unsichtbares Randrauschen bis 1/255 Alpha beim skalierten Aquarell zulassen.
        expect(context.getImageData(x, y, 1, 1).data[3]).toBeLessThanOrEqual(1);
      expect(context.getImageData(256, 256, 1, 1).data[3]).toBeGreaterThan(0);
    } finally {
      token.close();
    }
    const ambienceResponse = await fetch(monster.ambience);
    expect(ambienceResponse.ok).toBe(true);
    const ambience = await createImageBitmap(await ambienceResponse.blob());
    try {
      expect([ambience.width, ambience.height]).toEqual([1200, 800]);
    } finally {
      ambience.close();
    }
  },
);
