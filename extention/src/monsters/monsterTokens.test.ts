import { beforeEach, describe, expect, it, vi } from "vitest";
const { obr, ready, off } = vi.hoisted(() => {
  const ready = new Set<() => void>();
  const off = vi.fn();
  return {
    ready,
    off,
    obr: {
      isReady: true,
      isAvailable: true,
      onReady: vi.fn(),
      room: { id: "room" },
      player: {
        id: "gm",
        getRole: vi.fn(async () => "GM"),
        hasPermission: vi.fn(async () => true),
      },
      scene: {
        isReady: vi.fn(async () => true),
        onReadyChange: vi.fn((callback: () => void) => {
          ready.add(callback);
          return () => {
            ready.delete(callback);
            off();
          };
        }),
        items: {
          addItems: vi.fn<(items: unknown[]) => Promise<void>>(async () => {}),
        },
      },
      viewport: {
        getWidth: vi.fn(async () => 800),
        getHeight: vi.fn(async () => 600),
        inverseTransformPoint: vi.fn(async (p: unknown) => p),
      },
      popover: {
        open: vi.fn<(options: unknown) => Promise<void>>(async () => {}),
      },
      notification: { show: vi.fn(async () => "notice") },
      contextMenu: {
        create: vi.fn<(options: unknown) => Promise<void>>(async () => {}),
        remove: vi.fn<(id: string) => Promise<void>>(async () => {}),
      },
    },
  };
});
vi.mock("@owlbear-rodeo/sdk", async () => {
  const { ImageBuilder } =
    await import("@owlbear-rodeo/sdk/lib/builders/ImageBuilder");
  return {
    default: obr,
    buildImage: (image: never, grid: never) =>
      new ImageBuilder(obr.player as never, image, grid),
  };
});
import { MONSTERS, ORC_SOLDIER } from "./catalog";
import {
  MONSTER_TOKEN_KEY,
  monsterForToken,
  openMonsterInfo,
  placeMonster,
  startMonsterContextMenu,
} from "./monsterTokens";

beforeEach(() => {
  vi.clearAllMocks();
  ready.clear();
  obr.isReady = true;
  obr.player.getRole.mockResolvedValue("GM");
  obr.player.hasPermission.mockResolvedValue(true);
  obr.scene.isReady.mockResolvedValue(true);
  obr.viewport.getWidth.mockResolvedValue(800);
  obr.scene.items.addItems.mockResolvedValue();
  obr.contextMenu.create.mockResolvedValue();
  vi.stubGlobal("window", { location: { origin: "https://example.test" } });
});

