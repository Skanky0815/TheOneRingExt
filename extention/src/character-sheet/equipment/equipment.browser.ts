import { afterEach, describe, expect, it } from "vitest";
import { createIndexedDbStore } from "../../storage/indexedDb";
import { character } from "../../storybook/fixtures";
import { ALL_HELM, ALL_SHIELDS } from "../../assets/WarGear";
import { parseCharacters, serializeCharacters } from "../../storage/transfer";
import { equipmentLoad } from "../helper/currentStats";
const databases: string[] = [];
function fresh() {
  const name = `tor-equipment-${crypto.randomUUID()}`;
  databases.push(name);
  return { name, store: createIndexedDbStore(name) };
}
afterEach(async () => {
  for (const name of databases.splice(0))
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Datenbank blieb geöffnet."));
    });
});
describe("Inventar in echter Chromium-IndexedDB", () => {
  it("erhält parallele Ressourcen- und Gegenstandsänderungen, Altbestand, Neuladen und JSON-Kopien", async () => {
    const { name, store } = fresh();
    const hero = {
      ...character,
      sheet: { ...character.sheet, helm: ALL_HELM[0], shield: ALL_SHIELDS[0] },
    };
    await store.create("player", hero);
    await Promise.all([
      store.changeEquipment("player", hero.id, {
        type: "unequip",
        id: "legacy-helm",
      }),
      store.updateCurrentStats("player", hero.id, {
        endurance: 3,
        hope: 1,
        wounded: true,
      }),
      store.changeEquipment("player", hero.id, {
        type: "add",
        kind: "Weapon",
        name: "Langschwert",
        id: "first",
      }),
      store.changeEquipment("player", hero.id, {
        type: "add",
        kind: "Weapon",
        name: "Langschwert",
        id: "second",
      }),
    ]);
    const [saved] = await createIndexedDbStore(name).list("player");
    expect(saved.sheet.helm).toBeNull();
    expect(saved.sheet.currentStats).toMatchObject({
      endurance: 3,
      hope: 1,
      wounded: true,
    });
    expect(
      saved.sheet.inventory!.items.filter((item) =>
        ["first", "second"].includes(item.id),
      ),
    ).toHaveLength(2);
    expect(
      saved.sheet.inventory!.items.find((item) => item.id === "legacy-helm")!
        .gear,
    ).toEqual(ALL_HELM[0]);
    expect(saved.sheet.currentStats.fatigue).toBe(
      hero.sheet.currentStats.fatigue,
    );
    expect(equipmentLoad(saved.sheet)).toBe(
      equipmentLoad(hero.sheet) - ALL_HELM[0].load + 4,
    );
    await store.importCopies(
      "player",
      parseCharacters(serializeCharacters([saved])),
    );
    const all = await store.list("player");
    const copy = all.find((entry) => entry.id !== saved.id)!;
    expect(copy.roomId).toBeNull();
    expect(copy.sheet).toEqual(saved.sheet);
    expect(all.find((entry) => entry.id === saved.id)).toEqual(saved);
  });
  it("schreibt weder unzulässige Handbelegung noch doppelte Gegenstände bei Fehlerwiederholung", async () => {
    const { store } = fresh();
    await store.create("player", {
      ...character,
      sheet: { ...character.sheet, shield: ALL_SHIELDS[0] },
    });
    const add = {
      type: "add",
      kind: "Weapon",
      name: "Bogen",
      id: "bow",
    } as const;
    await store.changeEquipment("player", character.id, add);
    const [before] = await store.list("player");
    await expect(
      store.changeEquipment("player", character.id, {
        type: "equip",
        id: "bow",
      }),
    ).rejects.toThrow("Schild");
    await expect(
      store.changeEquipment("player", character.id, add),
    ).rejects.toThrow("ID");
    await expect(
      store.changeEquipment("other", character.id, {
        type: "unequip",
        id: "legacy-shield",
      }),
    ).rejects.toThrow("nicht gefunden");
    expect(await store.list("player")).toEqual([before]);
    expect(await store.list("other")).toEqual([]);
  });
});
