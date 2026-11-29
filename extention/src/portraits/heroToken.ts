import OBR, {
  buildImage,
  type Image as TokenImage,
  type ImageContent,
  type Item,
} from "@owlbear-rodeo/sdk";
import { v5 as uuidv5 } from "uuid";
import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { EXTENSION_ID } from "../libs/extension";
import { getPlayerScope } from "../libs/playerScope";
import { getPortraitAsset } from "./portraitAsset";

export const HERO_TOKEN_KEY = `${EXTENSION_ID}/hero-token`;
const inFlight = new Map<string, Promise<void>>();

export function isHeroToken(item: Item, characterId: string, playerId: string) {
  const data = item.metadata[HERO_TOKEN_KEY] as
    | { characterId?: string; playerId?: string }
    | undefined;
  return (
    item.type === "IMAGE" &&
    item.createdUserId === playerId &&
    data?.characterId === characterId &&
    data.playerId === playerId
  );
}

function abortable<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  return new Promise((resolve, reject) => {
    const abort = () =>
      reject(new DOMException("Platzierung abgebrochen.", "AbortError"));
    signal.addEventListener("abort", abort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener("abort", abort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener("abort", abort);
        reject(error);
      },
    );
    if (signal.aborted) abort();
  });
}

async function portraitImage(
  hero: Character,
  guard: () => Promise<void>,
): Promise<ImageContent> {
  if (!hero.portrait)
    return {
      width: 256,
      height: 256,
      mime: "image/png",
      url: new URL(
        `${import.meta.env.BASE_URL}token.png`,
        window.location.origin,
      ).href,
    };
  const image = await getPortraitAsset(hero.portrait);
  await guard();
  return image;
}

async function place(
  hero: Character,
  scope: ReturnType<typeof getPlayerScope>,
  signal?: AbortSignal,
) {
  let changed = false;
  const off = OBR.scene.onReadyChange(() => {
    changed = true;
  });
  const guard = async () => {
    signal?.throwIfAborted();
    if (
      changed ||
      OBR.room.id !== scope.roomId ||
      OBR.player.id !== scope.playerId ||
      !(await OBR.scene.isReady())
    )
      throw new Error(
        "Keine unveränderte, bereite Szene verfügbar. Bitte den Helden in der gewünschten Szene erneut auswählen.",
      );
  };
  try {
    await guard();
    const existing = (await OBR.scene.items.getItems()).find((item) =>
      isHeroToken(item, hero.id, scope.playerId),
    );
    if (
      !(await OBR.player.hasPermission(
        existing ? "CHARACTER_UPDATE" : "CHARACTER_CREATE",
      ))
    )
      throw new Error(
        "Dir fehlen die Rechte zum Erstellen oder Ändern von Charakter-Tokens.",
      );
    const image = await abortable(portraitImage(hero, guard), signal);
    await guard();
    if (existing) {
      await OBR.scene.items.updateItems([existing.id], (items) => {
        const token = items[0] as TokenImage;
        token.image = image;
        token.name = hero.name;
        token.text.plainText = hero.name;
      });
      return;
    }
    const [width, height] = await Promise.all([
      OBR.viewport.getWidth(),
      OBR.viewport.getHeight(),
    ]);
    const position = await OBR.viewport.inverseTransformPoint({
      x: width / 2,
      y: height / 2,
    });
    const id = uuidv5(
      `${scope.roomId}:${scope.playerId}:${hero.id}`,
      uuidv5.URL,
    );
    const item = buildImage(image, { dpi: 256, offset: { x: 128, y: 128 } })
      .id(id)
      .name(hero.name)
      .plainText(hero.name)
      .textItemType("LABEL")
      .layer("CHARACTER")
      .position(position)
      .visible(true)
      .locked(false)
      .createdUserId(scope.playerId)
      .metadata({
        [HERO_TOKEN_KEY]: { characterId: hero.id, playerId: scope.playerId },
      })
      .build();
    await guard();
    try {
      await OBR.scene.items.addItems([item]);
    } catch (error) {
      // A second window may have created the same deterministic ID meanwhile.
      if (
        !(await OBR.scene.items.getItems()).some(
          (token) => token.id === id && token.createdUserId === scope.playerId,
        )
      )
        throw error;
    }
  } catch (cause) {
    throw new Error(
      `Token konnte nicht platziert werden: ${cause instanceof Error ? cause.message : "Owlbear hat die Aktion abgelehnt. Bitte Szenenrechte prüfen."}`,
      { cause },
    );
  } finally {
    off();
  }
}

/** Same hero/owner/scene identity, guarded across double clicks and browser tabs. */
export function ensureHeroToken(
  hero: Character,
  signal?: AbortSignal,
): Promise<void> {
  const scope = getPlayerScope();
  const key = `${scope.roomId}:${scope.playerId}:${hero.id}`;
  const previous = inFlight.get(key);
  if (previous) return previous;
  const work = () => place(hero, scope, signal);
  const promise = (
    typeof navigator !== "undefined" && navigator.locks
      ? navigator.locks.request(
          `${EXTENSION_ID}/token/${key}`,
          { signal },
          work,
        )
      : work()
  ).finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
}
