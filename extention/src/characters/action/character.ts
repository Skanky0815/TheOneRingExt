import store from "../../storage/characterStore";
import { getPlayerScope } from "../../libs/playerScope";
import { notifyCharacterChange } from "../../storage/changes";
import { parseCharacters, serializeCharacters } from "../../storage/transfer";

export async function fetchCharacters() {
  return store.list(getPlayerScope().playerId);
}
export async function deleteCharacter(id: string) {
  const { playerId, roomId } = getPlayerScope();
  await store.remove(playerId, id, roomId); notifyCharacterChange(playerId);
}
export async function changeCharacter({ id, roomId }: { id: string; roomId: string }) {
  const { playerId } = getPlayerScope();
  await store.select(playerId, id, roomId); notifyCharacterChange(playerId);
}
export async function exportCharacters() { return serializeCharacters(await fetchCharacters()); }
export async function importCharacters(json: string) {
  const { playerId } = getPlayerScope();
  const count = await store.importCopies(playerId, parseCharacters(json));
  notifyCharacterChange(playerId); return count;
}
