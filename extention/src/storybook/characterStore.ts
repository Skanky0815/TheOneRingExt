import { applyEquipmentCommand } from "../character-sheet/equipment/inventory";
import { applyCurrentStatsPatch } from "../character-sheet/helper/currentStats";
import { character } from "./fixtures";
import type { Character } from "../character-sheet/context/CharacterSheetContext";
import type { CharacterStore } from "../storage/indexedDb";
import { validateCharacter } from "../storage/validation";

let characters: Character[] = [];
let failure: Error | null = null;
// Operationsprotokoll für bestehende Story-Assertions; es werden keine HTTP-Requests gesendet.
export const requests: { method: string; url: string; data: unknown }[] = [];
export function resetStore(data: Character[] = [character]) {
  characters = structuredClone(data);
  requests.length = 0;
  failure = null;
}
export function failStore(error: Error) {
  failure = error;
}
function record(method: string, url: string, data?: unknown) {
  if (failure) throw failure;
  requests.push({ method, url, data: structuredClone(data) });
}
const store: CharacterStore = {
  async list() {
    record("get", "/characters");
    return characters.map(validateCharacter);
  },
  async create(_playerId, character) {
    const created = validateCharacter(character);
    record("post", "/characters", created);
    characters.push(created);
    return structuredClone(created);
  },
  async update(_playerId, id, update) {
    const index = characters.findIndex((c) => c.id === id);
    if (index < 0) throw new Error("Charakter nicht gefunden.");
    const character = validateCharacter({
      ...characters[index],
      ...update,
      id,
    });
    record("put", `/characters/${id}`, character);
    characters[index] = character;
    return structuredClone(character);
  },
  async updateCurrentStats(playerId, id, patch, options) {
    const previous = characters.find(c => c.id === id);
    if (!previous) throw new Error("Charakter nicht gefunden.");
    const normalized = validateCharacter(previous);
    return store.update(playerId, id, { sheet: { ...normalized.sheet,
      currentStats: applyCurrentStatsPatch(normalized.sheet.currentStats, patch, options),
    } });
  },
  async changeEquipment(playerId, id, command) {
    const previous = characters.find(c => c.id === id);
    if (!previous) throw new Error("Charakter nicht gefunden.");
    return store.update(playerId, id, { sheet: applyEquipmentCommand(previous.sheet, command) });
  },
  async changeHope(playerId, id, delta) {
    const previous = characters.find(c => c.id === id);
    if (!previous) throw new Error("Charakter nicht gefunden.");
    const current = validateCharacter(previous).sheet.currentStats;
    if (delta === -1 && current.hope < 1) throw new Error("Für diesen Wurf fehlt ein Punkt Hoffnung.");
    return store.updateCurrentStats(playerId, id, { hope: Math.min(previous.sheet.hope, current.hope + delta) });
  },
  async remove(_playerId, id, roomId) {
    if (characters.find((c) => c.id === id)?.roomId === roomId)
      throw new Error("Du kannst nicht deinen aktiven Charakter löschen.");
    record("delete", `/characters/${id}`);
    characters = characters.filter((c) => c.id !== id);
  },
  async select(_playerId, id, roomId) {
    record("patch", `/characters/${id}/room`, { roomId });
    characters = characters.map((c) => ({
      ...c,
      roomId: c.id === id ? roomId : c.roomId === roomId ? null : c.roomId,
    }));
  },
  async importCopies(_playerId, values) {
    const copies = values.map((value) => ({
      ...validateCharacter(value),
      id: crypto.randomUUID(),
      roomId: null,
    }));
    record("import", "/characters", copies);
    characters.push(...copies);
    return copies.length;
  },
};
export default store;
