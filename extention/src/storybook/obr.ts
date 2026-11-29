import { ImageBuilder } from "@owlbear-rodeo/sdk/lib/builders/ImageBuilder";
import { ImageUploadBuilder } from "@owlbear-rodeo/sdk/lib/builders/ImageUploadBuilder";
import type { ImageContent, ImageGrid, Item } from "@owlbear-rodeo/sdk";
import type PlayerApi from "@owlbear-rodeo/sdk/lib/api/PlayerApi";
import type { ContextMenuItem } from "@owlbear-rodeo/sdk";
import { resetTokenAssets } from "./tokenAssetCache";
import { fn } from "storybook/test";

type Message = { data: unknown };
const listeners = new Map<string, Set<(message: Message) => void>>();
export let sceneItems: Item[] = [];
const itemListeners = new Set<(items: Item[]) => void>();
const readyListeners = new Set<(ready: boolean) => void>();
const playerListeners = new Set<() => void>();
export function changeMonsterRole(role: "GM" | "PLAYER") {
  obr.player.getRole.mockResolvedValue(role);
  playerListeners.forEach((callback) => callback());
}
export function replaceSceneItems(items: Item[]) {
  sceneItems = structuredClone(items);
  itemListeners.forEach((callback) => callback(structuredClone(sceneItems)));
}
export function changeSceneReady(ready: boolean) {
  obr.scene.isReady.mockResolvedValue(ready);
  readyListeners.forEach((callback) => callback(ready));
}
const obr = {
  isAvailable: false,
  isReady: true,
  onReady: fn((callback: () => void) => callback()),
  theme: {
    getTheme: fn(async () => ({ mode: "LIGHT" })),
    onChange: fn((_callback: unknown) => () => {}),
  },
  room: { id: "storybook-room" },
  player: {
    id: "storybook-player",
    getId: fn(async () => "storybook-player"),
    hasPermission: fn(async (_permission: string) => true),
    setName: fn(async (_name: string) => {}),
    getRole: fn(async (): Promise<"GM" | "PLAYER"> => "GM"),
    onChange: fn((callback: () => void) => {
      playerListeners.add(callback);
      return () => {
        playerListeners.delete(callback);
      };
    }),
  },
  notification: {
    show: fn(async (_message: string, _variant?: string) => "notification"),
  },
  scene: {
    isReady: fn(async () => true),
    onReadyChange: fn((callback: (ready: boolean) => void) => {
      readyListeners.add(callback);
      return () => {
        readyListeners.delete(callback);
      };
    }),
    items: {
      onChange: fn((callback: (items: Item[]) => void) => {
        itemListeners.add(callback);
        return () => {
          itemListeners.delete(callback);
        };
      }),
      getItems: fn(async (ids?: string[]) =>
        structuredClone(
          ids ? sceneItems.filter((item) => ids.includes(item.id)) : sceneItems,
        ),
      ),
      addItems: fn(async (items: Item[]) => {
        replaceSceneItems([...sceneItems, ...items]);
      }),
      updateItems: fn(
        async (ids: string[], update: (items: Item[]) => void) => {
          update(sceneItems.filter((item) => ids.includes(item.id)));
          replaceSceneItems(sceneItems);
        },
      ),
    },
  },
  assets: {
    uploadImages: fn(async (_images: unknown[], _hint?: string) => {}),
    downloadImages: fn(
      async (
        _multiple?: boolean,
        _name?: string,
        _hint?: string,
      ): Promise<{ name: string; image: ImageContent }[]> => [],
    ),
  },
  viewport: {
    getWidth: fn(async () => 1280),
    getHeight: fn(async () => 800),
    inverseTransformPoint: fn(async (point: { x: number; y: number }) => point),
  },
  action: { close: fn(async () => {}) },
  contextMenu: {
    create: fn(async (_item: ContextMenuItem) => {}),
    remove: fn(async (_id: string) => {}),
  },
  popover: {
    open: fn(async (_options: unknown) => {}),
    close: fn(async (_id: string) => {}),
  },
  broadcast: {
    onMessage: fn((channel: string, callback: (message: Message) => void) => {
      const callbacks = listeners.get(channel) ?? new Set();
      callbacks.add(callback);
      listeners.set(channel, callbacks);
      return () => {
        callbacks.delete(callback);
      };
    }),
    sendMessage: fn(
      async (channel: string, data: unknown, _options?: unknown) => {
        listeners.get(channel)?.forEach((callback) => callback({ data }));
      },
    ),
  },
};
export function resetObr() {
  listeners.clear();
  itemListeners.clear();
  readyListeners.clear();
  playerListeners.clear();
  obr.player.getRole.mockReset();
  obr.player.getRole.mockResolvedValue("GM");
  obr.player.onChange.mockClear();
  obr.contextMenu.create.mockClear();
  obr.contextMenu.remove.mockClear();
  sceneItems = [];
  resetTokenAssets();
  obr.scene.isReady.mockReset();
  obr.scene.isReady.mockResolvedValue(true);
  obr.scene.onReadyChange.mockClear();
  obr.scene.items.onChange.mockClear();
  obr.scene.items.getItems.mockReset();
  obr.scene.items.getItems.mockImplementation(async (ids?: string[]) =>
    structuredClone(
      ids ? sceneItems.filter((item) => ids.includes(item.id)) : sceneItems,
    ),
  );
  obr.scene.items.addItems.mockClear();
  obr.scene.items.updateItems.mockClear();
  obr.assets.uploadImages.mockReset();
  obr.assets.uploadImages.mockResolvedValue();
  obr.assets.downloadImages.mockReset();
  obr.assets.downloadImages.mockResolvedValue([]);
  obr.player.hasPermission.mockReset();
  obr.player.hasPermission.mockResolvedValue(true);
  obr.action.close.mockReset();
  obr.action.close.mockResolvedValue();
  obr.onReady.mockClear();
  obr.player.getId.mockClear();
  obr.player.setName.mockClear();
  obr.notification.show.mockClear();
  obr.popover.open.mockClear();
  obr.popover.close.mockClear();
  obr.broadcast.onMessage.mockClear();
  obr.broadcast.sendMessage.mockClear();
}
export default obr;

export const buildImage = (image: ImageContent, grid: ImageGrid) =>
  new ImageBuilder(obr.player as unknown as PlayerApi, image, grid);
export const buildImageUpload = (file: File | Blob) =>
  new ImageUploadBuilder(file);
