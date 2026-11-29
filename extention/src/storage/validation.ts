import {
  CHARACTER_DATA_VERSION,
  characterVersionNotice,
} from "./characterVersion";
import { isInitialVirtue } from "../assets/Virtues";
import {
  projectInventory,
  weaponHands,
  type Inventory,
  type InventoryItem,
} from "../character-sheet/equipment/inventory";
import { validatePortrait } from "../portraits/portrait";
import { initialCurrentStats } from "../character-sheet/helper/currentStats";
import { migrateWeaponData } from "./weaponCompatibility";
import type {
  Character,
  Sheet,
  Skill,
} from "../character-sheet/context/CharacterSheetContext";
import type { Armor, Helm, Shield } from "../assets/WarGear";
import {
  StrengthSkillsList,
  HeartSkillsList,
  WitsSkillsList,
} from "../assets/Skills";
import { CombatCapabilities } from "../assets/CombatCapabilities";

function invalid(path: string): never {
  throw new Error(`Ungültige Charakterdaten: ${path}.`);
}
function object(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return invalid(path);
  return value as Record<string, unknown>;
}
function text(value: unknown, path: string): string {
  if (typeof value !== "string") return invalid(path);
  return value;
}
function number(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    return invalid(path);
  return value;
}
function bool(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") return invalid(path);
  return value;
}
function array<T>(
  value: unknown,
  path: string,
  parse: (entry: unknown, path: string) => T,
): T[] {
  if (!Array.isArray(value)) return invalid(path);
  return value.map((entry, index) => parse(entry, `${path}[${index}]`));
}
function skills(
  value: unknown,
  path: string,
  names: readonly string[],
): Skill[] {
  const parsed = array(value, path, (entry, path): Skill => {
    const skill = object(entry, path);
    const name = text(skill.name, `${path}.name`);
    if (!names.includes(name)) return invalid(`${path}.name`);
    return {
      name: name as Skill["name"],
      value: number(skill.value, `${path}.value`),
      favorite: bool(skill.favorite, `${path}.favorite`),
    };
  });
  if (new Set(parsed.map((s) => s.name)).size !== parsed.length)
    return invalid(path);
  return parsed;
}
function gear(value: unknown, path: string, type: "Armor" | "Helm" | "Shield") {
  if (value === null) return null;
  const item = object(value, path);
  if (item.type !== undefined && item.type !== type)
    return invalid(`${path}.type`);
  const base = {
    name: text(item.name, `${path}.name`),
    load: number(item.load, `${path}.load`),
    image: text(item.image ?? "", `${path}.image`),
    type,
  };
  return type === "Shield"
    ? { ...base, parry: number(item.parry, `${path}.parry`) }
    : { ...base, protection: text(item.protection, `${path}.protection`) };
}

function weapon(
  entry: unknown,
  path: string,
): import("../character-sheet/context/CharacterSheetContext").Weapon {
  const item = object(entry, path);
  if (
    !Object.values(CombatCapabilities).includes(
      item.combatCapability as CombatCapabilities,
    )
  )
    return invalid(`${path}.combatCapability`);
  return {
    name: text(item.name, `${path}.name`),
    type: "Weapon",
    image: text(item.image ?? "", `${path}.image`),
    load: number(item.load, `${path}.load`),
    damage: number(item.damage, `${path}.damage`),
    injury: item.injury === null ? null : number(item.injury, `${path}.injury`),
    combatCapability: item.combatCapability as CombatCapabilities,
    description:
      item.description == null
        ? null
        : text(item.description, `${path}.description`),
    sharp: bool(item.sharp ?? false, `${path}.sharp`),
  };
}

