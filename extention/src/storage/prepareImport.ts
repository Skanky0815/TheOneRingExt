import { parseCharacters } from "./transfer";
import { portraitBlob, roundPortrait } from "../portraits/portrait";

/** Vollständig prüfen/dekodieren, bevor irgendeine Kopie geschrieben wird. */
export async function prepareCharacterImport(json: string) {
  return Promise.all(
    parseCharacters(json).map(async (hero) => ({
      ...hero,
      portrait: hero.portrait
        ? await roundPortrait(portraitBlob(hero.portrait))
        : null,
    })),
  );
}
