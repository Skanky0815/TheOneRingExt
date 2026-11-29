import { Cultures } from "../../assets/Cultuers";
import { PREPARED_CULTURES } from "../../assets/PreparedCultures";
import { PATRONS } from "../../assets/Patrons";
import { PREPARED_PATRONS } from "../../assets/PreparedPatrons";
import { Callings } from "../../assets/Callings";
import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { CALLING_ILLUSTRATIONS } from "../../assets/illustrations";

export type SheetDetailKind = "culture" | "patron" | "calling" | "shadowPath";
export type SheetDetail = {
  name: string;
  description: string;
  image: string | null;
  imageAlt: string;
};

const normalize = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLocaleLowerCase("de");

/** Nur Darstellung: Vorschauen werden dadurch nicht zur Erstellung freigeschaltet. */
export function findSheetDetail(
  kind: SheetDetailKind,
  value: string,
): SheetDetail | undefined {
  const query = normalize(value);
  if (!query) return undefined;
  if (kind === "shadowPath") {
    const path = Callings.map((calling) => calling.shadowPath).find(
      (entry) => normalize(entry.name) === query,
    );
    return path && { ...path, image: null, imageAlt: path.name };
  }
  if (kind === "calling") {
    const calling = [...Callings, ...PREPARED_CALLINGS].find((entry) =>
      [
        entry.name,
        ...("originalName" in entry ? [entry.originalName] : []),
      ].some((name) => typeof name === "string" && normalize(name) === query),
    );
    return (
      calling && {
        name: calling.name,
        description: calling.description,
        image:
          "image" in calling
            ? calling.image
            : (CALLING_ILLUSTRATIONS[calling.name] ?? null),
        imageAlt: calling.name,
      }
    );
  }
  if (kind === "patron") {
    return [...PATRONS, ...PREPARED_PATRONS].find((patron) =>
      [
        patron.id,
        patron.name,
        ...("aliases" in patron ? patron.aliases : []),
      ].some((name) => typeof name === "string" && normalize(name) === query),
    );
  }
  const culture = [...Cultures, ...PREPARED_CULTURES].find(
    (entry) => normalize(entry.name) === query,
  );
  return culture && { ...culture, imageAlt: culture.name };
}