function inventory(value: unknown): Inventory {
  const data = object(value, "inventory");
  if (data.version !== 1) return invalid("inventory.version");
  const items = array(
    data.items,
    "inventory.items",
    (entry, path): InventoryItem => {
      const item = object(entry, path);
      const raw = object(item.gear, `${path}.gear`);
      if (!["Weapon", "Armor", "Helm", "Shield"].includes(String(raw.type)))
        return invalid(`${path}.gear.type`);
      const parsed =
        raw.type === "Weapon"
          ? weapon(raw, `${path}.gear`)
          : gear(raw, `${path}.gear`, raw.type as "Armor" | "Helm" | "Shield")!;
      const id = text(item.id, `${path}.id`);
      if (!id.trim()) return invalid(`${path}.id`);
      if (item.location !== "carried" && item.location !== "ground")
        return invalid(`${path}.location`);
      if (item.hands !== 1 && item.hands !== 2) return invalid(`${path}.hands`);
      const result: InventoryItem = {
        id,
        gear: parsed as InventoryItem["gear"],
        location: item.location,
        hands: item.hands,
        alternativeInjury:
          item.alternativeInjury === null
            ? null
            : number(item.alternativeInjury, `${path}.alternativeInjury`),
        rewards: array(item.rewards, `${path}.rewards`, text),
      };
      if (
        result.gear.type !== "Weapon" &&
        (result.alternativeInjury !== null || result.hands !== 1)
      )
        return invalid(path);
      if (result.alternativeInjury !== null && weaponHands(result).length !== 2)
        return invalid(`${path}.alternativeInjury`);
      if (!weaponHands(result).includes(result.hands))
        return invalid(`${path}.hands`);
      return result;
    },
  );
  if (new Set(items.map((item) => item.id)).size !== items.length)
    return invalid("inventory.ids");
  const result: Inventory = {
    version: 1,
    items,
    activeWeaponId: null,
    armorId: null,
    helmId: null,
    shieldId: null,
    migrationNotes: array(
      data.migrationNotes,
      "inventory.migrationNotes",
      text,
    ),
  };
  for (const [key, type] of [
    ["activeWeaponId", "Weapon"],
    ["armorId", "Armor"],
    ["helmId", "Helm"],
    ["shieldId", "Shield"],
  ] as const) {
    const id = data[key] === null ? null : text(data[key], `inventory.${key}`);
    const found = items.find((item) => item.id === id);
    if (
      id !== null &&
      (!found || found.gear.type !== type || found.location !== "carried")
    )
      return invalid(`inventory.${key}`);
    result[key] = id;
  }
  const active = items.find((item) => item.id === result.activeWeaponId);
  if (active?.hands === 2 && result.shieldId)
    return invalid("inventory.Schild und Zweihandwaffe");
  return result;
}

