import type { Monster } from "./catalog";
import greatCaveAmbience from "../assets/img/monsters/great-cave-troll-ambience.webp";
import prowlerAmbience from "../assets/img/monsters/cave-troll-prowler-ambience.webp";
import robberAmbience from "../assets/img/monsters/stone-troll-robber-ambience.webp";
import chiefAmbience from "../assets/img/monsters/stone-troll-chief-ambience.webp";

const token = (id: string) =>
  `${import.meta.env.BASE_URL}monsters/${id}-token.png`;
const source = (photo: number, stone = false) =>
  `Nutzerfotos (Trolle) vom 29.11.2026: Foto ${photo} (Gegnerprofil), Foto 1 (gemeinsame Troll-Fähigkeiten)${stone ? ", Foto 2 (Steintrolle und Sonnenlicht)" : ""}. Buchausgabe und Seitenzahlen noch zu ergänzen. Waffenwerte und 2W-Schreibweise wie in der Vorlage; Beschreibungen und Fähigkeiten zusammengefasst. Keine automatische Kampf- oder Ressourcenabwicklung.`;

const commonTrollAbilities: Monster["abilities"] = [
  {
    name: "Abscheuliche Zähigkeit",
    description:
      "Würde Schaden die Ausdauer des Trolls auf null senken, erleidet er stattdessen einen Durchbohrenden Treffer. Überlebt er diesen, erhält er seine volle Ausdauer zurück.",
  },
  {
    name: "Begriffsstutzig",
    description:
      "Ein Held in der Kampfhaltung Offensiv kann als Hauptaktion eine besondere Kampfaufgabe mit einer Rätseln-Probe ausführen. Bei Erfolg verliert der Troll 1 Punkt Hass und 1 weiteren Punkt für jedes gewürfelte Erfolgssymbol.",
  },
];
const thickHide = {
  name: "Dicke Haut",
  description: "Für 1 Punkt Hass erhält der Troll 2W für seinen Schutzwurf.",
};
const commonStoneTrollAbilities: Monster["abilities"] = [
  {
    name: "Abscheu (Zwerge)",
    description:
      "Im Kampf gegen Zwerge sind alle Würfe dieses Trolls bevorzugt.",
  },
  {
    name: "Entsetzliche Stärke",
    description:
      "Erzielt der Troll im Nahkampf einen Durchbohrenden Treffer, kann er 1 Punkt Hass ausgeben. Der Schutzwurf seines Ziels wird dadurch benachteiligt.",
  },
  {
    name: "Versteinert im Sonnenlicht",
    description:
      "Wird der Steintroll vom Sonnenlicht berührt, verwandelt er sich in Stein.",
  },
];

export const GREAT_CAVE_TROLL: Monster = {
  id: "great-cave-troll",
  name: "Großer Höhlentroll",
  type: "Troll",
  description:
    "Ein riesiger Höhlentroll drängt durch die zerbrochenen Bögen einer unterirdischen Halle. Selbst seine Bewacher halten Abstand, wenn sein Brüllen zwischen den Pfeilern widerhallt.",
  token: token("great-cave-troll"),
  ambience: greatCaveAmbience,
  ambienceAlt:
    "Großer Höhlentroll unter einem zerbrochenen Torbogen einer unterirdischen Halle",
  traits: ["Bestialisch", "Niederträchtig"],
  stats: {
    attribute: 10,
    endurance: 80,
    might: 2,
    hate: 10,
    parry: null,
    armour: 3,
  },
  attacks: [
    { name: "Zerquetschen", rank: 3, values: "6/12", note: "Ergreifen" },
    { name: "Biss", rank: 2, values: "6/14", note: "Durchstoßen" },
  ],
  abilities: [
    {
      name: "Furcht einflößen",
      // Die Entmutigung auch bei bestandener Schattenprobe steht ausdrücklich in Foto 2.
      description:
        "Für 1 Punkt Hass erhalten alle Helden in Sichtweite 2 Schattenpunkte durch Schrecken. Helden, die die Schattenprobe bestehen, sind entmutigt und können für den Rest des Kampfes keine Hoffnung mehr ausgeben.",
    },
    thickHide,
    ...commonTrollAbilities,
  ],
  source: source(2),
};

