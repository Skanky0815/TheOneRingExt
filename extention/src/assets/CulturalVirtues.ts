/** Eigene Regelkurzfassungen nach bereitgestellten deutschen GRW-Fotos, S. 81–89.
 * Nur Nachschlagewerk: keine Vergabe oder automatische Anwendung von Effekten.
 */
export type CulturalVirtue = {
  id: string;
  culture: string;
  name: string;
  minimumWisdom: 2;
  page: number;
  effect: string;
};
export const CULTURAL_VIRTUES = [
  {
    id: "cram",
    culture: "Bardinger",
    name: "Cram",
    minimumWisdom: 2,
    page: 81,
    effect:
      "Reiseereignisse verursachen 1 Punkt weniger Erschöpfung. Bei einer Kurzen Rast erhalten du und alle Mitglieder der Gemeinschaft zusätzlich Ausdauer in Höhe deiner Weisheit zurück.",
  },
  {
    id: "bird-speech",
    culture: "Bardinger",
    name: "Die Sprache der Vögel",
    minimumWisdom: 2,
    page: 81,
    effect:
      "Mit einer passenden Probe, meist Auftreten, Musizieren oder Überreden, kannst du mit Vögeln sprechen. Im Freien bist du je einmal pro Kampf, Beratung und Reise bei einem Wurf deiner Wahl inspiriert.",
  },
  {
    id: "dragon-slayer",
    culture: "Bardinger",
    name: "Drachentöter",
    minimumWisdom: 2,
    page: 81,
    effect:
      "Alle Angriffswürfe gegen große Geschöpfe mit Macht 2 oder höher sind bevorzugt.",
  },
  {
    id: "mighty-shot",
    culture: "Bardinger",
    name: "Heftiger Schuss",
    minimumWisdom: 2,
    page: 81,
    effect:
      "Erzielst du bei einem Fernkampfangriff einen Durchbohrenden Treffer, ist der Schutzwurf des Ziels benachteiligt.",
  },
  {
    id: "high-destiny",
    culture: "Bardinger",
    name: "Hohe Bestimmung",
    minimumWisdom: 2,
    page: 82,
    effect:
      "Die erste eigentlich tödliche Wunde tötet dich nicht: Du bleibst verwundet am Leben und dein maximaler Hoffnungswert steigt sofort um 2. Diese Rettung geschieht nur einmal.",
  },
  {
    id: "dwarf-friend",
    culture: "Bardinger",
    name: "Zwergenfreund",
    minimumWisdom: 2,
    page: 82,
    effect:
      "Ist dein Wichtiger Gefährte ein Zwerg und kämpft ihr beide in Verteidigungshaltung, könnt ihr einander mit „Gefährten beschützen“ als Nebenaktion unterstützen. Außerdem gelten Zwerge dir gegenüber in der Interaktionsphase einer Beratung immer als freundlich.",
  },
  {
    id: "elf-dreams",
    culture: "Elben aus Lindon",
    name: "Elbenträume",
    minimumWisdom: 2,
    page: 82,
    effect:
      "Während einfacher, wiederholender Handlungen benötigst du keinen Schlaf. Nach einer Kurzen Rast bist du so ausgeruht wie nach einer Ausgedehnten Rast.",
  },
  {
    id: "elbereth",
    culture: "Elben aus Lindon",
    name: "Elbereth Gilthoniel!",
    minimumWisdom: 2,
    page: 83,
    effect:
      "Dein maximaler Hoffnungswert steigt um 1. Während einer Abenteuerphase kannst du bei so vielen Würfen inspiriert sein, wie deine Weisheit beträgt.",
  },
  {
    id: "old-memories",
    culture: "Elben aus Lindon",
    name: "Erinnerung an alte Zeiten",
    minimumWisdom: 2,
    page: 83,
    effect:
      "Wirst du Ziel eines Reiseereignisses, wird der Wurf auf die Reiseereignistabelle wie im Grenzland abgelegt: Die Spielleitung wirft zwei Heldenwürfel und behält das bessere Ergebnis.",
  },
  {
    id: "unseen",
    culture: "Elben aus Lindon",
    name: "Gegen das Unsichtbare",
    minimumWisdom: 2,
    page: 83,
    effect:
      "Schattenproben gegen Schrecken sind bevorzugt. Würfe, die dir böse Geister oder Gespenster aufzwingen, erhalten zusätzlich 1 Erfolgswürfel; dies gilt auch für von ihnen besessene Geschöpfe.",
  },
  {
    id: "bright-wrath",
    culture: "Elben aus Lindon",
    name: "Gleißender Zorn",
    minimumWisdom: 2,
    page: 84,
    effect:
      "Bei einem gelungenen Angriff verliert der Gegner 1 zusätzlichen Punkt Hass oder Entschlossenheit und einen weiteren für jedes erzielte Erfolgssymbol.",
  },
  {
    id: "deadly-archer",
    culture: "Elben aus Lindon",
    name: "Tödlicher Schütze",
    minimumWisdom: 2,
    page: 84,
    effect:
      "Mit einem Bogen, jedoch keinem Langbogen, kannst du in der Kampfhaltung Hinten die Kampfaufgabe „Schuss vorbereiten“ als Nebenaktion durchführen.",
  },
  {
    id: "three-is-company",
    culture: "Hobbits aus dem Auenland",
    name: "Drei Mann hoch",
    minimumWisdom: 2,
    page: 84,
    effect:
      "Der Gefährtenwert deiner Gemeinschaft steigt um 1. Außerdem darfst du einen zweiten Wichtigen Gefährten auswählen.",
  },
  {
    id: "small-folk",
    culture: "Hobbits aus dem Auenland",
    name: "Kleines Volk",
    minimumWisdom: 2,
    page: 85,
    effect:
      "Im Nahkampf mit einem größeren Geschöpf erhältst du +2 Parade. Darüber hinaus kannst du die Haltung Hinten einnehmen, selbst wenn nur ein weiterer Gefährte eine Nahkampfhaltung eingenommen hat.",
  },
  {
    id: "vanishing",
    culture: "Hobbits aus dem Auenland",
    name: "Kunst des Verschwindens",
    minimumWisdom: 2,
    page: 85,
    effect:
      "Bietet sich eine Gelegenheit zum Verstecken oder heimlichen Entkommen, lege Heimlichkeit ab. Mit mindestens einem Erfolgssymbol kannst du eines ausgeben, um unbemerkt zu verschwinden und später aus deinem Versteck hervorzutreten.",
  },
  {
    id: "sure-hand",
    culture: "Hobbits aus dem Auenland",
    name: "Sichere Hand",
    minimumWisdom: 2,
    page: 85,
    effect:
      "Alle Fernangriffe sind bevorzugt. Ein geworfener Stein verursacht bei einer 1 auf dem Heldenwürfel einen Durchbohrenden Treffer mit Verletzungswert 12.",
  },
  {
    id: "brave-in-need",
    culture: "Hobbits aus dem Auenland",
    name: "Tapfer in der Not",
    minimumWisdom: 2,
    page: 85,
    effect:
      "Solange du verzweifelt, erschöpft oder verwundet bist, bist du bei allen Würfen inspiriert.",
  },
  {
    id: "old-roots",
    culture: "Hobbits aus dem Auenland",
    name: "Zäh wie alte Baumwurzeln",
    minimumWisdom: 2,
    page: 85,
    effect:
      "Zur Bestimmung der Verletzungsschwere wirfst du zwei Heldenwürfel und behältst das bessere Ergebnis. Bei einer Rast zählt deine Kraft doppelt für die Berechnung zurückgewonnener Ausdauer.",
  },
  {
    id: "steadfast",
    culture: "Menschen aus Bree",
    name: "Beständigkeit",
    minimumWisdom: 2,
    page: 85,
    effect:
      "Am Ende jeder Kampfrunde erhältst du Ausdauer in Höhe des höheren Werts aus Mut und Tapferkeit zurück, sofern du weder verwundet noch verzweifelt bist.",
  },
  {
    id: "bree-pony",
    culture: "Menschen aus Bree",
    name: "Bree-Pony",
    minimumWisdom: 2,
    page: 86,
    effect:
      "Dein maximaler Hoffnungswert steigt um 1. Dein Pony besitzt unabhängig von deinem Lebensstandard Vitalität 4. Nach einer Trennung kannst du es am verlassenen Ort wiederfinden oder es bei der nächsten Rast zu dir kommen lassen.",
  },
  {
    id: "smoke-art",
    culture: "Menschen aus Bree",
    name: "Die Kunst des Rauchens",
    minimumWisdom: 2,
    page: 86,
    effect:
      "Wenn du mindestens 1 Hoffnung zurückerhältst, erhältst du 1 zusätzlichen Hoffnungspunkt, unabhängig davon, ob dies in einer Abenteuer- oder Gefährtenphase geschieht.",
  },
  {
    id: "friendly",
    culture: "Menschen aus Bree",
    name: "Freundschaftlich und vertraut",
    minimumWisdom: 2,
    page: 86,
    effect:
      "Die Höchstzahl deiner Würfe bei einer Beratung steigt um 1. Die Leute, denen du begegnest, verhalten sich dir gegenüber immer freundlich.",
  },
  {
    id: "desperate-courage",
    culture: "Menschen aus Bree",
    name: "Mut der Verzweiflung",
    minimumWisdom: 2,
    page: 87,
    effect:
      "Gibst du Hoffnung für einen Wurf aus, kannst du zusätzlich 1 Schattenpunkt erhalten, um bei diesem Wurf inspiriert zu sein.",
  },
  {
    id: "bree-news",
    culture: "Menschen aus Bree",
    name: "Seltsam wie Neuigkeiten aus Bree",
    minimumWisdom: 2,
    page: 87,
    effect:
      "In einer Gefährtenphase kannst du Rätseln oder Verständnis ablegen. Bei Erfolg teilt dir die Spielleitung ein Gerücht mit.",
  },
  {
    id: "ranger-endurance",
    culture: "Waldläufer des Nordens",
    name: "Ausdauer des Waldläufers",
    minimumWisdom: 2,
    page: 87,
    effect:
      "Trägst du höchstens einen Lederpanzer und keinen Schild, erleidest du während einer Reise keine Erschöpfung.",
  },
  {
    id: "arnor-heir",
    culture: "Waldläufer des Nordens",
    name: "Erbe von Arnor",
    minimumWisdom: 2,
    page: 88,
    effect:
      "Lege mit der Spielleitung nach den Regeln auf Seite 161 ein Sagenhaftes Artefakt oder eine Berühmte Waffe mit einer einzigen Magischen Belohnung fest. Beim Ruhestand kannst du den Gegenstand als zusätzliches Erbstück weitergeben.",
  },
  {
    id: "royal-revelation",
    culture: "Waldläufer des Nordens",
    name: "Königliche Offenbarung",
    minimumWisdom: 2,
    page: 88,
    effect:
      "Einmal pro Kampf kannst du in Bereitschaftshaltung „Kameraden anspornen“ als Nebenaktion durchführen. Alle Mitglieder der Gemeinschaft einschließlich dir sind bei ihren Würfen in der nächsten Runde inspiriert.",
  },
  {
    id: "foresight",
    culture: "Waldläufer des Nordens",
    name: "Voraussicht der Ahnen",
    minimumWisdom: 2,
    page: 88,
    effect:
      "Pro Abenteuerphase kannst du die Gabe so oft wie deine Weisheit für dich oder ein Mitglied der Gemeinschaft einsetzen, um alle Würfel eines Wurfs neu werfen zu lassen. Dies kann auch den Wurf eines Gegners betreffen, der den Begünstigten ins Auge gefasst hat.",
  },
  {
    id: "wild-ways",
    culture: "Waldläufer des Nordens",
    name: "Wege der Wildnis",
    minimumWisdom: 2,
    page: 88,
    effect:
      "Für einen Wurf auf Erkunden, Jagen oder Reisen kannst du 1 Hoffnung für einen magischen Erfolg ausgeben. Außerdem darfst du auf einer Reise mehrere Rollen übernehmen.",
  },
  {
    id: "willpower",
    culture: "Waldläufer des Nordens",
    name: "Willensstärke",
    minimumWisdom: 2,
    page: 88,
    effect:
      "Schattenproben gegen Schrecken erhalten 1 zusätzlichen Erfolgswürfel.",
  },
  {
    id: "baruk-khazad",
    culture: "Zwerge aus Durins Volk",
    name: "Baruk Khazâd!",
    minimumWisdom: 2,
    page: 88,
    effect:
      "In Offensiver Haltung kannst du einmal pro Kampf deinen Angriffswurf bevorzugt ablegen und die Kampfaufgabe „Gegner einschüchtern“ als Nebenaktion durchführen.",
  },
  {
    id: "broken-spells",
    culture: "Zwerge aus Durins Volk",
    name: "Bruchstückhafte Zauber",
    minimumWisdom: 2,
    page: 89,
    effect:
      "Markiere je eine Fertigkeit aus Kraft, Mut und Verstand mit einem eigenen Punkt oder einer Rune. Bei einer dieser Fertigkeiten kannst du 1 Hoffnung für einen magischen Erfolg ausgeben. Die Markierung ist keine Bevorzugung.",
  },
  {
    id: "dark-business",
    culture: "Zwerge aus Durins Volk",
    name: "Dunkelheit für die dunklen Geschäfte",
    minimumWisdom: 2,
    page: 89,
    effect:
      "Im Dunkeln, nachts oder unterirdisch, sind alle deine Würfe inspiriert.",
  },
  {
    id: "durins-way",
    culture: "Zwerge aus Durins Volk",
    name: "Durins Weg",
    minimumWisdom: 2,
    page: 89,
    effect:
      "Kämpfst du unterirdisch oder in anderen beengten Räumen, beispielsweise in einem Gebäude, erhältst du +2 Parade.",
  },
  {
    id: "stone-hard",
    culture: "Zwerge aus Durins Volk",
    name: "Hart wie Stein",
    minimumWisdom: 2,
    page: 89,
    effect:
      "Solange du nicht verzweifelt bist, sind deine Schutzwürfe bevorzugt.",
  },
  {
    id: "unbreakable",
    culture: "Zwerge aus Durins Volk",
    name: "Unbezähmbarer Geist",
    minimumWisdom: 2,
    page: 89,
    effect:
      "Dein maximaler Hoffnungswert steigt um 1. Schattenproben gegen Hexerei erhalten 1 zusätzlichen Erfolgswürfel.",
  },
] as const satisfies readonly CulturalVirtue[];

export function culturalVirtuesFor(culture: string): readonly CulturalVirtue[] {
  return CULTURAL_VIRTUES.filter((virtue) => virtue.culture === culture);
}

/** Only the acquisition basics; effect conditions remain in the individual rule text. */
export function meetsCulturalVirtueBasics(
  culture: string,
  wisdom: number,
  id: string,
): boolean {
  return (
    Number.isSafeInteger(wisdom) &&
    wisdom >= 2 &&
    wisdom <= 6 &&
    CULTURAL_VIRTUES.some(
      (virtue) => virtue.id === id && virtue.culture === culture,
    )
  );
}