/** Strukturprüfung, keine Prüfung von Spielregeln oder Erstellungsbudgets. */
export function validateCharacter(value: unknown): Character {
  const character = object(value, "Charakter");
  if (
    character.dataVersion !== undefined &&
    character.dataVersion !== CHARACTER_DATA_VERSION
  )
    throw new Error(
      typeof character.dataVersion === "number" &&
        Number.isSafeInteger(character.dataVersion)
        ? characterVersionNotice(character.dataVersion)!
        : "Ungültiger Charakter-Datenstand (dataVersion).",
    );
  const id = text(character.id, "id");
  const name = text(character.name, "name");
  if (!id.trim() || !name.trim())
    return invalid("id/name dürfen nicht leer sein");
  const s = object(character.sheet, "sheet");
  const skillData = object(s.skills, "sheet.skills");
  const maxima = {
    endurance: number(s.endurance, "endurance"),
    hope: number(s.hope, "hope"),
  };
  const current =
    s.currentStats === undefined
      ? initialCurrentStats(maxima)
      : object(s.currentStats, "currentStats");
  const currentEndurance = number(current.endurance, "currentStats.endurance");
  const currentHope = number(current.hope, "currentStats.hope");
  if (currentEndurance > maxima.endurance)
    return invalid("currentStats.endurance überschreitet das Maximum");
  if (currentHope > maxima.hope)
    return invalid("currentStats.hope überschreitet das Maximum");
  const shadow = number(current.shadow, "currentStats.shadow");
  const shadowScars = number(current.shadowScars, "currentStats.shadowScars");
  if (shadowScars > shadow)
    return invalid(
      "currentStats.shadowScars dürfen den Gesamt-Schatten nicht überschreiten",
    );
  if (
    s.initialVirtue !== undefined &&
    s.initialVirtue !== null &&
    !isInitialVirtue(s.initialVirtue)
  )
    invalid("initialVirtue");
  for (const key of ["wisdom", "valour"] as const) {
    if (s[key] !== undefined && (number(s[key], key) < 1 || Number(s[key]) > 6))
      invalid(key);
  }
  const sheet: Sheet = {
    ...(s.initialVirtue === undefined
      ? {}
      : {
          initialVirtue:
            s.initialVirtue === null
              ? null
              : structuredClone(
                  s.initialVirtue as import("../assets/Virtues").InitialVirtue,
                ),
        }),
    ...(s.wisdom === undefined ? {} : { wisdom: Number(s.wisdom) }),
    ...(s.valour === undefined ? {} : { valour: Number(s.valour) }),
    currentStats: {
      endurance: currentEndurance,
      hope: currentHope,
      fatigue: number(current.fatigue, "currentStats.fatigue"),
      shadow,
      shadowScars,
      wounded: bool(current.wounded, "currentStats.wounded"),
      injury: text(current.injury, "currentStats.injury"),
    },
    treasure: number(s.treasure, "treasure"),
    adventure: number(s.adventure, "adventure"),
    skill: number(s.skill, "skill"),
    fellowship: number(s.fellowship, "fellowship"),
    culture: text(s.culture, "culture"),
    blessing: text(s.blessing, "blessing"),
    calling: text(s.calling, "calling"),
    shadowPath: text(s.shadowPath, "shadowPath"),
    patreon: text(s.patreon, "patreon"),
    features: array(s.features, "features", text),
    flaws: array(s.flaws, "flaws", text),
    strength: number(s.strength, "strength"),
    endurance: number(s.endurance, "endurance"),
    heart: number(s.heart, "heart"),
    hope: number(s.hope, "hope"),
    wits: number(s.wits, "wits"),
    parry: number(s.parry, "parry"),
    skills: {
      strength: skills(
        skillData.strength,
        "skills.strength",
        StrengthSkillsList,
      ),
      heart: skills(skillData.heart, "skills.heart", HeartSkillsList),
      wits: skills(skillData.wits, "skills.wits", WitsSkillsList),
    },
    combatCapabilities: array(
      s.combatCapabilities,
      "combatCapabilities",
      (entry, path) => {
        const item = object(entry, path);
        if (
          !Object.values(CombatCapabilities).includes(
            item.name as CombatCapabilities,
          )
        )
          return invalid(`${path}.name`);
        return {
          name: item.name as CombatCapabilities,
          value: number(item.value, `${path}.value`),
        };
      },
    ),
    weapons: array(s.weapons, "weapons", weapon),
    armor: gear(s.armor, "armor", "Armor") as Armor | null,
    helm: gear(s.helm, "helm", "Helm") as Helm | null,
    shield: gear(s.shield, "shield", "Shield") as Shield | null,
    items: array(s.items, "items", (entry, path) => {
      const item = object(entry, path);
      const name = text(item.name, `${path}.name`);
      const skill = text(item.skill, `${path}.skill`);
      if (
        ![
          ...StrengthSkillsList,
          ...HeartSkillsList,
          ...WitsSkillsList,
        ].includes(skill as Skill["name"])
      )
        return invalid(`${path}.skill`);
      return { name, skill: skill as Skill["name"] };
    }),
    rewards: array(s.rewards, "rewards", text),
  };
  const roomId =
    character.roomId === null ? null : text(character.roomId, "roomId");
  const portrait = validatePortrait(character.portrait);
  return {
    id,
    name,
    roomId,
    ...(character.dataVersion === undefined
      ? {}
      : { dataVersion: CHARACTER_DATA_VERSION }),
    ...(portrait ? { portrait } : {}),
    sheet:
      s.inventory === undefined
        ? migrateWeaponData(sheet)
        : projectInventory(sheet, inventory(s.inventory)),
  };
}
