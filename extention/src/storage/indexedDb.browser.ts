import { afterEach, describe, expect, it } from "vitest";
import { createIndexedDbStore } from "./indexedDb";
import { character } from "../storybook/fixtures";
import { parseCharacters, serializeCharacters } from "./transfer";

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
});
