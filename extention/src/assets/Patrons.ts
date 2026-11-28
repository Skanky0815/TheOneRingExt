import balinImage from "./img/patrons/balin.webp";
import bilboImage from "./img/patrons/bilbo.webp";
import cirdanImage from "./img/patrons/cirdan.webp";
import gandalfImage from "./img/patrons/gandalf.webp";
import gilraenImage from "./img/patrons/gilraen.webp";
import bombadilImage from "./img/patrons/bombadil.webp";

export type Patron = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  imageAlt: string;
  bonus: number;
  effect: string;
  aliases: readonly string[];
};

/** Vorläufiger Regelstand für #7: vom Nutzer zur Umsetzung freigegeben, Detailabgleich folgt. */
export const PATRONS = [
  {
    id: "balin",
    name: "Balin, Sohn Fundins",
    description:
      "Balin kennt die langen Wege zwischen Zwergenhallen und den Häusern alter Freunde. Hinter seinem freundlichen Wesen stehen Erfahrung und ein wacher Blick für die Schatten der Vergangenheit. Wer seinen Rat sucht, findet einen geduldigen Zuhörer und einen Gefährten mit Sinn für verlorene Heimat.",
    image: balinImage,
    imageAlt: "Balin mit weißem Bart und roter Kapuze auf einem Bergpfad",
    bonus: 1,
    effect:
      "Gemeinschaftspunkte einsetzen, um einen Kampfwurf bevorzugt auszuführen.",
    aliases: ["Balin"],
  },
  {
    id: "bilbo",
    name: "Bilbo Beutlin",
    description:
      "In Bilbos gemütlichem Heim haben Geschichten ferner Länder ebenso Platz wie eine gute Mahlzeit. Der weitgereiste Hobbit versteht die Sehnsucht nach dem Abenteuer – und weiß den Wert einer sicheren Heimkehr zu schätzen. Neugierige Gäste finden bei ihm ein offenes Ohr.",
    image: bilboImage,
    imageAlt: "Bilbo mit einem roten Buch vor einer Hobbithöhle",
    bonus: 2,
    effect:
      "Die Unternehmung „Gönner treffen“ erhöht den Gemeinschaftswert um 1.",
    aliases: ["Bilbo", "Bilbo Baggins"],
  },
  {
    id: "cirdan",
    name: "Círdan der Schiffbauer",
    description:
      "An den Grauen Anfurten blickt Círdan über das Meer und über viele Zeitalter zurück. Seine Worte sind bedacht, sein Urteil von langer Erfahrung geprägt. Reisende, die gegen den wachsenden Schatten bestehen wollen, finden bei ihm Ruhe, Weitblick und Verständnis für schwere Entscheidungen.",
    image: cirdanImage,
    imageAlt: "Círdan mit silbernem Haar vor Schiffen in einem stillen Hafen",
    bonus: 1,
    effect:
      "Gemeinschaftspunkte einsetzen, um alle Würfel einer Probe neu zu werfen.",
    aliases: ["Círdan"],
  },
  {
    id: "gandalf",
    name: "Gandalf der Graue",
    description:
      "Der graue Wanderer erscheint auf stillen Wegen ebenso unvermittelt wie an den Höfen der Mächtigen. Er erkennt Mut oft dort, wo andere nur gewöhnliche Leute sehen. Seine Fragen wecken Neugier – und seine Anliegen führen selten auf die bequemsten Pfade.",
    image: gandalfImage,
    imageAlt: "Gandalf mit grauem Hut und Wanderstab an einem nebligen Weg",
    bonus: 2,
    effect:
      "Gemeinschaftspunkte einsetzen, um eine Schattenprobe bevorzugt auszuführen.",
    aliases: ["Gandalf"],
  },
  {
    id: "gilraen",
    name: "Gilraen die Schöne",
    description:
      "Gilraen bewahrt die Erinnerung und die Hoffnung ihres Volkes in einer Zeit des Rückzugs. Sie kennt den Preis eines Lebens im Verborgenen und begegnet den Sorgen der Waldläufer mit klaren Worten. Ihr Vertrauen gilt jenen, die Verantwortung auch ohne Aussicht auf Ruhm tragen.",
    image: gilraenImage,
    imageAlt: "Gilraen mit einem Kind vor den Ruinen des Nordens",
    bonus: 0,
    effect: "Reiseereignisse im alten Arnor wie in Grenzland abwickeln.",
    aliases: ["Gilraen"],
  },
  {
    id: "bombadil",
    name: "Tom Bombadil und Goldbeere",
    description:
      "Zwischen alten Bäumen und fließendem Wasser liegt ein Haus voller Gesang und unbeschwerter Gastfreundschaft. Tom und Goldbeere begegnen der Welt auf ihre eigene Weise. Wer ihre Schwelle erreicht, kann die Last der Straße für einen Augenblick hinter sich lassen.",
    image: bombadilImage,
    imageAlt: "Tom in Blau und Goldbeere in Grün an einem Bach mit Seerosen",
    bonus: 2,
    effect:
      "Alle Gemeinschaftspunkte einsetzen, um in Toms Land um ihre Hilfe zu bitten.",
    aliases: ["Tom Bombadil"],
  },
] as const satisfies readonly Patron[];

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
