import apiClient from "../../libs/client.ts";
import type { Character } from "../context/CharacterSheetContext.tsx";

export async function fetchCharacterForRoom(roomId: string) {
  return await apiClient.get<Character[]>(`/characters?roomId=${roomId}`);
}

export async function createCharacter(character: Character) {
  return await apiClient.post(`/characters`, character);
}

export async function updateCharacter(
  id: string,
  character: Partial<Character>,
) {
  return await apiClient.put(`/characters/${id}`, character);
}
