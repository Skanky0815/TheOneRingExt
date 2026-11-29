import { CombatCapabilities } from "./CombatCapabilities.ts";
import { BOW_NOTE, DAGGER_NOTE } from "./weaponNotes";
import Buckler from "../assets/img/illustrations/Buckler.webp";
import Shield from "../assets/img/illustrations/Shield.webp";
import GreatShield from "../assets/img/illustrations/GreatShield.webp";
import CoatOfMail from "../assets/img/illustrations/CoatOfMail.webp";
import MailShirt from "../assets/img/illustrations/MailShirt.webp";
import LeatherCorslet from "../assets/img/illustrations/LeatherCorslet.webp";
import LeatherShirt from "../assets/img/illustrations/LeatherShirt.webp";
import Bow from "../assets/img/illustrations/Bow.webp";
import GreatBow from "../assets/img/illustrations/GreatBow.webp";
import Axe from "../assets/img/illustrations/Axe.webp";
import GreatAxe from "../assets/img/illustrations/GreatAxe.webp";
import LongHaftedAxe from "../assets/img/illustrations/LongHaftedAxe.webp";
import Mattock from "../assets/img/illustrations/Mattock.webp";
import Dagger from "../assets/img/illustrations/Dagger.webp";
import Cudgel from "../assets/img/illustrations/Cudgel.webp";
import Club from "../assets/img/illustrations/Club.webp";
import ShortSword from "../assets/img/illustrations/ShortSword.webp";
import Sword from "../assets/img/illustrations/Sword.webp";
import LongSword from "../assets/img/illustrations/LongSword.webp";
import ShortSpear from "../assets/img/illustrations/ShortSpear.webp";
import Spear from "../assets/img/illustrations/Spear.webp";
import GreatSpear from "../assets/img/illustrations/GreatSpear.webp";
import Helm from "../assets/img/illustrations/Helm.webp";

export type EquipmentType = "Weapon" | "Armor" | "Helm" | "Shield";

export type Equipment = {
  name: string;
  type: EquipmentType;
  load: number;
  image: string;
};

export type Weapon = {
  damage: number;
  injury: number[] | null; // verletzung
  combatCapability: CombatCapabilities;
  description: string | null;
  sharp: boolean;
} & Equipment & { type: "Weapon" };

export type Armor = {
  protection: string;
} & Equipment & { type: "Armor" };

export type Helm = {
  protection: string;
} & Equipment & { type: "Helm" };

export type Shield = {
  parry: number;
} & Equipment & { type: "Shield" };

export const ALL_WEAPONS: Weapon[] = [
  {
    name: "Waffenlos",
    damage: 1,
    injury: null,
    load: 0,
    combatCapability: CombatCapabilities.GRAPPLE,
    description:
      "Einschließlich Steine werfen. Kann keinen Durchbohrenden Treffer erzielen.",
    image: "",
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Dolch",
    damage: 2,
    injury: [14],
    load: 0,
    combatCapability: CombatCapabilities.GRAPPLE,
    description: DAGGER_NOTE,
    image: Dagger,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Knüppel",
    damage: 3,
    injury: [12],
    load: 0,
    combatCapability: CombatCapabilities.GRAPPLE,
    description: null,
    image: Cudgel,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Keule",
    damage: 4,
    injury: [14],
    load: 1,
    combatCapability: CombatCapabilities.GRAPPLE,
    description: null,
    image: Club,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Kurzschwert",
    damage: 3,
    injury: [16],
    load: 1,
    combatCapability: CombatCapabilities.SWORDS,
    description: null,
    image: ShortSword,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Schwert",
    damage: 4,
    injury: [16],
    load: 2,
    combatCapability: CombatCapabilities.SWORDS,
    description: null,
    image: Sword,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Langschwert",
    damage: 5,
    injury: [16, 18],
    load: 2,
    combatCapability: CombatCapabilities.SWORDS,
    description: "Kann 1- order 2-händig geführt werden",
    image: LongSword,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Kurzspeer",
    damage: 3,
    injury: [14],
    load: 2,
    combatCapability: CombatCapabilities.SPEARS,
    description: "Kann geworden werden",
    image: ShortSpear,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Speer",
    damage: 4,
    injury: [14, 16],
    load: 3,
    combatCapability: CombatCapabilities.SPEARS,
    description: "Kann 1- order 2-händig geführt werden. Kann geworden werden",
    image: Spear,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Langspeer",
    damage: 5,
    injury: [16],
    load: 4,
    combatCapability: CombatCapabilities.SPEARS,
    description: "2-händig",
    image: GreatSpear,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Axt",
    damage: 5,
    injury: [18],
    load: 2,
    combatCapability: CombatCapabilities.AXES,
    description: null,
    image: Axe,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Langaxt",
    damage: 6,
    injury: [18, 20],
    load: 3,
    combatCapability: CombatCapabilities.AXES,
    description: "Kann 1- order 2-händig geführt werden",
    image: LongHaftedAxe,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Zweihandaxt",
    damage: 7,
    injury: [20],
    load: 4,
    combatCapability: CombatCapabilities.AXES,
    description: "2-händig",
    image: GreatAxe,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Zweihandhacke",
    damage: 7,
    injury: [18],
    load: 3,
    combatCapability: CombatCapabilities.AXES,
    description: "2-händig",
    image: Mattock,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Bogen",
    damage: 3,
    injury: [14],
    load: 2,
    combatCapability: CombatCapabilities.BOWS,
    description: BOW_NOTE,
    image: Bow,
    type: "Weapon",
    sharp: false,
  },
  {
    name: "Großbogen",
    damage: 4,
    injury: [16],
    load: 4,
    combatCapability: CombatCapabilities.BOWS,
    description: BOW_NOTE,
    image: GreatBow,
    type: "Weapon",
    sharp: false,
  },
];

export const ALL_ARMORS: Armor[] = [
  {
    name: "Lederwams",
    protection: "1W",
    load: 3,
    image: LeatherShirt,
    type: "Armor",
  },
  {
    name: "Lederrüstung",
    protection: "2W",
    load: 6,
    image: LeatherCorslet,
    type: "Armor",
  },
  {
    name: "Kettenhemd",
    protection: "3W",
    load: 9,
    image: MailShirt,
    type: "Armor",
  },
  {
    name: "Kettenrüstung",
    protection: "4W",
    load: 12,
    image: CoatOfMail,
    type: "Armor",
  },
];

export const ALL_SHIELDS: Shield[] = [
  {
    name: "Faustschild",
    parry: 1,
    load: 2,
    image: Buckler,
    type: "Shield",
  },
  {
    name: "Schild",
    parry: 2,
    load: 4,
    image: Shield,
    type: "Shield",
  },
  {
    name: "Großes Schild",
    parry: 3,
    load: 6,
    image: GreatShield,
    type: "Shield",
  },
];

export const ALL_HELM: Helm[] = [
  {
    name: "Helm",
    protection: "+1W",
    load: 4,
    image: Helm,
    type: "Helm",
  },
];
