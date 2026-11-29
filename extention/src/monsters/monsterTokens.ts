import OBR, { buildImage, type Item } from "@owlbear-rodeo/sdk";
import { EXTENSION_ID } from "../libs/extension";
import { findMonster, type Monster } from "./catalog";

export const MONSTER_TOKEN_KEY = `${EXTENSION_ID}/monster`;
export const MONSTER_INFO_ID = `${EXTENSION_ID}/monster-info`;

export function monsterForToken(item?: Item) {
  if (item?.type !== "IMAGE") return undefined;
  const value = item.metadata[MONSTER_TOKEN_KEY];
  if (!value || typeof value !== "object" || Array.isArray(value))
    return undefined;
  const data = value as { version?: unknown; monsterId?: unknown };
  return data.version === 1 ? findMonster(data.monsterId) : undefined;
}

// Merge accidental parallel clicks; a later click deliberately creates another enemy.
const pending = new Map<string, Promise<void>>();
export function placeMonster(monster: Monster): Promise<void> {
  if (!OBR.isReady)
    return Promise.reject(new Error("Owlbear ist noch nicht bereit."));
  if (!findMonster(monster.id))
    return Promise.reject(new Error("Unbekanntes Monster."));
  const room = OBR.room.id;
  const player = OBR.player.id;
  const key = JSON.stringify([room, player, monster.id]);
  const previous = pending.get(key);
  if (previous) return previous;
  const promise = place(monster, room, player).finally(() =>
    pending.delete(key),
  );
  pending.set(key, promise);
  return promise;
}

async function place(monster: Monster, room: string, player: string) {
  let sceneChanged = false;
  const off = OBR.scene.onReadyChange(() => {
    sceneChanged = true;
  });
  const guard = async () => {
    if (
      sceneChanged ||
      OBR.room.id !== room ||
      OBR.player.id !== player ||
      !(await OBR.scene.isReady())
    )
      throw new Error("Bitte eine bereite Szene öffnen und erneut platzieren.");
    if (
      (await OBR.player.getRole()) !== "GM" ||
      !(await OBR.player.hasPermission("CHARACTER_CREATE"))
    )
      throw new Error(
        "Nur die Spielleitung mit Token-Rechten kann Monster platzieren.",
      );
  };
  try {
    await guard();
    const [width, height] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    const position = await OBR.viewport.inverseTransformPoint({
      x: width / 2,
      y: height / 2,
    });
    const size = monster.type === "Troll" ? 2 : 1;
    const item = buildImage(
      {
        url: new URL(monster.token, window.location.origin).href,
        mime: "image/png",
        width: 512,
        height: 512,
      },
      { dpi: 512, offset: { x: 256, y: 256 } },
    )
      .name(monster.name)
      .plainText(monster.name)
      .textItemType("LABEL")
      .layer("CHARACTER")
      .position(position)
      .scale({ x: size, y: size })
      .visible(true)
      .locked(false)
      .createdUserId(player)
      .metadata({ [MONSTER_TOKEN_KEY]: { version: 1, monsterId: monster.id } })
      .build();
    await guard();
    await OBR.scene.items.addItems([item]);
  } finally {
    off();
  }
}

export async function openMonsterInfo(item: Item) {
  if (!monsterForToken(item))
    throw new Error("Keine bekannte Monster-Zuordnung vorhanden.");
  const [width, height] = await Promise.all([
    OBR.viewport.getWidth(),
    OBR.viewport.getHeight(),
  ]);
  const url = new URL(
    `${import.meta.env.BASE_URL}monster-info.html`,
    window.location.origin,
  );
  url.hash = encodeURIComponent(item.id);
  await OBR.popover.open({
    id: MONSTER_INFO_ID,
    url: url.href,
    width: Math.max(240, Math.min(520, width - 24)),
    height: Math.max(240, Math.min(720, height - 24)),
    anchorReference: "POSITION",
    anchorPosition: { left: width / 2, top: height / 2 },
    anchorOrigin: { horizontal: "CENTER", vertical: "CENTER" },
    transformOrigin: { horizontal: "CENTER", vertical: "CENTER" },
  });
}

export function startMonsterContextMenu() {
  let disposed = false;
  let registered = false;
  const report = (cause: unknown) => {
    if (!disposed)
      void OBR.notification
        .show(
          cause instanceof Error
            ? cause.message
            : "Monster-Info konnte nicht geöffnet werden.",
          "ERROR",
        )
        .catch(() => {});
  };
  const remove = () => OBR.contextMenu.remove(MONSTER_INFO_ID).catch(() => {});
  const setup = async () => {
    if (disposed) return;
    await OBR.contextMenu.create({
      id: MONSTER_INFO_ID,
      icons: [
        {
          icon: `${import.meta.env.BASE_URL}monster-info.svg`,
          label: "Monster-Info",
          filter: {
            min: 1,
            max: 1,
            every: [
              { key: "type", value: "IMAGE" },
              { key: ["metadata", MONSTER_TOKEN_KEY, "version"], value: 1 },
            ],
          },
        },
      ],
      onClick: async ({ items }) => {
        try {
          await openMonsterInfo(items[0]);
        } catch (cause) {
          report(cause);
        }
      },
    });
    registered = true;
    if (disposed) await remove();
  };
  if (OBR.isReady) void setup().catch(report);
  else if (OBR.isAvailable)
    OBR.onReady(() => {
      void setup().catch(report);
    });
  return () => {
    disposed = true;
    if (registered) void remove();
  };
}
