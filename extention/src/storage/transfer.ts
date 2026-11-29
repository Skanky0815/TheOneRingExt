import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { validateCharacter } from "./validation";

export const BACKUP_FORMAT = "the-one-ring.characters";
export const BACKUP_VERSION = 6;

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
  if (
    backup.version !== 1 &&
    backup.version !== 2 &&
    backup.version !== 3 &&
    backup.version !== 4 &&
    backup.version !== 5 &&
    backup.version !== BACKUP_VERSION
  )
    throw new Error("Diese Sicherungsversion wird nicht unterstützt.");
  if (!Array.isArray(backup.characters) || backup.characters.length === 0)
    throw new Error("Die Sicherung enthält keine Charaktere.");
  // Zuerst die gesamte Datei prüfen; erst danach wird eine Transaktion gestartet.
  if (
    (backup.version === 2 ||
      backup.version === 3 ||
      backup.version === 4 ||
      backup.version === 5 ||
      backup.version === BACKUP_VERSION) &&
    backup.characters.some((value) => {
      if (!value || typeof value !== "object") return true;
      const sheet = (value as Record<string, unknown>).sheet;
      return !sheet || typeof sheet !== "object" || !("currentStats" in sheet);
    })
  )
    throw new Error("Die Sicherung enthält keine aktuellen Charakterwerte.");
  return backup.characters.map((value) => ({
    ...validateCharacter(value),
    roomId: null,
  }));
}