describe("Monster-Tokens", () => {
  it("verknüpft alle Profile mit ihrem eigenen Token und Info-Symbol", async () => {
    const stop = startMonsterContextMenu();
    const menu = obr.contextMenu.create.mock
      .calls[0][0] as import("@owlbear-rodeo/sdk").ContextMenuItem;
    expect(menu.icons[0].icon).toContain("monster-info.svg");
    expect(menu.icons[0].filter).toMatchObject({ min: 1, max: 1 });
    if (!menu.onClick)
      throw new Error("Monster-Info benötigt einen Klick-Handler");
    for (const monster of MONSTERS) {
      await placeMonster(monster);
      const token = obr.scene.items.addItems.mock
        .lastCall![0][0] as import("@owlbear-rodeo/sdk").Item;
      expect(monsterForToken(token)?.id).toBe(monster.id);
      expect((token as import("@owlbear-rodeo/sdk").Image).image.url).toContain(
        `${monster.id}-token.png`,
      );
      const image = token as import("@owlbear-rodeo/sdk").Image;
      const expectedSize = monster.type === "Troll" ? 2 : 1;
      expect((image.image.width / image.grid.dpi) * image.scale.x).toBe(
        expectedSize,
      );
      expect((image.image.height / image.grid.dpi) * image.scale.y).toBe(
        expectedSize,
      );
      expect(image.position).toEqual({ x: 400, y: 300 });
      expect(image.grid.offset).toEqual({ x: 256, y: 256 });
      await menu.onClick({ items: [token] } as never, "info-button");
      expect(obr.popover.open).toHaveBeenLastCalledWith(
        expect.objectContaining({
          url: expect.stringContaining(`#${encodeURIComponent(token.id)}`),
        }),
      );
    }
    stop();
    expect(obr.contextMenu.remove).toHaveBeenCalledTimes(1);
  });
  it("liefert die bestätigten Soldatenwerte und unterscheidet optionale Abscheu", () => {
    expect(ORC_SOLDIER.stats).toEqual({
      attribute: 3,
      endurance: 12,
      might: 1,
      hate: 3,
      parry: 1,
      armour: 2,
    });
    expect(
      ORC_SOLDIER.attacks.map(({ rank, values }) => [rank, values]),
    ).toEqual([
      [3, "3/16"],
      [2, "3/14"],
    ]);
    expect(
      ORC_SOLDIER.abilities
        .filter((ability) => ability.optional)
        .map(({ name }) => name),
    ).toEqual(["Abscheu (Ziel)"]);
  });
  it("verwendet ein öffentliches Bild, ein Rasterfeld und neue IDs für weitere Exemplare", async () => {
    await placeMonster(ORC_SOLDIER);
    await placeMonster(ORC_SOLDIER);
    const first = obr.scene.items.addItems.mock.calls[0][0][0];
    const second = obr.scene.items.addItems.mock.calls[1][0][0];
    expect(first).toMatchObject({
      name: "Ork-Soldat",
      position: { x: 400, y: 300 },
      createdUserId: "gm",
      layer: "CHARACTER",
      image: {
        url: "https://example.test/monsters/orc-soldier-token.png",
        width: 512,
        height: 512,
      },
      grid: { dpi: 512 },
      metadata: {
        [MONSTER_TOKEN_KEY]: { version: 1, monsterId: "orc-soldier" },
      },
    });
    expect((first as { id: string }).id).not.toBe(
      (second as { id: string }).id,
    );
    expect(monsterForToken(first as never)).toBe(ORC_SOLDIER);
    expect(off).toHaveBeenCalledTimes(2);
  });
  it("fasst parallele Klicks zusammen", async () => {
    await Promise.all([placeMonster(ORC_SOLDIER), placeMonster(ORC_SOLDIER)]);
    expect(obr.scene.items.addItems).toHaveBeenCalledTimes(1);
  });
  it("verweigert Spieler, fehlende Rechte und fehlende Szenen vor dem Schreiben", async () => {
    obr.player.getRole.mockResolvedValue("PLAYER");
    await expect(placeMonster(ORC_SOLDIER)).rejects.toThrow("Spielleitung");
    obr.player.getRole.mockResolvedValue("GM");
    obr.player.hasPermission.mockResolvedValue(false);
    await expect(placeMonster(ORC_SOLDIER)).rejects.toThrow("Token-Rechten");
    obr.player.hasPermission.mockResolvedValue(true);
    obr.scene.isReady.mockResolvedValue(false);
    await expect(placeMonster(ORC_SOLDIER)).rejects.toThrow("Szene");
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
    expect(ready.size).toBe(0);
  });
  it("bricht bei Szenenwechsel während der Vorbereitung ab und erlaubt Fehlerwiederholung", async () => {
    obr.viewport.getWidth.mockImplementationOnce(async () => {
      ready.forEach((callback) => callback());
      return 800;
    });
    await expect(placeMonster(ORC_SOLDIER)).rejects.toThrow("Szene");
    expect(obr.scene.items.addItems).not.toHaveBeenCalled();
    obr.scene.items.addItems.mockRejectedValueOnce(new Error("SDK-Fehler"));
    await expect(placeMonster(ORC_SOLDIER)).rejects.toThrow("SDK-Fehler");
    await placeMonster(ORC_SOLDIER);
    expect(ready.size).toBe(0);
  });
  it("weist ungültige Zuordnungen ab und öffnet die Info über die Token-ID", async () => {
    expect(
      monsterForToken({
        type: "IMAGE",
        metadata: {
          [MONSTER_TOKEN_KEY]: { version: 2, monsterId: "orc-soldier" },
        },
      } as never),
    ).toBeUndefined();
    expect(
      monsterForToken({
        type: "IMAGE",
        metadata: { [MONSTER_TOKEN_KEY]: { version: 1, monsterId: "unknown" } },
      } as never),
    ).toBeUndefined();
    await placeMonster(ORC_SOLDIER);
    const token = obr.scene.items.addItems.mock.calls[0][0][0];
    await openMonsterInfo(token as never);
    expect(obr.popover.open).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.stringContaining("https://example.test/monster-info.html#"),
        width: 520,
        height: 576,
      }),
    );
  });
  it("entfernt auch eine erst nach dem Beenden registrierte Kontextaktion", async () => {
    let finish!: () => void;
    obr.contextMenu.create.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const stop = startMonsterContextMenu();
    stop();
    finish();
    await vi.waitFor(() =>
      expect(obr.contextMenu.remove).toHaveBeenCalledTimes(1),
    );
  });
});
