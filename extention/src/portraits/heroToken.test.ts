import { beforeEach, describe, expect, it, vi } from "vitest";
const { obr, items, callbacks, off } = vi.hoisted(() => {
  const items: import("@owlbear-rodeo/sdk").Item[] = [];
  const callbacks = new Set<() => void>();
  const off = vi.fn();
  const obr = {
    isReady: true,
    room: { id: "room" },
    player: { id: "player", hasPermission: vi.fn(async () => true) },
    scene: {
      isReady: vi.fn(async () => true),
      onReadyChange: vi.fn((callback: () => void) => {
        callbacks.add(callback);
        return () => {
          callbacks.delete(callback);
          off();
        };
      }),
      items: {
        getItems: vi.fn(async () => structuredClone(items)),
        addItems: vi.fn(async (values: import("@owlbear-rodeo/sdk").Item[]) => {
          items.push(...structuredClone(values));
        }),
        updateItems: vi.fn(
          async (
            ids: string[],
            edit: (values: import("@owlbear-rodeo/sdk").Item[]) => void,
          ) => {
            edit(items.filter((item) => ids.includes(item.id)));
          },
        ),
      },
    },
    assets: {
      uploadImages: vi.fn(async () => {}),
      downloadImages: vi.fn(async () => []),
    },
    viewport: {
      getWidth: async () => 1200,
      getHeight: async () => 800,
      inverseTransformPoint: vi.fn(async (p: { x: number; y: number }) => ({
        x: p.x + 100,
        y: p.y + 200,
      })),
    },
  };
  return { obr, items, callbacks, off };
});
vi.mock("./portrait", () => ({
  roundPortrait: async () => ({ dataUrl: "test" }),
  portraitBlob: () => new Blob(["test"], { type: "image/png" }),
}));
vi.mock("./tokenAssetCache", () => ({
  tokenAssetCache: async () => undefined,
}));
vi.mock("@owlbear-rodeo/sdk", async () => {
  const { ImageBuilder } =
    await import("@owlbear-rodeo/sdk/lib/builders/ImageBuilder");
  const { ImageUploadBuilder } =
    await import("@owlbear-rodeo/sdk/lib/builders/ImageUploadBuilder");
  return {
    buildImageUpload: (file: File) => new ImageUploadBuilder(file),
    default: obr,
    buildImage: (image: never, grid: never) =>
      new ImageBuilder(obr.player as never, image, grid),
  };
});
import { ensureHeroToken, HERO_TOKEN_KEY } from "./heroToken";
import { character } from "../storybook/fixtures";
beforeEach(() => {
  items.length = 0;
  callbacks.clear();
  vi.clearAllMocks();
  obr.isReady = true;
  obr.scene.isReady.mockResolvedValue(true);
  obr.player.hasPermission.mockResolvedValue(true);
  vi.stubGlobal("window", { location: { origin: "https://example.test" } });
});
describe("Helden-Tokens", () => {
  it("platziert einen runden Ersatz-Token in der sichtbaren Kartenmitte und setzt Besitzerdaten", async () => {
    await ensureHeroToken(character);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      name: character.name,
      createdUserId: "player",
      layer: "CHARACTER",
      position: { x: 700, y: 600 },
      visible: true,
      locked: false,
      metadata: {
        [HERO_TOKEN_KEY]: { characterId: character.id, playerId: "player" },
      },
      grid: { dpi: 256, offset: { x: 128, y: 128 } },
      image: { url: "https://example.test/token.svg" },
      text: { plainText: character.name },
    });
    expect(callbacks.size).toBe(0);
    expect(off).toHaveBeenCalled();
  });
  it("erhält Position und Größe und erzeugt auch bei paralleler oder erneuter Auswahl kein Duplikat", async () => {
    await Promise.all([ensureHeroToken(character), ensureHeroToken(character)]);
    items[0].position = { x: 12, y: 34 };
    items[0].scale = { x: 2, y: 2 };
    await ensureHeroToken({ ...character, name: "Neuer Name" });
    expect(obr.scene.items.addItems).toHaveBeenCalledTimes(1);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      name: "Neuer Name",
      position: { x: 12, y: 34 },
      scale: { x: 2, y: 2 },
    });
  });
  it("lässt andere Helden stehen und übernimmt keine Tokens anderer Spieler", async () => {
    await ensureHeroToken(character);
    const other = { ...character, id: "other-hero" };
    await ensureHeroToken(other);
    expect(items).toHaveLength(2);
    expect(items[0].visible).toBe(true);
    obr.player.id = "another-player";
    await ensureHeroToken(character);
    obr.player.id = "player";
    expect(items).toHaveLength(3);
    expect(items[0].createdUserId).toBe("player");
  });
  it("verhindert Schreiben ohne Szene oder Rechte und räumt bei SDK-Fehlern auf", async () => {
    obr.scene.isReady.mockResolvedValueOnce(false);
    await expect(ensureHeroToken(character)).rejects.toThrow("Szene");
    obr.player.hasPermission.mockResolvedValueOnce(false);
    await expect(ensureHeroToken(character)).rejects.toThrow("Rechte");
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
    obr.scene.items.addItems.mockRejectedValueOnce(new Error("SDK verweigert"));
    await expect(ensureHeroToken(character)).rejects.toThrow("SDK verweigert");
    expect(callbacks.size).toBe(0);
    await ensureHeroToken(character);
    expect(items).toHaveLength(1);
  });
  it("bricht bei einem Szenenwechsel während der Vorbereitung ab", async () => {
    obr.scene.items.getItems.mockImplementationOnce(async () => {
      callbacks.forEach((callback) => callback());
      return [];
    });
    await expect(ensureHeroToken(character)).rejects.toThrow("Szene");
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
    expect(callbacks.size).toBe(0);
  });
  it("bricht während der Bildablage ab, entfernt Listener und startet keinen weiteren Dialog", async () => {
    let complete!: () => void;
    obr.assets.uploadImages.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          complete = resolve;
        }),
    );
    const controller = new AbortController();
    const pending = ensureHeroToken(
      { ...character, portrait: { dataUrl: "test" } },
      controller.signal,
    );
    await vi.waitFor(() => expect(obr.assets.uploadImages).toHaveBeenCalled());
    controller.abort();
    await expect(pending).rejects.toThrow("abgebrochen");
    expect(callbacks.size).toBe(0);
    complete();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(obr.assets.downloadImages).not.toHaveBeenCalled();
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
  });
});
