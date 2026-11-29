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
  preferredCallings: readonly string[];
  goal: string;
  aliases: readonly string[];
};

/** Eigene Kurzfassungen nach der bereitgestellten deutschen GRW-Gönnertabelle. */
export const PATRONS = [
  {
    id: "balin",
    name: "Balin, Sohn Fundins",
    description:
      "Balin kennt die langen Wege zwischen Zwergenhallen und den Häusern alter Freunde. Hinter seinem freundlichen Wesen stehen Erfahrung und ein wacher Blick für die Schatten der Vergangenheit. Wer seinen Rat sucht, findet einen geduldigen Zuhörer und einen Gefährten mit Sinn für verlorene Heimat.",
    image: balinImage,
    imageAlt: "Balin mit weißem Bart und roter Kapuze auf einem Bergpfad",
    bonus: 1,
    effect: "Ein Gefährtenpunkt macht einen Angriffswurf bevorzugt.",
    preferredCallings: ["Befehlshaber", "Streiter"],
    goal: "Alte Festungen zurückerobern und feindliche Handlanger beseitigen.",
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
      "Besuchst du Bilbo mit der Unternehmung „Einen Gönner treffen“, steigt der Gefährtenwert um 1.",
    preferredCallings: ["Schatzsucher", "Gelehrter"],
    goal: "Vergessenes Wissen und verschollene Dinge wiederfinden.",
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
      "Für 1 Gefährtenpunkt darf ein Wurf mit allen Würfeln wiederholt werden. Mit „Einen Gönner treffen“ kannst du bei Círdan ein Gerücht erfahren.",
    preferredCallings: ["Bote", "Gelehrter"],
    goal: "Hoffnung erneuern und das Wissen vergangener Zeitalter bewahren.",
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
    effect: "Ein Gefährtenpunkt macht eine Schattenprobe bevorzugt.",
    preferredCallings: ["Bote", "Befehlshaber"],
    goal: "Die Freien Völker warnen und zum Handeln bewegen.",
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
    effect:
      "Reiseereignisse im alten Reich Arnor werden wie in den Grenzlanden abgewickelt. Mit „Einen Gönner treffen“ kannst du bei Gilraen ein Gerücht erfahren.",
    preferredCallings: ["Streiter", "Hüter"],
    goal: "Den Feind bekämpfen und die Schwachen beschützen.",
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
      "In Toms Land könnt ihr alle Gefährtenpunkte ausgeben, um Tom oder Goldbeere um Eingreifen zu bitten.",
    preferredCallings: ["Hüter", "Schatzsucher"],
    goal: "Das Land schützen und Vergrabenes finden und behüten.",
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
