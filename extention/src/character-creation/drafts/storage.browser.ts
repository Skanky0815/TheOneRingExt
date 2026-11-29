import { ALL_REWARDS } from "../../assets/Rewards";
import { ALL_WEAPONS } from "../../assets/WarGear";
import { Callings } from "../../assets/Callings";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDraftSession, draftKey, parseDraft } from "./storage";
import { Cultures } from "../../assets/Cultuers";
const key = draftKey("test", "player", "room");
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem(key);
});
describe("lokale Charakterentwürfe", () => {
  it("restores the last input synchronously, including partial choices and step", () => {
    const session = createDraftSession(localStorage, key, null);
    session.set("selectedCulture", Cultures[0]);
    session.set("culture:Bardinger:features", ["Kühn"]);
    session.set("patronBase", "12");
    session.set("activeStep", 5);
    const restored = createDraftSession(
      localStorage,
      key,
      parseDraft(localStorage.getItem(key)!),
    );
    expect(restored.get("patronBase")).toBe("12");
    expect(restored.get("selectedCulture")).toEqual(Cultures[0]);
    expect(restored.get("culture:Bardinger:features")).toEqual(["Kühn"]);
    expect(restored.get("activeStep")).toBe(5);
  });
  it.each(Cultures.filter((culture) => culture.favoriteSkillOptions))(
    "restores a cultural favourite for $name and rejects invalid choices",
    (culture) => {
      const session = createDraftSession(localStorage, key, null);
      const field = `culture:${culture.name}:favorite`;
      session.set(field, culture.favoriteSkillOptions![0]);
      const raw = localStorage.getItem(key)!;
      expect(parseDraft(raw).fields[field]).toBe(
        culture.favoriteSkillOptions![0],
      );
      const invalid = JSON.parse(raw);
      invalid.fields[field] = "unbekannt";
      expect(() => parseDraft(JSON.stringify(invalid))).toThrow();
      invalid.fields[field] = 5;
      expect(() => parseDraft(JSON.stringify(invalid))).toThrow();
    },
  );
  it("isolates modes, players and rooms", () => {
    expect(
      new Set([
        draftKey("editor", "p", "r"),
        draftKey("owlbear", "p", "r"),
        draftKey("owlbear", "p2", "r"),
        draftKey("owlbear", "p", "r2"),
      ]).size,
    ).toBe(4);
  });
  it.each([
    "{",
    '{"version":99,"revision":"a","fields":{}}',
    '{"version":1,"revision":"a","fields":{"activeStep":7}}',
    '{"version":1,"revision":"a","fields":{"experienceBase":{"skills":[],"combatCapabilities":{}}}}',
    '{"version":1,"revision":"a","fields":{"character":{"id":"","name":"X","sheet":{}}}}',
  ])("rejects broken or incompatible snapshots %s", (raw) => {
    expect(() => parseDraft(raw)).toThrow();
  });
  it("keeps failed writes in memory, reports the failure and retries", () => {
    const session = createDraftSession(localStorage, key, null);
    const fail = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementationOnce(() => {
        throw new DOMException("Speicher voll", "QuotaExceededError");
      });
    session.set("patronBase", "4");
    expect(session.get("patronBase")).toBe("4");
    expect(session.status()).toContain("Speicher voll");
    expect(localStorage.getItem(key)).toBeNull();
    fail.mockRestore();
    session.retry();
    expect(session.status()).toBeNull();
    expect(parseDraft(localStorage.getItem(key)!).fields.patronBase).toBe("4");
  });
  it("protects newer drafts from stale windows and cleanup", () => {
    const first = createDraftSession(localStorage, key, null);
    const second = createDraftSession(localStorage, key, null);
    second.set("patronBase", "3");
    first.set("patronBase", "4");
    expect(first.status()).toContain("anderen Fenster");
    expect(() => first.clear()).toThrow();
    expect(parseDraft(localStorage.getItem(key)!).fields.patronBase).toBe("3");
  });
  it("removes a completed draft and prevents late writes from resurrecting it", () => {
    const session = createDraftSession(localStorage, key, null);
    session.set("activeStep", 6);
    session.clear();
    session.set("activeStep", 0);
    session.retry();
    expect(localStorage.getItem(key)).toBeNull();
  });
});

it("erhält die gewählte Feindart nach Neuladen und weist ungültige Werte zurück", () => {
  const session = createDraftSession(localStorage, key, null);
  session.set(
    "selectedCalling",
    Callings.find((item) => item.name === "Streiter"),
  );
  session.set("calling:Streiter:specialization", "Orks");
  session.set("callingSpecialization", "Orks");
  const raw = localStorage.getItem(key)!;
  const restored = createDraftSession(localStorage, key, parseDraft(raw));
  expect(restored.get("callingSpecialization")).toBe("Orks");
  expect(restored.get("calling:Streiter:specialization")).toBe("Orks");
  for (const field of [
    "calling:Streiter:specialization",
    "callingSpecialization",
  ]) {
    for (const value of ["Drachen", 1]) {
      const invalid = JSON.parse(raw);
      invalid.fields[field] = value;
      expect(() => parseDraft(JSON.stringify(invalid))).toThrow();
    }
  }
});

it("erhält vollständige und teilweise Vorteilswahlen und migriert alte Belohnungsnamen", () => {
  const session = createDraftSession(localStorage, key, null);
  session.set("virtueMode", "mastery");
  session.set("virtueSkills", ["Wissen"]);
  session.set("selectedVirtue", null);
  expect(parseDraft(localStorage.getItem(key)!).fields.virtueSkills).toEqual([
    "Wissen",
  ]);
  session.set("virtueSkills", ["Wissen", "Heilen"]);
  session.set("selectedVirtue", {
    id: "mastery",
    skills: ["Wissen", "Heilen"],
  });
  expect(parseDraft(localStorage.getItem(key)!).fields.selectedVirtue).toEqual({
    id: "mastery",
    skills: ["Wissen", "Heilen"],
  });
  const reward = ALL_REWARDS.find((reward) => reward.type === "injury_score")!;
  session.set("selectedReward", {
    reward: { ...reward, name: "Durchbohrend" },
    equipment: ALL_WEAPONS.find((weapon) => weapon.name === "Schwert"),
  });
  session.set("rewardName", "Durchbohrend");
  const restored = parseDraft(localStorage.getItem(key)!);
  expect(restored.fields.rewardName).toBe("Tödlich");
  expect(
    (restored.fields.selectedReward as { reward: { name: string } }).reward
      .name,
  ).toBe("Tödlich");
});
