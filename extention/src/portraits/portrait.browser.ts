import { describe, expect, it } from "vitest";
import { portraitFile } from "../storybook/portraitFixture";
import { roundPortrait, portraitBlob, validatePortrait } from "./portrait";
import { createIndexedDbStore } from "../storage/indexedDb";
import { parseCharacters, serializeCharacters } from "../storage/transfer";
import { character } from "../storybook/fixtures";

describe("Runde Porträts und persistente Sicherungen", () => {
  it("schneidet ein rechteckiges Bild rund zu und erhält PNG-Transparenz über IndexedDB und JSON", async () => {
    const portrait = await roundPortrait(await portraitFile());
    const image = await createImageBitmap(portraitBlob(portrait));
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0);
    image.close();
    expect(ctx.getImageData(0, 0, 1, 1).data[3]).toBe(0);
    expect(ctx.getImageData(255, 255, 1, 1).data[3]).toBe(0);
    expect(ctx.getImageData(128, 128, 1, 1).data[3]).toBe(255);
    const dbName = `portrait-test-${crypto.randomUUID()}`;
    try {
      const store = createIndexedDbStore(dbName);
      await store.create("a", { ...character, portrait });
      const [saved] = await createIndexedDbStore(dbName).list("a");
      expect(saved.portrait).toEqual(portrait);
      const backup = serializeCharacters([saved]);
      expect(JSON.parse(backup).version).toBe(3);
      const imported = parseCharacters(backup);
      await store.importCopies("a", imported);
      const rows = await store.list("a");
      expect(rows).toHaveLength(2);
      expect(rows[1].portrait).toEqual(portrait);
      await store.update("a", saved.id, { portrait: null });
      expect(
        (await store.list("a")).find((row) => row.id === saved.id)?.portrait,
      ).toBeUndefined();
    } finally {
      await new Promise<void>((resolve, reject) => {
        const request = indexedDB.deleteDatabase(dbName);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    }
  });
  it("weist große, falsche oder beschädigte Bilder ab", async () => {
    await expect(
      roundPortrait(new Blob(["<svg/>"], { type: "image/svg+xml" })),
    ).rejects.toThrow("PNG");
    await expect(
      roundPortrait(
        new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: "image/png" }),
      ),
    ).rejects.toThrow("5 MB");
    await expect(
      roundPortrait(new Blob(["<svg/>"], { type: "image/png" })),
    ).rejects.toThrow("Bildinhalt");
    await expect(
      roundPortrait(
        new Blob([new Uint8Array([137, 80, 78, 71, 0, 0, 0, 0])], {
          type: "image/png",
        }),
      ),
    ).rejects.toThrow("gelesen");
    expect(() =>
      validatePortrait({ dataUrl: "https://example.test/image.png" }),
    ).toThrow();
    expect(() =>
      validatePortrait({ dataUrl: "data:image/svg+xml;base64,AAAA" }),
    ).toThrow();
  });
  it.each([1, 2])(
    "übernimmt v%i ohne Porträt und erhält die Bogenwerte",
    (version) => {
      const backup = JSON.parse(serializeCharacters([character]));
      backup.version = version;
      delete backup.characters[0].portrait;
      expect(parseCharacters(JSON.stringify(backup))[0]).toEqual({
        ...character,
        roomId: null,
      });
    },
  );
});

it("persistiert nur die separate Owlbear-Bildzuordnung und kann sie nach Bildfehlern entfernen", async () => {
  const { tokenAssetCache } = await import("./tokenAssetCache");
  const key = crypto.randomUUID();
  const image = {
    url: "https://example.test/image.png",
    width: 256,
    height: 256,
    mime: "image/png",
  };
  await tokenAssetCache(key, image);
  expect(await tokenAssetCache(key)).toEqual(image);
  await tokenAssetCache(key, null);
  expect(await tokenAssetCache(key)).toBeUndefined();
});
