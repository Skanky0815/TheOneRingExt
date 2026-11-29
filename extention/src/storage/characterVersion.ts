/** Bei inkompatiblen Änderungen am Charakterformat erhöhen; unabhängig vom JSON-Container. */
export const CHARACTER_DATA_VERSION = 1;

export function characterVersionNotice(
  version: number | undefined,
): string | null {
  if (version === undefined)
    return "Unversionierter Charakter: Die Kompatibilität mit dem aktuellen Datenstand ist nicht bestätigt.";
  if (version !== CHARACTER_DATA_VERSION)
    return `Inkompatibler Charakter-Datenstand ${version}. Unterstützt wird Version ${CHARACTER_DATA_VERSION}.`;
  return null;
}
