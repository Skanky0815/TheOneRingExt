import BardingsImage from "./img/illustrations/bardings.webp";
import RangeOfTheNorthImage from "./img/illustrations/rangers-of-the-north.webp";
import { CombatCapabilities } from "./CombatCapabilities.ts";
import type { HeartSkills, StrengthSkills, WitsSkills } from "./Skills.ts";
import {
  type DistinctiveFeature,
  Ehrenhaft,
  Ehrlich,
  Ernst,
  Feinsinnig,
  Flink,
  Groß,
  Kühn,
  Verschwiegen,
} from "./DistinctiveFeatures.ts";

export type StandardOfLiving =
  | "Arm"
  | "Bescheiden"
  | "Gewöhnlich"
  | "Wohlhabend"
  | "Reich"
  | "Sehr Reich";

export type CulturalBlessing = {
  name: string;
  description: string;
  bonus: string;
};

export type Attribute = {
  strength: number;
  heart: number;
  wits: number;
};

export type DerivedStats = {
  endurance: number;
  hope: number;
  parry: number;
};

export type Skill = {
  name: StrengthSkills | HeartSkills | WitsSkills;
  value: number;
  favorite: boolean;
};

export type CombatProficiencies = {
  name: string;
  allowedTypes: CombatCapabilities[] | undefined;
  value: number;
};

export type DistinctiveFeatures = {
  limit: number;
  features: DistinctiveFeature[];
};

export type Culture = {
  name: string;
  description: string;
  image: string;
  culturalBlessing: CulturalBlessing[];
  /** Bereits beschriebene Gabe: Bonus auf ein frei gewähltes Attribut. */
  attributeBonus?: number;
  standardOfLiving: StandardOfLiving;
  attributeTables: Attribute[];
  derivedStats: DerivedStats;
  skills: {
    strength: Skill[];
    heart: Skill[];
    wits: Skill[];
  };
  combatProficiencies: CombatProficiencies[];
  distinctiveFeatures: DistinctiveFeatures;
};

const Bardings: Culture = {
  name: "Bardinger",
  description:
    "Die Bardinger sind Nordmenschen edler Herkunft, die weit im Osten aus dem Wilderland stammen. Nachdem der Drache Smaug erschlagen worden war, bauten sie ihre Stadt Thal aus der Asche wieder auf und erzielten neuerlichen Reichtum durch den Handel mit den benachbarten Königreichen der Elben und Zwerge. Jedes Jahr erreichen Kaufleute der Bardinger neue weit entfernte Länder, da sie über ihre Grenzen hinausblicken, um ihre Handelswege und ihren Einfluss zu erweitern. Gelegentlich folgen Krieger in ihrem Fahrwasser in der Hoffnung, ihr Geschick im Angesicht würdiger Widersacher zu beweisen, beflügelt durch ihren König, der den Drachen tötete.",
  image: BardingsImage,
  culturalBlessing: [],
  standardOfLiving: "Wohlhabend",
  attributeTables: [
    {
      strength: 5,
      heart: 7,
      wits: 2,
    },
    {
      strength: 4,
      heart: 7,
      wits: 3,
    },
    {
      strength: 5,
      heart: 6,
      wits: 3,
    },
    {
      strength: 4,
      heart: 6,
      wits: 4,
    },
    {
      strength: 5,
      heart: 5,
      wits: 4,
    },
    {
      strength: 6,
      heart: 6,
      wits: 2,
    },
  ],
  derivedStats: {
    endurance: 20,
    hope: 8,
    parry: 12,
  },
  skills: {
    strength: [],
    heart: [],
    wits: [],
  },
  combatProficiencies: [],
  distinctiveFeatures: {
    limit: 0,
    features: [],
  },
};

