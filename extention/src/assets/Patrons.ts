/** Vorläufiger Regelstand für #7: vom Nutzer zur Umsetzung freigegeben, Detailabgleich folgt. */
export const PATRONS = [
  {
    id: "balin",
    name: "Balin, Sohn Fundins",
    bonus: 1,
    effect:
      "Gemeinschaftspunkte einsetzen, um einen Kampfwurf bevorzugt auszuführen.",
    aliases: ["Balin"],
  },
  {
    id: "bilbo",
    name: "Bilbo Beutlin",
    bonus: 2,
    effect:
      "Die Unternehmung „Gönner treffen“ erhöht den Gemeinschaftswert um 1.",
    aliases: ["Bilbo", "Bilbo Baggins"],
  },
  {
    id: "cirdan",
    name: "Círdan der Schiffbauer",
    bonus: 1,
    effect:
      "Gemeinschaftspunkte einsetzen, um alle Würfel einer Probe neu zu werfen.",
    aliases: ["Círdan"],
  },
  {
    id: "gandalf",
    name: "Gandalf der Graue",
    bonus: 2,
    effect:
      "Gemeinschaftspunkte einsetzen, um eine Schattenprobe bevorzugt auszuführen.",
    aliases: ["Gandalf"],
  },
  {
    id: "gilraen",
    name: "Gilraen die Schöne",
    bonus: 0,
    effect: "Reiseereignisse im alten Arnor wie in Grenzland abwickeln.",
    aliases: ["Gilraen"],
  },
  {
    id: "bombadil",
    name: "Tom Bombadil und Goldbeere",
    bonus: 2,
    effect:
      "Alle Gemeinschaftspunkte einsetzen, um in Toms Land um ihre Hilfe zu bitten.",
    aliases: ["Tom Bombadil"],
  },
] as const;

export function findPatron(value: string) {
  return PATRONS.find(
    (patron) =>
      patron.id === value ||
      patron.name === value ||
      patron.aliases.some((alias) => alias === value),
  );
}

export function startingFellowship(base: number, patronId: string): number {
  const patron = PATRONS.find((candidate) => candidate.id === patronId);
  if (
    !patron ||
    !Number.isSafeInteger(base) ||
    base < 0 ||
    !Number.isSafeInteger(base + patron.bonus)
  )
    throw new Error(
      "Bitte einen Gönner und einen gültigen Gemeinschaftsgrundwert wählen.",
    );
  return base + patron.bonus;
}
