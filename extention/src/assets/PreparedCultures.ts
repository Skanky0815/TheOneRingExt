import cultureImage0 from "./img/illustrations/durins-folk.webp";
import cultureImage1 from "./img/illustrations/elves-lindon.webp";
import cultureImage2 from "./img/illustrations/hobbits-shire.webp";
import cultureImage3 from "./img/illustrations/bree-folk.webp";
import cultureImage4 from "./img/illustrations/beornings.webp";
import cultureImage5 from "./img/illustrations/elves-mirkwood.webp";
import cultureImage6 from "./img/illustrations/woodmen-wilderland.webp";
import cultureImage7 from "./img/illustrations/high-elves-rivendell.webp";
import cultureImage8 from "./img/illustrations/elves-lorien.webp";
import cultureImage9 from "./img/illustrations/dwarves-nogrod-belegost.webp";

/** Beschreibungskarten ohne Spielwerte; werden erst nach GRW-Abgleich auswählbar. */
export type PreparedCulture = {
  name: string;
  image: string;
  description: string;
  rulebookPage?: number;
  sourceBook?: string;
};

// Eigene Kurzfassungen, keine übernommenen Regelbuchtexte.
// Kulturübersicht und Seiten: offizielle TOR-2e-Leseprobe (370267-sample.pdf).
// Hintergrund: Free-League-Vorstellung auf D&D Beyond (nur Hintergrund, keine 5e-Regeln).
export const PREPARED_CULTURES: readonly PreparedCulture[] = [
  {
    name: "Zwerge aus Durins Volk",
    image: cultureImage0,
    description:
      "Durins Volk ist für seine Handwerkskunst und seine standhaften Krieger bekannt. Seine Heimat sind die Hallen unter den Bergen. Ein Held dieser Kultur bringt zwergische Entschlossenheit in die Gemeinschaft ein.",
    rulebookPage: 34,
  },
  {
    name: "Elben aus Lindon",
    image: cultureImage1,
    description:
      "Die unsterblichen Elben aus Lindon bewahren die schwindende Schönheit Mittelerdes. Ihre lange Verbundenheit mit der Welt prägt ihren Blick auf das Abenteuer und auf die vergänglichen Leben ihrer Gefährten.",
    rulebookPage: 36,
  },
  {
    name: "Hobbits aus dem Auenland",
    image: cultureImage2,
    description:
      "Die Hobbits des Auenlands sind ein kleines, bescheidenes Volk. Hinter ihrem unscheinbaren Auftreten kann überraschender Mut stecken. Ein Hobbit auf Abenteuerfahrt zeigt, dass Heldentum nicht von der Körpergröße abhängt.",
    rulebookPage: 38,
  },
  {
    name: "Menschen aus Bree",
    image: cultureImage3,
    description:
      "Die Menschen aus dem Breeland sind bodenständig und unabhängig. Ihre Standfestigkeit macht sie zu verlässlichen Gefährten. Wer aus Bree aufbricht, kann der Gemeinschaft den Blick eines gewöhnlichen Menschen auf ungewöhnliche Gefahren mitgeben.",
    rulebookPage: 40,
  },
  {
    name: "Beorninger",
    image: cultureImage4,
    sourceBook: "Peoples of Wilderland",
    description:
      "Unter Beorns Schutz haben sich freie Menschen zwischen dem Nebelgebirge und dem Düsterwald zusammengeschlossen. Sie sind kräftig, eigenständig und ihren bewährten Freunden treu. Ihre Höfe, Herden und Bienenstöcke ernähren sie; die Wege über den Anduin behalten sie wachsam im Blick.",
    rulebookPage: 2,
  },
  {
    name: "Elben des Düsterwalds",
    image: cultureImage5,
    sourceBook: "Peoples of Wilderland",
    description:
      "Die Elben des Düsterwalds gehören zu den Völkern Rhovanions. Ihre Heimat ist ein Wald, dessen Name schon von den Gefahren kündet, die Reisende dort erwarten. Ein Held dieser Kultur verbindet die Gemeinschaft mit dieser anderen Seite des Nebelgebirges.",
  },
  {
    name: "Waldmenschen Wilderlands",
    image: cultureImage6,
    sourceBook: "Peoples of Wilderland",
    description:
      "Die Waldmenschen gehören zu den freien Menschen Rhovanions. Ihre Geschichten führen die Gemeinschaft nach Wilderland, in die Nähe des Düsterwalds und seiner Gefahren. Ein Held dieser Kultur kann die Sorge um Heimat und Gefährten zum Anlass seiner Reise machen.",
  },
  {
    name: "Hochelben aus Bruchtal",
    image: cultureImage7,
    sourceBook: "Realms of the Three Rings",
    description:
      "Bruchtal gehört zu den letzten Reichen der Westelben. Ein Hochelb aus dieser Zuflucht trägt die Erinnerung an die vergangenen Zeitalter mit sich. Auf Reisen begegnet er einer Welt, deren Schönheit bewahrt werden soll und deren Zukunft immer ungewisser wird.",
  },
  {
    name: "Elben aus Lórien",
    image: cultureImage8,
    sourceBook: "Realms of the Three Rings",
    description:
      "Lórien ist eines der Elbenreiche, in denen die Macht der Drei Ringe etwas von der Schönheit vergangener Zeiten erhält. Wer von dort aufbricht, verlässt eine bewahrte Welt und stellt sich den Gefahren, die jenseits ihrer Grenzen wachsen.",
  },
  {
    name: "Zwerge aus Nogrod und Belegost",
    image: cultureImage9,
    sourceBook: "Moria – Through the Doors of Durin",
    description:
      "Ein Zwerg aus Nogrod und Belegost bringt eine weitere zwergische Herkunft in die Gemeinschaft ein. Die verlassenen Hallen von Khazad-dûm können zum Ziel seiner Reise werden: als Suche nach verlorenen Schätzen, als gefährliche Erkundung oder als Hoffnung auf die Rückgewinnung einer Zwergenheimat.",
  },
];
