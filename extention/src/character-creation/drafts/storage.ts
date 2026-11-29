import { isInitialVirtue, VIRTUES } from "../../assets/Virtues";
import { validateCharacter } from "../../storage/validation";
import { Cultures } from "../../assets/Cultuers";
import { Callings } from "../../assets/Callings";
import { ALL_REWARDS } from "../../assets/Rewards";
import { findPatron } from "../../assets/Patrons";

export type Draft = {
  version: 1;
  revision: string;
  fields: Record<string, unknown>;
};
export const draftKey = (mode: string, player: string, room: string) =>
  `tor:creation-draft:${JSON.stringify([mode, player, room])}`;
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const integer = (v: unknown) => Number.isSafeInteger(v) && Number(v) >= 0;
const strings = (v: unknown) =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
const ratings = (v: unknown) => record(v) && Object.values(v).every(integer);
const capabilities = (v: unknown) =>
  Array.isArray(v) &&
  v.every((x) => record(x) && typeof x.name === "string" && integer(x.value));

function validField(key: string, value: unknown): boolean {
  if (value === null)
    return (
      [
        "selectedCulture",
        "selectedCalling",
        "selectedReward",
        "selectedVirtue",
        "cultureChoices",
        "patronSelection",
        "portraitChoice",
        "cultureActive",
        "callingActive",
      ].includes(key) || key.endsWith(":roll")
    );
  if (key === "character") {
    if (!record(value) || value.id !== "" || typeof value.name !== "string")
      return false;
    validateCharacter({
      ...value,
      id: "draft",
      name: value.name.trim() || "draft",
    });
    return true;
  }
  if (key === "selectedCulture")
    return record(value) && Cultures.some((x) => x.name === value.name);
  if (key === "selectedCalling")
    return record(value) && Callings.some((x) => x.name === value.name);
  if (key === "virtueMode")
    return value === "" || VIRTUES.some((virtue) => virtue.id === value);
  if (key === "virtueSkills")
    return (
      strings(value) &&
      value.length <= 2 &&
      new Set(value).size === value.length &&
      value.every((name) =>
        Cultures.some((culture) =>
          Object.values(culture.skills)
            .flat()
            .some((skill) => skill.name === name),
        ),
      )
    );
  if (key === "virtueAttribute")
    return (
      ["", "strength", "heart", "wits"].includes(String(value)) &&
      typeof value === "string"
    );
  if (key === "selectedVirtue") return isInitialVirtue(value);
  if (key === "selectedReward")
    return (
      record(value) &&
      ALL_REWARDS.some(
        (x) =>
          record(value.reward) &&
          x.type === value.reward.type &&
          (x.name === value.reward.name ||
            x.aliases?.includes(String(value.reward.name))),
      ) &&
      record(value.equipment) &&
      typeof value.equipment.name === "string" &&
      ["Weapon", "Armor", "Helm", "Shield"].includes(
        String(value.equipment.type),
      )
    );
  if (key === "patronSelection")
    return (
      record(value) &&
      typeof value.id === "string" &&
      !!findPatron(value.id) &&
      integer(value.base)
    );
  if (key === "cultureChoices")
    return (
      record(value) &&
      integer(value.attributeRow) &&
      (value.favoriteSkill === undefined ||
        (typeof value.favoriteSkill === "string" &&
          Cultures.some((culture) =>
            culture.favoriteSkillOptions?.some(
              (name) => name === value.favoriteSkill,
            ),
          ))) &&
      (value.bonusAttribute === undefined ||
        ["strength", "heart", "wits"].includes(String(value.bonusAttribute))) &&
      strings(value.features) &&
      capabilities(value.combatCapabilities)
    );
  if (key === "experienceBase")
    return (
      record(value) &&
      ratings(value.skills) &&
      ratings(value.combatCapabilities)
    );
  if (key === "activeStep") return integer(value) && Number(value) <= 6;
  if (
    key === "callingFavorites" ||
    key.endsWith(":features") ||
    key.endsWith(":favorites")
  )
    return strings(value);
  if (
    key.startsWith("experienceSkills:") ||
    key.startsWith("experienceCombat:")
  )
    return ratings(value);
  if (key.startsWith("calling:") && key.endsWith(":specialization")) {
    const calling = Callings.find((entry) => entry.name === key.slice(8, -15));
    return (
      Boolean(calling) &&
      (value === undefined ||
        (calling!.distinctiveFeatureOptions?.includes(String(value)) === true &&
          typeof value === "string"))
    );
  }
  if (key === "callingSpecialization")
    return (
      value === undefined ||
      (typeof value === "string" &&
        Callings.some((calling) =>
          calling.distinctiveFeatureOptions?.includes(value),
        ))
    );
  if (key.startsWith("culture:") && key.endsWith(":favorite")) {
    const culture = Cultures.find((entry) => entry.name === key.slice(8, -9));
    return (
      Boolean(culture) &&
      (value === undefined ||
        culture!.favoriteSkillOptions?.some((name) => name === value) === true)
    );
  }
  if (key.endsWith(":combat")) return capabilities(value);
  if (key.endsWith(":row") || key.endsWith(":roll"))
    return integer(value) && Number(value) <= 6;
  if (key.endsWith(":bonus"))
    return (
      value === undefined ||
      ["strength", "heart", "wits"].includes(String(value))
    );
  return (
    [
      "portraitChoice",
      "cultureActive",
      "callingActive",
      "patronId",
      "patronBase",
      "rewardName",
    ].includes(key) &&
    (value === undefined || typeof value === "string")
  );
}
export function parseDraft(raw: string): Draft {
  const value: unknown = JSON.parse(raw);
  if (
    !record(value) ||
    value.version !== 1 ||
    typeof value.revision !== "string" ||
    !record(value.fields)
  )
    throw new Error("Unbekanntes Entwurfsformat.");
  for (const [key, field] of Object.entries(value.fields)) {
    if (!validField(key, field))
      throw new Error(
        "Der gespeicherte Entwurf ist ungültig oder nicht mehr kompatibel.",
      );
  }
  // Resolve sources from the current catalog, including updated asset URLs.
  const fields = value.fields;
  if (record(fields.selectedReward) && record(fields.selectedReward.reward)) {
    const reward = fields.selectedReward.reward;
    fields.selectedReward = {
      ...fields.selectedReward,
      reward: ALL_REWARDS.find(
        (entry) =>
          entry.type === reward.type &&
          (entry.name === reward.name ||
            entry.aliases?.includes(String(reward.name))),
      )!,
    };
  }
  const reward = ALL_REWARDS.find((entry) =>
    [entry.name, ...(entry.aliases ?? [])].includes(
      fields.rewardName as string,
    ),
  );
  if (reward) fields.rewardName = reward.name;
  if (record(fields.selectedCulture))
    fields.selectedCulture = Cultures.find(
      (x) =>
        x.name === (fields.selectedCulture as Record<string, unknown>).name,
    )!;
  if (record(fields.selectedCalling))
    fields.selectedCalling = Callings.find(
      (x) =>
        x.name === (fields.selectedCalling as Record<string, unknown>).name,
    )!;
  return value as Draft;
}

