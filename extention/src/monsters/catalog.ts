import soldierAmbience from "../assets/img/monsters/orc-soldier-ambience.webp";
import archerAmbience from "../assets/img/monsters/goblin-archer-ambience.webp";
import guardAmbience from "../assets/img/monsters/orc-guard-ambience.webp";
import chiefAmbience from "../assets/img/monsters/orc-chieftain-ambience.webp";
import bodyguardAmbience from "../assets/img/monsters/great-orc-bodyguard-ambience.webp";
import greatChiefAmbience from "../assets/img/monsters/great-orc-chieftain-ambience.webp";
import { TROLLS } from "./trolls";

export interface Monster {
  id: string;
  name: string;
  type: string;
  description: string;
  token: string;
  ambience: string;
  ambienceAlt: string;
  traits: readonly string[];
  stats: {
    attribute: number;
    endurance: number;
    might: number;
    hate: number;
    parry: number | null;
    armour: number;
  };
  attacks: readonly {
    name: string;
    rank: number;
    values: string;
    note?: string;
  }[];
  abilities: readonly {
    name: string;
    description: string;
    optional?: boolean;
  }[];
  source: string;
}

// Gemeinsame Ork-Fähigkeiten aus Foto 2; Abscheu bleibt eine optionale SL-Ergänzung.
const commonOrcAbilities: Monster["abilities"] = [
  {
    name: "Hasst das Sonnenlicht",
    description:
      "In jeder Runde unter voller Sonneneinstrahlung verliert der Ork 1 Punkt Hass.",
  },
  {
    name: "Abscheu (Ziel)",
    description:
      "Die Spielleitung kann ein Ziel seiner Abscheu festlegen. Gegen dieses Ziel sind seine Angriffe bevorzugt. Diese Ergänzung gilt nicht automatisch für jeden Ork.",
    optional: true,
  },
];
const cowardice = {
  name: "Feigheit",
  description:
    "Eine Beeinträchtigung durch die Kampfaufgabe „Feind einschüchtern“ kostet diesen Ork zusätzlich 1 Punkt Hass.",
};
const snakeSpeed = {
  name: "Schlangengleiche Schnelligkeit",
  description:
    "Wird der Ork angegriffen, kann er 1 Punkt Hass einsetzen. Der gegen ihn gerichtete Angriffswurf wird dadurch benachteiligt.",
};
const victoryCry = {
  name: "Siegesgebrüll",
  description:
    "Für 1 Punkt Hass gibt der Ork jedem anderen am Kampf beteiligten Ork 1 Punkt Hass zurück.",
};
const source = (photo: number) =>
  `Nutzerfotos vom 29.11.2026: Foto ${photo} (Gegnerprofil), Foto 2 (allgemeine Ork-Fähigkeiten). Buchausgabe und Seitenzahlen noch zu ergänzen. Waffenwerte in der Schreibweise der Vorlage; Fähigkeiten selbst zusammengefasst. Keine automatische Kampf- oder Ressourcenabwicklung.`;
const token = (id: string) =>
  `${import.meta.env.BASE_URL}monsters/${id}-token.png`;

export const GOBLIN_ARCHER: Monster = {
  id: "goblin-archer",
  name: "Bilwiss-Bogenschütze",
  type: "Ork",
  description:
    "Ein schmaler Bilwiss beobachtet den Weg aus sicherer Deckung. Seine wachen Augen finden auch im Halbdunkel ein Ziel, während er mit ruhiger Hand den nächsten Pfeil vorbereitet.",
  token: token("goblin-archer"),
  ambience: archerAmbience,
  ambienceAlt: "Bilwiss-Bogenschütze auf einem Felsvorsprung in einer Höhle",
  traits: ["Gerissen", "Scharfe Augen"],
  stats: {
    attribute: 2,
    endurance: 8,
    might: 1,
    hate: 2,
    parry: null,
    armour: 1,
  },
  attacks: [
    { name: "Hornbogen", rank: 3, values: "3/14", note: "Durchstoßen" },
    { name: "Schartiges Messer", rank: 2, values: "2/14" },
  ],
  abilities: [
    cowardice,
    {
      name: "Orkgift",
      description:
        "Verursacht einer seiner Angriffe eine Wunde, wird das Ziel außerdem vergiftet. Die weiteren Giftauswirkungen sind auf Seite 134 der Vorlage beschrieben; sie werden hier nicht automatisch angewendet.",
    },
    ...commonOrcAbilities,
  ],
  source: source(6),
};

export const ORC_SOLDIER: Monster = {
  id: "orc-soldier",
  name: "Ork-Soldat",
  type: "Ork",
  description:
    "Ein streitsüchtiger Orkkrieger mit grober Ausrüstung und gebogener Klinge. Unter einem gefürchteten Anführer wird aus seinem ungeordneten Haufen eine gefährliche Kampftruppe.",
  token: token("orc-soldier"),
  ambience: soldierAmbience,
  ambienceAlt: "Ork-Soldat vor einer Bergwerksruine",
  traits: ["Rachsüchtig", "Widerspenstig"],
  stats: {
    attribute: 3,
    endurance: 12,
    might: 1,
    hate: 3,
    parry: 1,
    armour: 2,
  },
  attacks: [
    { name: "Krummsäbel", rank: 3, values: "3/16" },
    { name: "Speer", rank: 2, values: "3/14", note: "Durchstoßen" },
  ],
  abilities: [cowardice, ...commonOrcAbilities],
  source: source(9),
};