const RangersOfTheNorth: Culture = {
  name: "Waldläufer des Nordens",
  attributeBonus: 1,
  description:
    "Die Waldläufer des Nordens sind ein geheimnisvolles Volk, dessen Zahl im Verlauf von tausend Jahren stark abgenommen hat. Vermummt wandern sie inmitten der Ruinen ihres früheren Königreichs von Arnor und sie streifen unermüdlich über dessen viele Wege und Straßen.\n" +
    "Wahrend sich die Jahre dahinzogen, blieb die Aufgabe der Waldläufer immer die gleiche: die Bewohner von Eriador vor Sorge und Furcht bewahren. Sie arbeiten im Geheimen, bleiben unter sich und nennen selten ihre Namen gegenüber jenen, die sie retten oder deren Gehöfte sie des Nachts bewachen, wenn böse Dinge aus dunklen Orten hervorkriechen.",
  image: RangeOfTheNorthImage,
  culturalBlessing: [
    {
      name: "Könige der Menschen",
      description:
        "Manche sagen, die Herrschaft des Volkes von Arnor gehöre der Vergangenheit an. Die Waldläufer des Nordens haben jedoch die Stärke jener Menschen geerbt, die der brennenden Hand Saurons den Ring entrissen.",
      bonus: "Füge ein Attribute deiner Wahl 1 Punkt hinzu.",
    },
    {
      name: "Treuepflicht der Dúnedain",
      description: "TBD",
      bonus:
        "Während einer Gefährtenphase (nicht Julfest) erhälst du höchstens so viele Punkte Hoffnung zurück, die der Hälfte (aufgerundet) deines MUT-Werts entsprechen.",
    },
  ],
  standardOfLiving: "Gewöhnlich",
  attributeTables: [
    {
      strength: 7,
      heart: 5,
      wits: 4,
    },
    {
      strength: 7,
      heart: 4,
      wits: 3,
    },
    {
      strength: 6,
      heart: 5,
      wits: 3,
    },
    {
      strength: 6,
      heart: 4,
      wits: 4,
    },
    {
      strength: 5,
      heart: 5,
      wits: 4,
    },
    {
      strength: 6,
      heart: 6,
      wits: 2,
    },
  ],
  derivedStats: {
    endurance: 20,
    hope: 6,
    parry: 14,
  },
  skills: {
    strength: [
      { name: "Athletik", value: 2, favorite: false },
      { name: "Beeindrucken", value: 1, favorite: false },
      { name: "Handwerk", value: 0, favorite: false },
      { name: "Jagen", value: 2, favorite: true },
      { name: "Musizieren", value: 0, favorite: false },
      { name: "Wahrnehmung", value: 2, favorite: false },
    ],
    heart: [
      { name: "Auftreten", value: 0, favorite: false },
      { name: "Ermutigen", value: 0, favorite: false },
      { name: "Heilen", value: 2, favorite: false },
      { name: "Kriegskunst", value: 2, favorite: false },
      { name: "Reisen", value: 2, favorite: false },
      { name: "Verständnis", value: 0, favorite: false },
    ],
    wits: [
      { name: "Erkunden", value: 2, favorite: false },
      { name: "Heimlichkeit", value: 2, favorite: false },
      { name: "Rätseln", value: 0, favorite: false },
      { name: "Überreden", value: 0, favorite: false },
      { name: "Untersuchen", value: 1, favorite: false },
      { name: "Wissen", value: 2, favorite: true },
    ],
  },
  combatProficiencies: [
    {
      name: "Speer ODER Schwerter",
      allowedTypes: [CombatCapabilities.SPEARS, CombatCapabilities.SWORDS],
      value: 2,
    },
    {
      name: "Eine Kampffähigkeit nach Wahl",
      allowedTypes: undefined,
      value: 1,
    },
  ],
  distinctiveFeatures: {
    limit: 2,
    features: [
      Ehrenhaft,
      Ehrlich,
      Ernst,
      Feinsinnig,
      Flink,
      Groß,
      Kühn,
      Verschwiegen,
    ],
  },
};

export const Cultures: Culture[] = [Bardings, RangersOfTheNorth];
