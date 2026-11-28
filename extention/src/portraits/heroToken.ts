import OBR, {
  buildImage,
  buildImageUpload,
  type Image as TokenImage,
  type ImageContent,
} from "@owlbear-rodeo/sdk";
import { v5 as uuidv5 } from "uuid";
import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { EXTENSION_ID } from "../libs/extension";
import { getPlayerScope } from "../libs/playerScope";
import { portraitBlob, roundPortrait } from "./portrait";
import { tokenAssetCache } from "./tokenAssetCache";

export const HERO_TOKEN_KEY = `${EXTENSION_ID}/hero-token`;
const inFlight = new Map<string, Promise<void>>();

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

async function checkSharedImage(image: ImageContent) {
  try {
    const response = await fetch(image.url, {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Bild nicht erreichbar.");
    const bitmap = await createImageBitmap(await response.blob());
    try {
      if (bitmap.width !== 256 || bitmap.height !== 256)
        throw new Error("Falsche Bildgröße.");
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Keine Bildprüfung verfügbar.");
      ctx.drawImage(bitmap, 0, 0);
      for (const [x, y] of [
        [0, 0],
        [255, 0],
        [0, 255],
        [255, 255],
      ])
        if (ctx.getImageData(x, y, 1, 1).data[3] !== 0)
          throw new Error("Bild ist nicht rund.");
    } finally {
      bitmap.close();
    }
  } catch {
    throw new Error(
      "Das runde Owlbear-Tokenbild konnte nicht geladen werden. Bitte den Helden erneut auswählen und das Bild neu verknüpfen.",
    );
  }
}

async function portraitImage(
  hero: Character,
  playerId: string,
  guard: () => Promise<void>,
): Promise<ImageContent> {
  if (!hero.portrait)
    return {
      width: 256,
      height: 256,
      mime: "image/svg+xml",
      url: new URL(
        `${import.meta.env.BASE_URL}token.svg`,
        window.location.origin,
      ).href,
    };
  // Reapply mask for imported PNGs as well. Only these canonical bytes are shared.
  const portrait = await roundPortrait(portraitBlob(hero.portrait));
  const digest = Array.from(
    new Uint8Array(
      await crypto.subtle.digest(
        "SHA-256",
        await portraitBlob(portrait).arrayBuffer(),
      ),
    ),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  const key = `${playerId}:${digest}`;
  await guard();
  const cached = await tokenAssetCache(key);
  await guard();
  if (cached) {
    try {
      await checkSharedImage(cached);
      return cached;
    } catch (error) {
      await tokenAssetCache(key, null);
      throw error;
    }
  }
  const name = `TOR-Portraet-${digest.slice(0, 24)}`;
  const file = new File([portraitBlob(portrait)], `${name}.png`, {
    type: "image/png",
  });
  await OBR.assets.uploadImages(
    [buildImageUpload(file).name(name).build()],
    "CHARACTER",
  );
  await guard();
  const images = await OBR.assets.downloadImages(false, name, "CHARACTER");
  await guard();
  const selected = images[0];
  if (
    !selected ||
    selected.name !== name ||
    selected.image.width !== 256 ||
    selected.image.height !== 256 ||
    !selected.image.url.startsWith("https://")
  )
    throw new Error(
      "Bitte das gerade gespeicherte runde TOR-Porträt auswählen. Du kannst die Platzierung danach erneut starten.",
    );
  await checkSharedImage(selected.image);
  await tokenAssetCache(key, selected.image);
  return selected.image;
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
    const existing = (await OBR.scene.items.getItems()).find((item) => {
      const data = item.metadata[HERO_TOKEN_KEY] as
        | { characterId?: string; playerId?: string }
        | undefined;
      return (
        item.type === "IMAGE" &&
        item.createdUserId === scope.playerId &&
        data?.characterId === hero.id &&
        data.playerId === scope.playerId
      );
    });
    if (
      !(await OBR.player.hasPermission(
        existing ? "CHARACTER_UPDATE" : "CHARACTER_CREATE",
      ))
    )
      throw new Error(
        "Dir fehlen die Rechte zum Erstellen oder Ändern von Charakter-Tokens.",
      );
    const image = await abortable(
      portraitImage(hero, scope.playerId, guard),
      signal,
    );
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
