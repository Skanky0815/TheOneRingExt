import { Cultures } from "../assets/Cultuers";
import { Callings } from "../assets/Callings";
import { PREPARED_CULTURES } from "../assets/PreparedCultures";
import { PREPARED_CALLINGS } from "../assets/PreparedCallings";
import { PORTRAIT_CATALOG } from "./portraitCatalog";

export type PortraitGender = "weiblich" | "männlich" | "divers";
export type LibraryPortrait = {
  id: string;
  name: string;
  culture: string;
  calling: string;
  gender: PortraitGender;
  image: string;
  identity: string;
};
export type PortraitFilters = {
  culture: string;
  calling: string;
  gender: PortraitGender | "";
};
export const PORTRAIT_CULTURES = [
  ...new Set([
    ...Cultures.map(({ name }) => name),
    ...PREPARED_CULTURES.map(({ name }) => name),
  ]),
].sort((a, b) => a.localeCompare(b, "de"));
export const PORTRAIT_CALLINGS = [
  ...new Set([
    ...Callings.map(({ name }) => name),
    ...PREPARED_CALLINGS.map(({ name }) => name),
  ]),
].sort((a, b) => a.localeCompare(b, "de"));

// Statische, durch Vite aufgelöste Assets; Prompts und lokale Quellpfade bleiben außerhalb des App-Bundles.
const images = import.meta.glob<string>("../assets/img/portraits/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
export const PORTRAIT_LIBRARY: readonly LibraryPortrait[] =
  PORTRAIT_CATALOG.map(({ file, ...portrait }) => ({
    ...portrait,
    image: images[`../assets/img/portraits/${file}`] ?? "",
  }));

export function filterPortraits(filters: PortraitFilters) {
  return PORTRAIT_LIBRARY.filter(
    (portrait) =>
      (!filters.culture || portrait.culture === filters.culture) &&
      (!filters.calling || portrait.calling === filters.calling) &&
      (!filters.gender || portrait.gender === filters.gender),
  );
}

export async function loadLibraryPortrait(
  portrait: LibraryPortrait,
  signal?: AbortSignal,
) {
  const response = await fetch(portrait.image, { signal });
  if (!response.ok)
    throw new Error(
      "Das Porträt konnte nicht geladen werden. Bitte erneut versuchen oder ein eigenes Bild hochladen.",
    );
  return response.blob();
}
