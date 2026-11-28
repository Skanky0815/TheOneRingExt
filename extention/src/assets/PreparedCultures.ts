/** Beschreibungskarten ohne Spielwerte; werden erst nach GRW-Abgleich auswählbar. */
export type PreparedCulture = {
  name: string;
  description: string;
  rulebookPage: number;
};

// Eigene Kurzfassungen, keine übernommenen Regelbuchtexte.
// Kulturübersicht und Seiten: offizielle TOR-2e-Leseprobe (370267-sample.pdf).
// Hintergrund: Free-League-Vorstellung auf D&D Beyond (nur Hintergrund, keine 5e-Regeln).
export const PREPARED_CULTURES: readonly PreparedCulture[] = [
  {
    name: "Zwerge aus Durins Volk",
    description:
      "Durins Volk ist für seine Handwerkskunst und seine standhaften Krieger bekannt. Seine Heimat sind die Hallen unter den Bergen. Ein Held dieser Kultur bringt zwergische Entschlossenheit in die Gemeinschaft ein.",
    rulebookPage: 34,
  },
  {
    name: "Elben aus Lindon",
    description:
      "Die unsterblichen Elben aus Lindon bewahren die schwindende Schönheit Mittelerdes. Ihre lange Verbundenheit mit der Welt prägt ihren Blick auf das Abenteuer und auf die vergänglichen Leben ihrer Gefährten.",
    rulebookPage: 36,
  },
  {
    name: "Hobbits aus dem Auenland",
    description:
      "Die Hobbits des Auenlands sind ein kleines, bescheidenes Volk. Hinter ihrem unscheinbaren Auftreten kann überraschender Mut stecken. Ein Hobbit auf Abenteuerfahrt zeigt, dass Heldentum nicht von der Körpergröße abhängt.",
    rulebookPage: 38,
  },
  {
    name: "Menschen aus Bree",
    description:
      "Die Menschen aus dem Breeland sind bodenständig und unabhängig. Ihre Standfestigkeit macht sie zu verlässlichen Gefährten. Wer aus Bree aufbricht, kann der Gemeinschaft den Blick eines gewöhnlichen Menschen auf ungewöhnliche Gefahren mitgeben.",
    rulebookPage: 40,
  },
];
