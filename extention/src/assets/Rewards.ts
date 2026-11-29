import type { EquipmentType } from "./WarGear.ts";

export type RewardType =
  | "protection"
  | "load"
  | "pierce"
  | "harmful"
  | "injury_score"
  | "parry";

export type Reward = {
  name: string;
  aliases?: readonly string[];
  description: string;
  effect: string;
  equipmentTypes: EquipmentType[];
  type: RewardType;
};

export const ALL_REWARDS: Reward[] = [
  {
    name: "Gut sitzend",
    aliases: ["Gutsitzend"],
    description:
      "Ein geschickter Schmied hat dafür gesorgt, dass es noch schwieriger geworden ist, diesen Schutz mit einem Durchbohrenden Treffer zu durchdringen.",
    effect:
      "Wenn du einen Wurf auf SCHUTZ ablegst, während du einen Gut sitzenden Panzer oder Helm trägst, addierst du +2 auf das Ergebnis.",
    equipmentTypes: ["Armor", "Helm"],
    type: "protection",
  },
  {
    name: "Meisterlich gearbeitet",
    description:
      "Ein geschickter Handwerker hat diesen Ausrüstungsgegenstand leichter und weniger sperrig gemacht als seine geringeren Gegenstücke.",
    effect:
      "Verringert die Belastung des ausgewählten Gegenstands um 2 (mindestens 0)",
    equipmentTypes: ["Armor", "Helm", "Shield"],
    type: "load",
  },
  {
    name: "Scharf",
    description:
      "Diese Waffe ist besser geschärft oder ausbalanciert und wird eher einen Durchbohrenden Treffer erzielen, wenn sie ihr Ziel trifft.",
    effect:
      "Angriffswürfe, die mit einer Scharfen Waffe durchgeführt werden, erzielen einen Durchbohrenden Treffer bei 9 oder mehr auf dem Heldenwürfel",
    equipmentTypes: ["Weapon"],
    type: "pierce",
  },
  {
    name: "Schwer",
    description:
      "Diese Waffe ist derb und wuchtig, sodass sie bei einem Treffer mehr Schaden anrichtet",
    effect: "Füge dem Schadenswert der ausgewählten Waffe 1 hinzu.",
    equipmentTypes: ["Weapon"],
    type: "harmful",
  },
  {
    name: "Tödlich",
    aliases: ["Durchbohrend"],
    description: "Diese Waffe durchdringt Schutz besonders wirkungsvoll.",
    effect:
      "Füge dem Verletzungswert der ausgewählten Waffe 2 hinzu. Eine Waffe, die ein- oder zweihändig geführt werden kann, erhält den Bonus auf beide Verletzungen.",
    equipmentTypes: ["Weapon"],
    type: "injury_score",
  },
  {
    name: "Verstärkt",
    description:
      "Der Aufbau des Schilds ist verstärkt, wahrscheinlich mit einem Metallring oder einem großen Eisenbuckel, so dass der Träger Hiebe leichter abwehren kann",
    effect: "Füge dem Paradebonus deines Schilds 1 hinzu.",
    equipmentTypes: ["Shield"],
    type: "parry",
  },
];
