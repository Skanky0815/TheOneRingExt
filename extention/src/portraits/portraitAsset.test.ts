import { beforeEach, describe, expect, it, vi } from "vitest";
const { obr, cache, check } = vi.hoisted(() => ({
  obr: {
    isReady: true,
    player: { id: "player" },
    room: { id: "room" },
    assets: { uploadImages: vi.fn(), downloadImages: vi.fn() },
  },
  cache: vi.fn(),
  check: vi.fn(),
}));
vi.mock("@owlbear-rodeo/sdk", () => ({
  default: obr,
  buildImageUpload: (file: File) => ({
    name: (name: string) => ({ build: () => ({ file, name }) }),
  }),
}));
vi.mock("./portrait", () => ({
  roundPortrait: async () => ({ dataUrl: "round" }),
  portraitBlob: () => new Blob(["round PNG"], { type: "image/png" }),
}));
vi.mock("./tokenAssetCache", () => ({ tokenAssetCache: cache }));
vi.mock("./sharedPortrait", () => ({ checkSharedPortrait: check }));
import {
  findPortraitAsset,
  getPortraitAsset,
  linkPortraitAsset,
  uploadPortraitAsset,
} from "./portraitAsset";
const portrait = { dataUrl: "test" };
const image = {
  url: "https://example.test/portrait.png",
  mime: "image/png",
  width: 256,
  height: 256,
};
beforeEach(() => {
  vi.resetAllMocks();
  obr.isReady = true;
  obr.player.id = "player";
  obr.assets.downloadImages.mockResolvedValue([{ image }]);
  check.mockResolvedValue(image);
});
describe("Porträt-Verknüpfung", () => {
  it("öffnet ausschließlich den Upload und behauptet weder Bildauswahl noch Verknüpfung", async () => {
    await uploadPortraitAsset(portrait);
    expect(obr.assets.uploadImages).toHaveBeenCalledOnce();
    const [uploads, hint] = obr.assets.uploadImages.mock.calls[0];
    expect(hint).toBe("CHARACTER");
    expect(uploads[0].file).toBeInstanceOf(File);
    expect(uploads[0].file.name).toMatch(/^TOR-Portraet-.*\.png$/);
    expect(await uploads[0].file.text()).toBe("round PNG");
    expect(obr.assets.downloadImages).not.toHaveBeenCalled();
    expect(cache).not.toHaveBeenCalled();
  });
  it("verknüpft erst nach expliziter Bildauswahl und erfolgreicher Prüfung", async () => {
    await linkPortraitAsset(portrait);
    expect(obr.assets.uploadImages).not.toHaveBeenCalled();
    expect(check).toHaveBeenCalledWith(image);
    expect(cache).toHaveBeenCalledWith(
      expect.stringMatching(/^player:/),
      image,
    );
  });
  it("speichert weder Abbruch noch ungültiges Bild als Verknüpfung", async () => {
    obr.assets.downloadImages.mockResolvedValueOnce([]);
    await expect(linkPortraitAsset(portrait)).rejects.toThrow("abgebrochen");
    check.mockRejectedValueOnce(new Error("Ungültiges Bild"));
    await expect(linkPortraitAsset(portrait)).rejects.toThrow(
      "Ungültiges Bild",
    );
    expect(cache).not.toHaveBeenCalled();
  });
  it("liest den gespeicherten Verknüpfungsstatus ohne weitere Uploads", async () => {
    await expect(findPortraitAsset(portrait)).resolves.toBeUndefined();
    cache.mockResolvedValueOnce(image);
    await expect(findPortraitAsset(portrait)).resolves.toEqual(image);
    expect(obr.assets.uploadImages).not.toHaveBeenCalled();
    expect(obr.assets.downloadImages).not.toHaveBeenCalled();
  });
  it("öffnet beim Lesen nie Dialoge, auch wenn keine Verknüpfung existiert", async () => {
    await expect(getPortraitAsset(portrait)).rejects.toThrow(
      "Tokenbild auswählen",
    );
    cache.mockResolvedValueOnce(image);
    await expect(getPortraitAsset(portrait)).resolves.toEqual(image);
    expect(obr.assets.uploadImages).not.toHaveBeenCalled();
    expect(obr.assets.downloadImages).not.toHaveBeenCalled();
  });
  it("verwirft eine unzugängliche Verknüpfung und verhindert Speicherung nach Spielerwechsel", async () => {
    cache.mockResolvedValueOnce(image);
    check.mockRejectedValueOnce(new Error("Nicht erreichbar"));
    await expect(getPortraitAsset(portrait)).rejects.toThrow(
      "Nicht erreichbar",
    );
    expect(cache).toHaveBeenLastCalledWith(expect.any(String), null);
    cache.mockClear();
    obr.assets.downloadImages.mockImplementationOnce(async () => {
      obr.player.id = "other";
      return [{ image }];
    });
    await expect(linkPortraitAsset(portrait)).rejects.toThrow(
      "Kontext geändert",
    );
    expect(cache).not.toHaveBeenCalled();
  });
});