/** Synchronous writes preserve the last input even immediately before a reload. */
export function createDraftSession(
  storage: Storage,
  key: string,
  initial: Draft | null,
) {
  let fields = initial?.fields ?? {};
  let expected = storage.getItem(key);
  let error: string | null = null;
  let finished = false;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((fn) => fn());
  function write(next: Record<string, unknown>) {
    fields = next;
    try {
      if (storage.getItem(key) !== expected)
        throw new Error(
          "Der Entwurf wurde in einem anderen Fenster geändert. Bitte dieses Fenster neu laden.",
        );
      const raw = JSON.stringify({
        version: 1,
        revision: crypto.randomUUID(),
        fields: {
          ...fields,
          ...(record(fields.selectedCulture)
            ? { selectedCulture: { name: fields.selectedCulture.name } }
            : {}),
          ...(record(fields.selectedCalling)
            ? { selectedCalling: { name: fields.selectedCalling.name } }
            : {}),
        },
      });
      storage.setItem(key, raw);
      expected = raw;
      error = null;
    } catch (cause) {
      error =
        cause instanceof Error
          ? cause.message
          : "Lokales Speichern fehlgeschlagen.";
    }
    notify();
  }
  return {
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    has(key: string) {
      return Object.hasOwn(fields, key);
    },
    get(key: string) {
      return fields[key];
    },
    status: () => error,
    set(key: string, value: unknown) {
      if (!finished) write({ ...fields, [key]: value });
    },
    retry() {
      if (!finished) write(fields);
    },
    clear() {
      if (storage.getItem(key) !== expected)
        throw new Error(
          "Ein neuerer Entwurf in einem anderen Fenster bleibt erhalten.",
        );
      storage.removeItem(key);
      finished = true;
    },
  };
}
export type DraftSession = ReturnType<typeof createDraftSession>;