export const ORC_GUARD: Monster = {
  id: "orc-guard",
  name: "Ork-Wächter",
  type: "Ork",
  description:
    "Ein schwer gerüsteter Ork hält den Zugang besetzt. Hinter seinem kräftigen Schild wartet er auf den ersten unvorsichtigen Schritt eines Eindringlings.",
  token: token("orc-guard"),
  ambience: guardAmbience,
  ambienceAlt:
    "Ork-Wächter mit Schild am befestigten Tor einer unterirdischen Halle",
  traits: ["Kraftvoll", "Wächter"],
  stats: {
    attribute: 4,
    endurance: 16,
    might: 1,
    hate: 4,
    parry: 2,
    armour: 3,
  },
  attacks: [
    { name: "Krummsäbel", rank: 3, values: "3/16" },
    { name: "Speer", rank: 3, values: "3/14", note: "Durchstoßen" },
  ],
  abilities: [...commonOrcAbilities],
  source: source(8),
};

export const ORC_CHIEFTAIN: Monster = {
  id: "orc-chieftain",
  name: "Ork-Häuptling",
  type: "Ork",
  description:
    "Narben und erbeutete Rüstung zeichnen diesen erfahrenen Anführer aus. Ein drohender Blick genügt, um seine streitenden Gefolgsleute wieder auf den gemeinsamen Feind zu lenken.",
  token: token("orc-chieftain"),
  ambience: chiefAmbience,
  ambienceAlt: "Ork-Häuptling an einem verfallenen Wachposten über einem Lager",
  traits: ["Abgehärtet", "Grausam"],
  stats: {
    attribute: 5,
    endurance: 20,
    might: 1,
    hate: 5,
    parry: 3,
    armour: 3,
  },
  attacks: [
    { name: "Krummsäbel", rank: 3, values: "3/16" },
    { name: "Speer", rank: 3, values: "3/14", note: "Durchstoßen" },
  ],
  abilities: [
    {
      name: "Großer Sprung",
      description:
        "Für 1 Punkt Hass kann der Ork einen beliebigen Helden angreifen, unabhängig von dessen Kampfhaltung. Das schließt die Haltung Hinten ein.",
    },
    snakeSpeed,
    victoryCry,
    ...commonOrcAbilities,
  ],
  source: source(7),
};

export const GREAT_ORC_BODYGUARD: Monster = {
  id: "great-orc-bodyguard",
  name: "Großer Ork-Leibwächter",
  type: "Ork",
  description:
    "Ein hochgewachsener Krieger bewacht schweigend den Weg zu seinem Herrn. Seine schwere Rüstung ist von alten Kämpfen gezeichnet; bei jedem seiner langen Schritte klirren die Eisenringe seines Kettenhemds.",
  token: token("great-orc-bodyguard"),
  ambience: bodyguardAmbience,
  ambienceAlt:
    "Großer Ork-Leibwächter mit Axt vor dem Tor einer steinernen Halle",
  traits: ["Vorsichtig", "Wild"],
  stats: {
    attribute: 6,
    endurance: 24,
    might: 2,
    hate: 6,
    parry: 2,
    armour: 3,
  },
  attacks: [
    { name: "Ork-Axt", rank: 3, values: "5/18", note: "Schild zertrümmern" },
    { name: "Breitkopfspeer", rank: 3, values: "5/16", note: "Durchstoßen" },
  ],
  abilities: [
    {
      name: "Abscheuliche Zähigkeit",
      description:
        "Würde erlittener Schaden seine Ausdauer auf null senken, erhält das Geschöpf stattdessen einen Durchbohrenden Treffer. Überlebt es diesen, wird seine Ausdauer vollständig wiederhergestellt.",
    },
    ...commonOrcAbilities,
  ],
  source: source(3),
};

export const GREAT_ORC_CHIEFTAIN: Monster = {
  id: "great-orc-chieftain",
  name: "Großer Ork-Häuptling",
  type: "Ork",
  description:
    "Ein hochgewachsener Ork mustert seine Umgebung mit kalter Berechnung. Seine zerschlagene Eisenrüstung und die schwere Klinge lassen keinen Zweifel daran, wie er seinen Anspruch auf die Führung durchgesetzt hat.",
  token: token("great-orc-chieftain"),
  ambience: greatChiefAmbience,
  ambienceAlt: "Großer Ork-Häuptling in einer düsteren steinernen Kriegshalle",
  traits: ["Gerissen", "Zäh"],
  stats: {
    attribute: 7,
    endurance: 48,
    might: 2,
    hate: 7,
    parry: 3,
    armour: 4,
  },
  attacks: [
    {
      name: "Schwerer Krummsäbel",
      rank: 3,
      values: "5/18",
      note: "Schild zertrümmern",
    },
    { name: "Breitkopfspeer", rank: 3, values: "5/16", note: "Durchstoßen" },
  ],
  abilities: [
    {
      name: "Entsetzliche Stärke",
      description:
        "Nach einem im Nahkampf erzielten Durchbohrenden Treffer kann der Ork 1 Punkt Hass ausgeben. Der Schutzwurf des Ziels wird dadurch benachteiligt.",
    },
    snakeSpeed,
    victoryCry,
    ...commonOrcAbilities,
  ],
  source: source(1),
};

export const MONSTERS: readonly Monster[] = [
  GOBLIN_ARCHER,
  ORC_SOLDIER,
  ORC_GUARD,
  ORC_CHIEFTAIN,
  GREAT_ORC_BODYGUARD,
  GREAT_ORC_CHIEFTAIN,
  ...TROLLS,
];
export function findMonster(id: unknown): Monster | undefined {
  return typeof id === "string"
    ? MONSTERS.find((entry) => entry.id === id)
    : undefined;
}
