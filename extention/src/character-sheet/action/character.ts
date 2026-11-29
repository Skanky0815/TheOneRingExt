import type { CurrentStatsOptions, CurrentStats } from "../helper/currentStats";
import store from "../../storage/characterStore";
import { getPlayerScope } from "../../libs/playerScope";
import { notifyCharacterChange } from "../../storage/changes";
import type { Character } from "../context/CharacterSheetContext";

export async function fetchCharacterForRoom(roomId: string) {
  return (await store.list(getPlayerScope().playerId)).find(character => character.roomId === roomId);
}
export async function createCharacter(character: Character) {
  const { playerId } = getPlayerScope();
  const created = await store.create(playerId, character);
  notifyCharacterChange(playerId); return created;
}
export async function updateCharacter(id: string, character: Partial<Character>) {
  const { playerId } = getPlayerScope();
  const updated = await store.update(playerId, id, character);
  notifyCharacterChange(playerId); return updated;
}

export async function updateCurrentStats(id: string, patch: Partial<CurrentStats>, options?: CurrentStatsOptions) {
  const { playerId } = getPlayerScope();
  const updated = await store.updateCurrentStats(playerId, id, patch, options);
  notifyCharacterChange(playerId); return updated;
}

export async function changeHope(id: string, delta: -2 | -1 | 1 | 2) {
  const { playerId } = getPlayerScope();
  const updated = await store.changeHope(playerId, id, delta);
  notifyCharacterChange(playerId); return updated;
}

export async function changeEquipment(id: string, command: import("../equipment/inventory").EquipmentCommand) {
  const { playerId } = getPlayerScope();
  const updated = await store.changeEquipment(playerId, id, command);
  notifyCharacterChange(playerId);
  return updated;
}
