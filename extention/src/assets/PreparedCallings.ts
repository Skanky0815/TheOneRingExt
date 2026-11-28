import callingImage0 from "./img/illustrations/champion.webp";
import callingImage1 from "./img/illustrations/scholar.webp";
import callingImage2 from "./img/illustrations/treasure-hunter.webp";
import callingImage3 from "./img/illustrations/warden.webp";

/** Reine Vorschauen: keine unbestätigten Fertigkeiten, Merkmale oder Schattenpfade. */
export type PreparedCalling = {
  name: string;
  image: string;
  originalName: string;
  description: string;
  rulebookPage: number;
};

// Eigene Einführungstexte. Namen/Seiten: offizielle TOR-2e-Leseprobe;
// deutsche Namen: Ringbote-Rezension des 2e-Grundregelwerks (siehe README).
export const PREPARED_CALLINGS: readonly PreparedCalling[] = [
  {
    name: "Streiter",
    image: callingImage0,
    originalName: "Champion",
    rulebookPage: 44,
    description:
      "Du willst den Feinden der Freien Völker entgegentreten. Wo andere vor einer Bedrohung zurückweichen, suchst du die Gelegenheit, Mut und Entschlossenheit zu beweisen. Überlege, gegen wen du kämpfst und was dir einen Sieg wirklich wert macht.",
  },
  {
    name: "Gelehrter",
    image: callingImage1,
    originalName: "Scholar",
    rulebookPage: 45,
    description:
      "Alte Geschichten, vergessene Überlieferungen und ungelöste Rätsel wecken deine Neugier. Du ziehst aus, um Wissen zu bewahren und Antworten zu finden. Was möchtest du entdecken, und wem könnte dieses Wissen in dunklen Zeiten helfen?",
  },
  {
    name: "Schatzsucher",
    image: callingImage2,
    originalName: "Treasure Hunter",
    rulebookPage: 45,
    description:
      "Verlorene Schätze und verborgene Kostbarkeiten locken dich auf die Straße. Hinter alten Mauern und vergessenen Pfaden vermutest du Entdeckungen, die andere längst aufgegeben haben. Welche Kostbarkeit suchst du, und warum bedeutet sie dir so viel?",
  },
  {
    name: "Hüter",
    image: callingImage3,
    originalName: "Warden",
    rulebookPage: 46,
    description:
      "Du ziehst aus, damit andere in Sicherheit leben können. Eine Heimat, ein Volk oder Menschen, die dir am Herzen liegen, geben deiner Reise einen Sinn. Überlege, wen du schützen möchtest und welche Gefahren du dafür auf dich nimmst.",
  },
];
