import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { validateCharacter } from "./validation";

export const BACKUP_FORMAT = "the-one-ring.characters";
export const BACKUP_VERSION = 1;

export function serializeCharacters(characters: Character[]): string {
  return JSON.stringify(
    {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      characters: characters.map((character) => ({
        ...validateCharacter(character),
        roomId: null,
      })),
    },
    null,
    2,
  );
}

export function parseCharacters(json: string): Character[] {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("Die Datei enthält kein gültiges JSON.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Keine The-One-Ring-Sicherungsdatei.");
  const backup = data as Record<string, unknown>;
  if (backup.format !== BACKUP_FORMAT)
    throw new Error("Unbekanntes Sicherungsformat.");
  if (backup.version !== BACKUP_VERSION)
    throw new Error("Diese Sicherungsversion wird nicht unterstützt.");
  if (!Array.isArray(backup.characters) || backup.characters.length === 0)
    throw new Error("Die Sicherung enthält keine Charaktere.");
  // Zuerst die gesamte Datei prüfen; erst danach wird eine Transaktion gestartet.
  return backup.characters.map((value) => ({
    ...validateCharacter(value),
    roomId: null,
  }));
}
