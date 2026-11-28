import { ensureHeroToken } from "../../portraits/heroToken";
import {
  roundPortrait,
  portraitBlob,
  type Portrait,
} from "../../portraits/portrait";
import store from "../../storage/characterStore";
import { getPlayerScope } from "../../libs/playerScope";
import { notifyCharacterChange } from "../../storage/changes";
import { parseCharacters, serializeCharacters } from "../../storage/transfer";

export async function fetchCharacters() {
  return store.list(getPlayerScope().playerId);
}
export async function deleteCharacter(id: string) {
  const { playerId, roomId } = getPlayerScope();
  await store.remove(playerId, id, roomId);
  notifyCharacterChange(playerId);
}
export async function changeCharacter({
  id,
  roomId,
  signal,
}: {
  id: string;
  roomId: string;
  signal?: AbortSignal;
}) {
  const { playerId } = getPlayerScope();
  await store.select(playerId, id, roomId);
  notifyCharacterChange(playerId);
  const hero = (await store.list(playerId)).find((hero) => hero.id === id)!;
  try {
    await ensureHeroToken(hero, signal);
    return { warning: null };
  } catch (error) {
    return {
      warning: `Held ist ausgewählt. ${error instanceof Error ? error.message : "Token konnte nicht platziert werden."}`,
    };
  }
}
export async function exportCharacters() {
  return serializeCharacters(await fetchCharacters());
}
export async function importCharacters(json: string) {
  const { playerId } = getPlayerScope();
  const parsed = parseCharacters(json);
  const copies = await Promise.all(
    parsed.map(async (hero) => ({
      ...hero,
      portrait: hero.portrait
        ? await roundPortrait(portraitBlob(hero.portrait))
        : null,
    })),
  );
  const count = await store.importCopies(playerId, copies);
  notifyCharacterChange(playerId);
  return count;
}

export async function savePortrait(id: string, portrait: Portrait | null) {
  const { playerId } = getPlayerScope();
  await store.update(playerId, id, { portrait });
  notifyCharacterChange(playerId);
}
