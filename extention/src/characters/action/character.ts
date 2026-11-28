import apiClient from "../../libs/client.ts";
import type { Character } from "../../character-sheet/context/CharacterSheetContext.tsx";

export async function fetchCharacters() {
  return await apiClient.get<Character[]>(`/characters`);
}

export async function deleteCharacter(id: string) {
  return await apiClient.delete(`/characters/${id}`);
}

export async function changeCharacter({
  id,
  roomId,
}: {
  id: string;
  roomId: string;
}) {
  return await apiClient.patch(`/characters/${id}/room`, { roomId });
}
