import DurinsImage from "./img/illustrations/durins-folk.webp";
import LindonImage from "./img/illustrations/elves-lindon.webp";
import { DWARF_NAMES, ELF_NAMES } from "./CoreCultureNames";
import { RANGER_NAMES } from "./RangerNames";
import BreeImage from "./img/illustrations/bree-folk.webp";
import { BREE_NAMES } from "./BreeNames";
import HobbitsImage from "./img/illustrations/hobbits-shire.webp";
import { HOBBIT_NAMES } from "./HobbitNames";
import BardingsImage from "./img/illustrations/bardings.webp";
import RangeOfTheNorthImage from "./img/illustrations/rangers-of-the-north.webp";
import { CombatCapabilities } from "./CombatCapabilities.ts";
import type { HeartSkills, StrengthSkills, WitsSkills } from "./Skills.ts";
import {
  type DistinctiveFeature,
  Gebieterisch,
  Vorsichtig,
  Schön,
  Geduldig,
  Gerissen,
  Fröhlich,
  Höflich,
  Rustikal,
  ScharfeAugen,
  Treu,
  Wissbegierig,
  Eifrig,
  Großzügig,
  Stolz,
  Stur,
  Wild,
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
  /** Genau eine dieser Fertigkeiten wird kulturell bevorzugt. */
  favoriteSkillOptions?: Skill["name"][];
  equipmentRestrictions?: {
    weapons?: readonly string[];
    forbiddenWeapons?: readonly string[];
    forbiddenShields: readonly string[];
    description: string;
  };
  /** Unnachgiebig: Rüstung und Helm einzeln halbieren, jeweils aufrunden. */
  halveArmorLoad?: boolean;
  names?: {
    male: readonly string[];
    female: readonly string[];
    family?: readonly string[];
  };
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
  culturalBlessing: [
    {
      name: "Standhaft",
      description:
        "Die Bardinger haben ihre Standhaftigkeit im langen Schatten eines Drachen bewahrt.",
      bonus: "Alle deine Würfe auf Tapferkeit sind bevorzugt.",
    },
  ],
  favoriteSkillOptions: ["Athletik", "Ermutigen"],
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
    strength: [
      { name: "Athletik", value: 1, favorite: false },
      { name: "Beeindrucken", value: 1, favorite: false },
      { name: "Handwerk", value: 1, favorite: false },
      { name: "Jagen", value: 2, favorite: false },
      { name: "Musizieren", value: 1, favorite: false },
      { name: "Wahrnehmung", value: 0, favorite: false },
    ],
    heart: [
      { name: "Auftreten", value: 2, favorite: false },
      { name: "Ermutigen", value: 2, favorite: false },
      { name: "Heilen", value: 0, favorite: false },
      { name: "Kriegskunst", value: 2, favorite: false },
      { name: "Reisen", value: 1, favorite: false },
      { name: "Verständnis", value: 2, favorite: false },
    ],
    wits: [
      { name: "Erkunden", value: 1, favorite: false },
      { name: "Heimlichkeit", value: 0, favorite: false },
      { name: "Rätseln", value: 0, favorite: false },
      { name: "Überreden", value: 3, favorite: false },
      { name: "Untersuchen", value: 1, favorite: false },
      { name: "Wissen", value: 1, favorite: false },
    ],
  },
  combatProficiencies: [
    {
      name: "Bögen ODER Schwerter",
      allowedTypes: [CombatCapabilities.BOWS, CombatCapabilities.SWORDS],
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
    features: [Eifrig, Groß, Großzügig, Kühn, Stolz, Stur, Wild],
  },
};

