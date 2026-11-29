import { afterEach, describe, expect, it } from "vitest";
import { createIndexedDbStore } from "./indexedDb";
import { character } from "../storybook/fixtures";
import { initialCurrentStats } from "../character-sheet/helper/currentStats";
import { parseCharacters, serializeCharacters } from "./transfer";
import { CombatCapabilities } from "../assets/CombatCapabilities";

const databases: string[] = [];
function fresh() {
  const name = `tor-test-${crypto.randomUUID()}`;
  databases.push(name);
  return { name, store: createIndexedDbStore(name) };
}
afterEach(async () => {
  for (const name of databases.splice(0))
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () =>
        reject(new Error("Testdatenbank blieb geöffnet."));
    });
});
describe("echte IndexedDB", () => {
  it("korrigiert alte Großbögen beim Lesen und erhält sie beim Speichern und JSON-Import", async () => {
    const { name, store } = fresh();
    await store.create("a", character);
    const bow = {
      name: "Langspeer",
      type: "Weapon" as const,
      combatCapability: CombatCapabilities.BOWS,
      damage: 5,
      injury: 18,
      load: 4,
      sharp: true,
      image: "alter-grossbogen.png",
      description: "Fernkampfwaffe",
    };
    const legacy = {
      ...character,
      sheet: {
        ...character.sheet,
        weapons: [bow],
        rewards: ["Scharf Langspeer"],
      },
    };
    // Einen bereits gespeicherten Altbogen ohne den aktuellen Validator anlegen.
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("characters", "readwrite");
        tx.objectStore("characters").put({ playerId: "a", character: legacy });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
    const [loaded] = await createIndexedDbStore(name).list("a");
    const expected = {
      ...bow,
      name: "Großbogen",
      description: "Fernkampfwaffe, 2-händig",
    };
    expect(loaded.sheet.weapons).toEqual([expected]);
    expect(loaded.sheet.rewards).toEqual(["Scharf Großbogen"]);
    expect(loaded.roomId).toBe(character.roomId);
    await store.updateCurrentStats("a", character.id, { wounded: true });
    const [saved] = await createIndexedDbStore(name).list("a");
    expect(saved.sheet.weapons).toEqual([expected]);
    expect(saved.sheet.currentStats.wounded).toBe(true);
    await store.importCopies(
      "a",
      parseCharacters(serializeCharacters([saved])),
    );
    const all = await createIndexedDbStore(name).list("a");
    expect(all).toHaveLength(2);
    expect(all.find((hero) => hero.id === saved.id)).toEqual(saved);
    const copy = all.find((hero) => hero.id !== saved.id)!;
    expect(copy.roomId).toBeNull();
    expect(copy.sheet).toEqual(saved.sheet);
  });

  it("speichert, öffnet neu, aktualisiert und löscht Charaktere", async () => {
    const { name, store } = fresh();
    await store.create("player-a", { ...character, roomId: null });
    const reopened = createIndexedDbStore(name);
    expect(await reopened.list("player-a")).toEqual([
      { ...character, roomId: null },
    ]);
    await reopened.update("player-a", character.id, { name: "Balin" });
    expect((await store.list("player-a"))[0].name).toBe("Balin");
    await store.remove("player-a", character.id, "room-a");
    expect(await reopened.list("player-a")).toEqual([]);
  });
  it("trennt Spieler auch bei identischen Charakter-IDs", async () => {
    const { store } = fresh();
    await store.create("a", character);
    await store.create("b", { ...character, name: "Balin" });
    expect((await store.list("a"))[0].name).toBe("Alaric");
    expect((await store.list("b"))[0].name).toBe("Balin");
    expect(await store.list("c")).toEqual([]);
    await expect(
      store.update("c", character.id, { name: "Fremd" }),
    ).rejects.toThrow();
  });
  it("wechselt den aktiven Helden atomar und erhält andere Räume", async () => {
    const { store } = fresh();
    await store.create("a", { ...character, roomId: "room-a" });
    await store.create("a", { ...character, id: "second", roomId: null });
    await store.create("a", { ...character, id: "third", roomId: "room-b" });
    await store.select("a", "second", "room-a");
    expect(await store.list("a")).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: character.id, roomId: null }),
        expect.objectContaining({ id: "second", roomId: "room-a" }),
        expect.objectContaining({ id: "third", roomId: "room-b" }),
      ]),
    );
    await expect(store.select("a", "missing", "room-a")).rejects.toThrow();
    await expect(store.remove("a", "second", "room-a")).rejects.toThrow(
      "aktiven",
    );
    expect((await store.list("a")).find((c) => c.id === "second")?.roomId).toBe(
      "room-a",
    );
  });
  it("überschreibt bei doppelten IDs keine vorhandenen Daten", async () => {
    const { store } = fresh();
    await store.create("a", character);
    await expect(
      store.create("a", { ...character, name: "Andere" }),
    ).rejects.toThrow();
    expect(await store.list("a")).toEqual([character]);
  });
  it("importiert Backups als Kopien ohne Aktivierung oder Überschreiben", async () => {
    const { store } = fresh();
    await store.create("a", character);
    expect(
      await store.importCopies(
        "a",
        parseCharacters(serializeCharacters([character])),
      ),
    ).toBe(1);
    const all = await store.list("a");
    expect(all).toHaveLength(2);
    expect(all.find((c) => c.id === character.id)).toEqual(character);
    expect(all.find((c) => c.id !== character.id)).toMatchObject({
      name: character.name,
      roomId: null,
      sheet: character.sheet,
    });
  });
  it("hinterlässt bei ungültigem zweiten Importbogen keinen Teilimport", async () => {
    const { store } = fresh();
    await store.create("a", character);
    await expect(
      store.importCopies("a", [character, { ...character, name: "" }]),
    ).rejects.toThrow();
    expect(await store.list("a")).toEqual([character]);
  });
  it("erhält aktuelle Werte beim Wiederöffnen, Raumwechsel und JSON-Transfer", async () => {
    const { name, store } = fresh();
    await store.create("a", character);
    const stats = {
      endurance: 3,
      hope: 2,
      fatigue: 4,
      shadow: 2,
      shadowScars: 1,
      wounded: true,
      injury: "Arm verletzt",
    };
    await store.updateCurrentStats("a", character.id, stats);
    await store.select("a", character.id, "anderer-raum");
    const reopened = createIndexedDbStore(name);
    const [saved] = await reopened.list("a");
    expect(saved.sheet.currentStats).toEqual(stats);
    expect(saved.roomId).toBe("anderer-raum");
    await reopened.importCopies(
      "a",
      parseCharacters(serializeCharacters([saved])),
    );
    expect(
      (await store.list("a")).every(
        (hero) =>
          JSON.stringify(hero.sheet.currentStats) === JSON.stringify(stats),
      ),
    ).toBe(true);
    await expect(
      store.updateCurrentStats("a", character.id, { endurance: 100 }),
    ).rejects.toThrow();
    expect(
      (await store.list("a")).find((c) => c.id === character.id)?.sheet
        .currentStats,
    ).toEqual(stats);
  });
  it("führt gleichzeitige Feldänderungen ohne Verlust anderer Werte zusammen", async () => {
    const { name, store } = fresh();
    await store.create("a", character);
    await Promise.all([
      store.updateCurrentStats("a", character.id, { endurance: 4 }),
      createIndexedDbStore(name).updateCurrentStats("a", character.id, {
        hope: 3,
      }),
    ]);
    expect((await store.list("a"))[0].sheet.currentStats).toMatchObject({
      endurance: 4,
      hope: 3,
    });
    await expect(
      store.updateCurrentStats("b", character.id, { hope: 0 }),
    ).rejects.toThrow();
  });
  it("liest alte IndexedDB-Dokumente mit kompatiblen Standardwerten", async () => {
    const { name, store } = fresh();
    await store.create("a", character);
    const legacy = structuredClone(character) as unknown as {
      sheet: { currentStats?: unknown };
    };
    delete legacy.sheet.currentStats;
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction("characters", "readwrite");
        tx.objectStore("characters").put({ playerId: "a", character: legacy });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onabort = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
    expect((await store.list("a"))[0].sheet.currentStats).toEqual(
      initialCurrentStats(character.sheet),
    );
    await store.updateCurrentStats("a", character.id, { wounded: true });
    expect(
      (await createIndexedDbStore(name).list("a"))[0].sheet.currentStats,
    ).toEqual({ ...initialCurrentStats(character.sheet), wounded: true });
  });
  it("erhält Schattenmale nach Schattenabbau und lässt ihre Heilung nur beim Julfest zu", async () => {
    const { name, store } = fresh();
    await store.create("a", {
      ...character,
      sheet: {
        ...character.sheet,
        currentStats: {
          ...character.sheet.currentStats,
          shadow: 5,
          shadowScars: 2,
        },
      },
    });
    await store.updateCurrentStats("a", character.id, { shadow: 2 });
    await expect(
      store.updateCurrentStats("a", character.id, { shadow: 1 }),
    ).rejects.toThrow("Gesamt-Schatten");
    await expect(
      store.updateCurrentStats("a", character.id, { shadowScars: 1 }),
    ).rejects.toThrow("Julfest");
    expect(
      (await createIndexedDbStore(name).list("a"))[0].sheet.currentStats,
    ).toMatchObject({ shadow: 2, shadowScars: 2 });
    await store.updateCurrentStats(
      "a",
      character.id,
      { shadow: 1, shadowScars: 1 },
      { healScarsAtYule: true },
    );
    expect(
      (await createIndexedDbStore(name).list("a"))[0].sheet.currentStats,
    ).toMatchObject({ shadow: 1, shadowScars: 1 });
  });
  it("gibt den letzten Hoffnungspunkt bei konkurrierenden Proben nur einmal aus", async () => {
    const { name, store } = fresh();
    await store.create("a", { ...character, sheet: { ...character.sheet,
      currentStats: { ...character.sheet.currentStats, hope: 1, fatigue: 2 },
    } });
    const results = await Promise.allSettled([
      store.changeHope("a", character.id, -1),
      createIndexedDbStore(name).changeHope("a", character.id, -1),
    ]);
    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter(result => result.status === "rejected")).toHaveLength(1);
    expect((await store.list("a"))[0].sheet.currentStats).toMatchObject({ hope: 0, fatigue: 2 });
    await store.changeHope("a", character.id, 1);
    expect((await store.list("a"))[0].sheet.currentStats.hope).toBe(1);
    await expect(store.changeHope("b", character.id, -1)).rejects.toThrow();
  });

});

it("bucht zwei Hoffnungspunkte atomar ab und erstattet genau diese Kosten", async () => {
  const { name, store } = fresh();
  await store.create("player", { ...character, sheet: { ...character.sheet, currentStats: { ...character.sheet.currentStats, hope: 3, fatigue: 2, shadow: 1 } } });
  const results = await Promise.allSettled([
    store.changeHope("player", character.id, -2),
    createIndexedDbStore(name).changeHope("player", character.id, -2),
  ]);
  expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
  expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
  const [saved] = await store.list("player");
  expect(saved.sheet.currentStats).toMatchObject({ hope: 1, fatigue: 2, shadow: 1 });
  await store.changeHope("player", character.id, 2);
  expect((await store.list("player"))[0].sheet.currentStats.hope).toBe(3);
  await expect(store.changeHope("other", character.id, -2)).rejects.toThrow();
});