export const CAVE_TROLL_PROWLER: Monster = {
  id: "cave-troll-prowler",
  name: "Höhlentroll-Schleicher",
  type: "Troll",
  description:
    "Geduckt schiebt sich dieser Troll durch enge Felsgänge. Er hält immer wieder inne, hebt die breite Nase und folgt einer Witterung, die tief in die Dunkelheit führt.",
  token: token("cave-troll-prowler"),
  ambience: prowlerAmbience,
  ambienceAlt:
    "Höhlentroll-Schleicher mit einer Keule in einem engen dunklen Höhlengang",
  traits: ["Verstohlen", "Vorsichtig"],
  stats: {
    attribute: 6,
    endurance: 50,
    might: 2,
    hate: 6,
    parry: null,
    armour: 3,
  },
  attacks: [
    { name: "Keule", rank: 3, values: "6/16", note: "Schild zertrümmern" },
    { name: "Biss", rank: 2, values: "6/14", note: "Durchstoßen" },
  ],
  abilities: [
    {
      name: "Bewohner der Dunkelheit",
      description:
        "In der Dunkelheit sind alle Angriffswürfe dieses Trolls bevorzugt.",
    },
    {
      name: "Angst vor Feuer",
      description:
        "Zu Beginn jeder Runde verliert der Troll 1 Punkt Hass, wenn er sich im Nahkampf mit einem Gegner befindet, der eine Fackel oder einen anderen brennenden Gegenstand hält.",
    },
    thickHide,
    ...commonTrollAbilities,
  ],
  source: source(2),
};

export const STONE_TROLL_ROBBER: Monster = {
  id: "stone-troll-robber",
  name: "Steintroll-Räuber",
  type: "Troll",
  description:
    "In einer viel zu engen Tunika lauert dieser hungrige Räuber an einem verlassenen Weg. Zwischen Beutesäcken und verrußtem Kochgeschirr wartet er darauf, dass die nächste Reisegruppe vorbeikommt.",
  token: token("stone-troll-robber"),
  ambience: robberAmbience,
  ambienceAlt:
    "Steintroll-Räuber mit einer Keule an einer verfallenen Brücke bei Nacht",
  traits: ["Hungrig", "Reizbar"],
  stats: {
    attribute: 8,
    endurance: 60,
    might: 2,
    hate: 8,
    parry: null,
    armour: 3,
  },
  attacks: [
    { name: "Keule", rank: 3, values: "6/16", note: "Schild zertrümmern" },
    { name: "Zerquetschen", rank: 2, values: "6/12", note: "Ergreifen" },
  ],
  abilities: [...commonStoneTrollAbilities, ...commonTrollAbilities],
  source: source(2, true),
};

export const STONE_TROLL_CHIEF: Monster = {
  id: "stone-troll-chief",
  name: "Steintroll-Anführer",
  type: "Troll",
  description:
    "Dieser große, misstrauische Troll beansprucht den besten Platz am Lagerfeuer. Aus dem Schutz seines Verstecks beobachtet er die Wege, auf denen seine kleine Räuberbande Beute machen kann.",
  token: token("stone-troll-chief"),
  ambience: chiefAmbience,
  ambienceAlt:
    "Steintroll-Anführer am Lagerfeuer vor einem versteckten Höhleneingang bei Nacht",
  traits: ["Grausam", "Misstrauisch"],
  stats: {
    attribute: 9,
    endurance: 70,
    might: 2,
    hate: 9,
    parry: null,
    armour: 3,
  },
  attacks: [
    { name: "Keule", rank: 3, values: "6/16", note: "Schild zertrümmern" },
    { name: "Zerquetschen", rank: 2, values: "6/12", note: "Ergreifen" },
  ],
  abilities: [
    ...commonStoneTrollAbilities,
    {
      name: "Siegesgebrüll",
      description:
        "Für 1 Punkt Hass gibt der Anführer jedem anderen am Kampf beteiligten Troll 1 Punkt Hass zurück.",
    },
    ...commonTrollAbilities,
  ],
  source: source(3, true),
};

export const TROLLS: readonly Monster[] = [
  GREAT_CAVE_TROLL,
  CAVE_TROLL_PROWLER,
  STONE_TROLL_ROBBER,
  STONE_TROLL_CHIEF,
];