const RangersOfTheNorth: Culture = {
  name: "Waldläufer des Nordens",
  attributeBonus: 1,
  favoriteSkillOptions: ["Jagen", "Wissen"],
  names: RANGER_NAMES,
  description:
    "Die Waldläufer des Nordens sind ein geheimnisvolles Volk, dessen Zahl im Verlauf von tausend Jahren stark abgenommen hat. Vermummt wandern sie inmitten der Ruinen ihres früheren Königreichs von Arnor und sie streifen unermüdlich über dessen viele Wege und Straßen.\n" +
    "Wahrend sich die Jahre dahinzogen, blieb die Aufgabe der Waldläufer immer die gleiche: die Bewohner von Eriador vor Sorge und Furcht bewahren. Sie arbeiten im Geheimen, bleiben unter sich und nennen selten ihre Namen gegenüber jenen, die sie retten oder deren Gehöfte sie des Nachts bewachen, wenn böse Dinge aus dunklen Orten hervorkriechen.",
  image: RangeOfTheNorthImage,
  culturalBlessing: [
    {
      name: "Könige der Menschen",
      description:
        "Manche sagen, die Herrschaft des Volkes von Arnor gehöre der Vergangenheit an. Die Waldläufer des Nordens haben jedoch die Stärke jener Menschen geerbt, die der brennenden Hand Saurons den Ring entrissen.",
      bonus: "Füge einem Attribut deiner Wahl 1 Punkt hinzu.",
    },
    {
      name: "Treuepflicht der Dúnedain",
      description:
        "Ihre Pflicht im Kampf gegen Sauron lässt den Waldläufern auch in ruhigen Zeiten wenig Erholung.",
      bonus:
        "Während einer Gefährtenphase (nicht Julfest) erhältst du höchstens so viele Punkte Hoffnung zurück, die der Hälfte (aufgerundet) deines MUT-Werts entsprechen.",
    },
  ],
  standardOfLiving: "Bescheiden",
  attributeTables: [
    {
      strength: 7,
      heart: 5,
      wits: 2,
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
      { name: "Jagen", value: 2, favorite: false },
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
      { name: "Wissen", value: 2, favorite: false },
    ],
  },
  combatProficiencies: [
    {
      name: "Speere ODER Schwerter",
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

// Datenabgleich: bereitgestellte Fotos des deutschen Grundregelwerks, S. 36–37.
const HobbitsOfTheShire: Culture = {
  name: "Hobbits aus dem Auenland",
  description:
    "Die Hobbits des Auenlands schätzen ein friedliches Zuhause, gute Gesellschaft und vertraute Gewohnheiten. Wer dennoch auf Abenteuer auszieht, überrascht seine Gefährten oft mit Ausdauer, Klugheit und unerwartetem Mut.",
  image: HobbitsImage,
  standardOfLiving: "Gewöhnlich",
  culturalBlessing: [
    {
      name: "Hobbitverstand",
      description:
        "Hobbits bewahren ihren nüchternen Blick und lassen sich selten von Macht oder Besitz blenden.",
      bonus:
        "Weisheitswürfe sind bevorzugt. +1W bei Schattenproben, um den Auswirkungen der Gier zu widerstehen.",
    },
    {
      name: "Halblinge",
      description: "Ihre geringe Größe begrenzt die Waffenauswahl der Hobbits.",
      bonus:
        "Verfügbare Waffen: Axt, Bogen, Dolch, Keule, Knüppel, Kurzschwert, Kurzspeer und Speer. Kein großes Schild.",
    },
  ],
  favoriteSkillOptions: ["Auftreten", "Heimlichkeit"],
  equipmentRestrictions: {
    weapons: [
      "Axt",
      "Bogen",
      "Dolch",
      "Keule",
      "Knüppel",
      "Kurzschwert",
      "Kurzspeer",
      "Speer",
    ],
    forbiddenShields: ["Großes Schild"],
    description:
      "Halblinge: Nur Axt, Bogen, Dolch, Keule, Knüppel, Kurzschwert, Kurzspeer und Speer. Große Schilde können nicht eingesetzt werden.",
  },
  names: HOBBIT_NAMES,
  attributeTables: [
    { strength: 3, heart: 6, wits: 5 },
    { strength: 3, heart: 7, wits: 4 },
    { strength: 2, heart: 7, wits: 5 },
    { strength: 4, heart: 6, wits: 4 },
    { strength: 4, heart: 5, wits: 5 },
    { strength: 2, heart: 6, wits: 6 },
  ],
  derivedStats: { endurance: 18, hope: 10, parry: 12 },
  skills: {
    strength: [
      { name: "Athletik", value: 0, favorite: false },
      { name: "Beeindrucken", value: 0, favorite: false },
      { name: "Handwerk", value: 1, favorite: false },
      { name: "Jagen", value: 0, favorite: false },
      { name: "Musizieren", value: 2, favorite: false },
      { name: "Wahrnehmung", value: 2, favorite: false },
    ],
    heart: [
      { name: "Auftreten", value: 2, favorite: false },
      { name: "Ermutigen", value: 0, favorite: false },
      { name: "Heilen", value: 1, favorite: false },
      { name: "Kriegskunst", value: 0, favorite: false },
      { name: "Reisen", value: 0, favorite: false },
      { name: "Verständnis", value: 2, favorite: false },
    ],
    wits: [
      { name: "Erkunden", value: 0, favorite: false },
      { name: "Heimlichkeit", value: 3, favorite: false },
      { name: "Rätseln", value: 3, favorite: false },
      { name: "Überreden", value: 2, favorite: false },
      { name: "Untersuchen", value: 0, favorite: false },
      { name: "Wissen", value: 0, favorite: false },
    ],
  },
  combatProficiencies: [
    {
      name: "Bögen ODER Schwerter",
      allowedTypes: [CombatCapabilities.BOWS, CombatCapabilities.SWORDS],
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
      Eifrig,
      Fröhlich,
      Höflich,
      Rustikal,
      ScharfeAugen,
      Treu,
      Wissbegierig,
    ],
  },
};

const BreeFolk: Culture = {
  name: "Menschen aus Bree",
  description:
    "An den alten Straßen des Breelands begegnen sich Reisende und Einheimische. Die Menschen aus Bree sind bodenständig, unabhängig und gastfreundlich. Manche verlassen ihre vertrauten Dörfer, um die Welt hinter den Geschichten aus dem Gasthaus selbst kennenzulernen.",
  image: BreeImage,
  standardOfLiving: "Gewöhnlich",
  culturalBlessing: [
    {
      name: "Breeblut",
      description:
        "Das Leben am Kreuzweg verbindet die Menschen aus Bree mit den anderen freien Völkern.",
      bonus:
        "Jeder Mensch aus Bree in der Gemeinschaft erhöht deren Gemeinschaftswert um 1.",
    },
  ],
  favoriteSkillOptions: ["Rätseln", "Verständnis"],
  names: BREE_NAMES,
  attributeTables: [
    { strength: 2, heart: 5, wits: 7 },
    { strength: 3, heart: 4, wits: 7 },
    { strength: 3, heart: 5, wits: 6 },
    { strength: 4, heart: 4, wits: 6 },
    { strength: 4, heart: 5, wits: 5 },
    { strength: 2, heart: 6, wits: 6 },
  ],
  derivedStats: { endurance: 20, hope: 10, parry: 10 },
  skills: {
    strength: [
      { name: "Athletik", value: 1, favorite: false },
      { name: "Beeindrucken", value: 0, favorite: false },
      { name: "Handwerk", value: 2, favorite: false },
      { name: "Jagen", value: 1, favorite: false },
      { name: "Musizieren", value: 1, favorite: false },
      { name: "Wahrnehmung", value: 1, favorite: false },
    ],
    heart: [
      { name: "Auftreten", value: 3, favorite: false },
      { name: "Ermutigen", value: 2, favorite: false },
      { name: "Heilen", value: 0, favorite: false },
      { name: "Kriegskunst", value: 0, favorite: false },
      { name: "Reisen", value: 1, favorite: false },
      { name: "Verständnis", value: 2, favorite: false },
    ],
    wits: [
      { name: "Erkunden", value: 1, favorite: false },
      { name: "Heimlichkeit", value: 1, favorite: false },
      { name: "Rätseln", value: 2, favorite: false },
      { name: "Überreden", value: 2, favorite: false },
      { name: "Untersuchen", value: 1, favorite: false },
      { name: "Wissen", value: 0, favorite: false },
    ],
  },
  combatProficiencies: [
    {
      name: "Äxte ODER Speere",
      allowedTypes: [CombatCapabilities.AXES, CombatCapabilities.SPEARS],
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
      Ehrlich,
      Geduldig,
      Gerissen,
      Großzügig,
      Höflich,
      Rustikal,
      Treu,
      Wissbegierig,
    ],
  },
};

const DurinsFolk: Culture = {
  name: "Zwerge aus Durins Volk",
  description:
    "Durins Volk bewahrt seine Handwerkskunst und seine Erinnerungen in den Hallen unter den Bergen. Reisende Zwerge sind ausdauernde Gefährten, die ihrem Werk und ihren Versprechen großes Gewicht geben.",
  image: DurinsImage,
  standardOfLiving: "Wohlhabend",
  culturalBlessing: [
    {
      name: "Unnachgiebig",
      description: "Zwergen machen schwere Rüstungen weniger aus.",
      bonus:
        "Halbiere die Belastung jeder getragenen Rüstung und jedes getragenen Helms einzeln und runde jeweils auf. Schilde zählen unverändert.",
    },
    {
      name: "Naugrim",
      description: "Die Statur der Zwerge begrenzt ihre Ausrüstung.",
      bonus:
        "Langbogen, Langspeer und großer Schild können nicht benutzt werden. Der Langbogen heißt im Ausrüstungskatalog Großbogen.",
    },
  ],
  favoriteSkillOptions: ["Handwerk", "Reisen"],
  names: DWARF_NAMES,
  halveArmorLoad: true,
  equipmentRestrictions: {
    forbiddenWeapons: ["Großbogen", "Langspeer"],
    forbiddenShields: ["Großes Schild"],
    description:
      "Naugrim: Kein Langbogen (Großbogen im Katalog), Langspeer oder großes Schild. Unnachgiebig: Getragene Rüstung und Helm zählen jeweils mit halber Belastung, aufgerundet.",
  },
  attributeTables: [
    { strength: 7, heart: 2, wits: 5 },
    { strength: 7, heart: 3, wits: 4 },
    { strength: 6, heart: 3, wits: 5 },
    { strength: 6, heart: 4, wits: 4 },
    { strength: 5, heart: 4, wits: 5 },
    { strength: 6, heart: 2, wits: 6 },
  ],
  derivedStats: { endurance: 22, hope: 8, parry: 10 },
  skills: {
    strength: [
      { name: "Athletik", value: 1, favorite: false },
      { name: "Beeindrucken", value: 2, favorite: false },
      { name: "Handwerk", value: 2, favorite: false },
      { name: "Jagen", value: 0, favorite: false },
      { name: "Musizieren", value: 1, favorite: false },
      { name: "Wahrnehmung", value: 0, favorite: false },
    ],
    heart: [
      { name: "Auftreten", value: 1, favorite: false },
      { name: "Ermutigen", value: 0, favorite: false },
      { name: "Heilen", value: 0, favorite: false },
      { name: "Kriegskunst", value: 1, favorite: false },
      { name: "Reisen", value: 3, favorite: false },
      { name: "Verständnis", value: 0, favorite: false },
    ],
    wits: [
      { name: "Erkunden", value: 2, favorite: false },
      { name: "Heimlichkeit", value: 0, favorite: false },
      { name: "Rätseln", value: 2, favorite: false },
      { name: "Überreden", value: 0, favorite: false },
      { name: "Untersuchen", value: 3, favorite: false },
      { name: "Wissen", value: 1, favorite: false },
    ],
  },
  combatProficiencies: [
    {
      name: "Äxte ODER Schwerter",
      allowedTypes: [CombatCapabilities.AXES, CombatCapabilities.SWORDS],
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
      Ernst,
      Gebieterisch,
      Gerissen,
      Stolz,
      Stur,
      Verschwiegen,
      Vorsichtig,
      Wild,
    ],
  },
};

const ElvesOfLindon: Culture = {
  name: "Elben aus Lindon",
  description:
    "Die Elben aus Lindon bewahren an den westlichen Küsten die Erinnerung an vergangene Zeitalter. Zwischen den Grauen Anfurten und den Straßen nach Osten begegnen sie einer Welt, die sich wandelt, während ihre eigene Zeit in Mittelerde schwindet.",
  image: LindonImage,
  standardOfLiving: "Bescheiden",
  culturalBlessing: [
    {
      name: "Elbengeschick",
      description:
        "Elbische Fertigkeit kann über das für Sterbliche Erreichbare hinausgehen.",
      bonus:
        "Wenn du nicht verzweifelt bist, kannst du 1 Punkt Hoffnung ausgeben, um bei einem Fertigkeitswurf einen magischen Erfolg zu erzielen.",
    },
    {
      name: "Die lange Niederlage",
      description:
        "Die Erinnerung an den Schatten lässt die Elben nur schwer los.",
      bonus:
        "Bei geistiger Erholung während einer Gefährtenphase kannst du höchstens 1 Schattenpunkt entfernen.",
    },
  ],
  favoriteSkillOptions: ["Musizieren", "Wissen"],
  names: ELF_NAMES,
  attributeTables: [
    { strength: 5, heart: 2, wits: 7 },
    { strength: 4, heart: 3, wits: 7 },
    { strength: 5, heart: 3, wits: 6 },
    { strength: 4, heart: 4, wits: 6 },
    { strength: 5, heart: 4, wits: 5 },
    { strength: 6, heart: 2, wits: 6 },
  ],
  derivedStats: { endurance: 20, hope: 8, parry: 12 },
  skills: {
    strength: [
      { name: "Athletik", value: 2, favorite: false },
      { name: "Beeindrucken", value: 2, favorite: false },
      { name: "Handwerk", value: 2, favorite: false },
      { name: "Jagen", value: 0, favorite: false },
      { name: "Musizieren", value: 2, favorite: false },
      { name: "Wahrnehmung", value: 2, favorite: false },
    ],
    heart: [
      { name: "Auftreten", value: 0, favorite: false },
      { name: "Ermutigen", value: 0, favorite: false },
      { name: "Heilen", value: 1, favorite: false },
      { name: "Kriegskunst", value: 0, favorite: false },
      { name: "Reisen", value: 0, favorite: false },
      { name: "Verständnis", value: 0, favorite: false },
    ],
    wits: [
      { name: "Erkunden", value: 0, favorite: false },
      { name: "Heimlichkeit", value: 3, favorite: false },
      { name: "Rätseln", value: 0, favorite: false },
      { name: "Überreden", value: 0, favorite: false },
      { name: "Untersuchen", value: 0, favorite: false },
      { name: "Wissen", value: 3, favorite: false },
    ],
  },
  combatProficiencies: [
    {
      name: "Bögen ODER Speere",
      allowedTypes: [CombatCapabilities.BOWS, CombatCapabilities.SPEARS],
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
      Feinsinnig,
      Flink,
      Fröhlich,
      Gebieterisch,
      Geduldig,
      ScharfeAugen,
      Schön,
      Vorsichtig,
    ],
  },
};

export const Cultures: Culture[] = [
  Bardings,
  RangersOfTheNorth,
  HobbitsOfTheShire,
  BreeFolk,
  DurinsFolk,
  ElvesOfLindon,
];
