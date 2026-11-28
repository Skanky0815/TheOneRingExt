import celebornGaladrielImage from "./img/patrons/celeborn-galadriel.webp";
import froraImage from "./img/patrons/frora.webp";
import mjolinImage from "./img/patrons/mjolin.webp";
import dazaImage from "./img/patrons/daza.webp";
import nalImage from "./img/patrons/nal.webp";

/** Recherchevorschauen ohne unbestätigte Gemeinschaftsboni oder Regelwirkungen. */
export type PreparedPatron = {
  id: string;
  name: string;
  sourceBook: string;
  description: string;
  image: string | null;
  imageAlt: string;
};

// Eigene Kurztexte. Namen/Buchzuordnung sind vorläufig recherchiert,
// der Abgleich mit der verwendeten Ausgabe steht noch aus (siehe README).
export const PREPARED_PATRONS: readonly PreparedPatron[] = [
  {
    id: "celeborn-galadriel",
    image: celebornGaladrielImage,
    imageAlt:
      "Celeborn und Galadriel in hellen Gewändern zwischen goldenen Bäumen",
    name: "Celeborn und Galadriel",
    sourceBook: "Realms of the Three Rings",
    description:
      "Die Herrscher des Goldenen Waldes hüten Lórien in einer Welt, über der sich der Schatten ausbreitet. Wer sich in ihren Dienst stellt, kann an der Bewahrung dieses Elbenreichs mitwirken und Verbindungen zu anderen Zufluchten der Freien Völker knüpfen.",
  },
  {
    id: "frora",
    image: froraImage,
    imageAlt:
      "Fróra mit roten Zöpfen und einer Karte vor einem alten Zwergentor",
    name: "Fróra, Tochter Dwalins",
    sourceBook: "Moria – Through the Doors of Durin",
    description:
      "Fróra richtet ihren Blick auf die verlassenen Hallen von Khazad-dûm. Eine Gemeinschaft, die sich in die Dunkelheit wagt, könnte für sie erkunden, was aus der alten Zwergenheimat geworden ist und welche Wege noch hineinführen.",
  },
  {
    id: "mjolin",
    image: mjolinImage,
    imageAlt:
      "Mjolin mit grauem geflochtenem Bart in einer verwitterten Zwergenhalle",
    name: "Mjolin von Harmelt",
    sourceBook: "Moria – Through the Doors of Durin",
    description:
      "Mjolin herrscht über die Zwergenhallen von Harmelt. Die Hoffnung auf neue Reichtümer macht Moria für ihn zu einem gefährlichen Ziel. Eine Gemeinschaft könnte auf seinen Spuren nach Schätzen suchen und dabei erfahren, welchen Preis solche Hoffnungen haben.",
  },
  {
    id: "daza",
    image: dazaImage,
    imageAlt:
      "Daza mit dunklem geflochtenem Bart und roten Handschuhen auf einem Bergpfad",
    name: "Daza Redhanded",
    sourceBook: "Moria – Through the Doors of Durin",
    description:
      "Daza ist einer der möglichen zwergischen Auftraggeber für Expeditionen nach Moria. Mit diesem Gönner lässt sich die Reise in die verlassenen Hallen an persönliche Interessen knüpfen – und an die Frage, ob die Ziele von Auftraggeber und Gemeinschaft wirklich übereinstimmen.",
  },
  {
    id: "nal",
    image: nalImage,
    imageAlt: "Nál mit Schmiedeschürze und Hammer an einem Amboss vor der Esse",
    name: "Nál, die Schmiedin",
    sourceBook: "Moria – Through the Doors of Durin",
    description:
      "Die Schmiedin Nál eröffnet einen weiteren Zugang zu den zwergischen Interessen an Moria. Ihre Rolle als Auftraggeberin kann eine Gemeinschaft in die Tiefen von Khazad-dûm führen und die Erkundung mit den Hoffnungen eines einzelnen Zwergs verbinden.",
  },
];
