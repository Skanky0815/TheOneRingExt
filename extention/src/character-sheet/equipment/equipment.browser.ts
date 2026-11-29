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
      equipmentLoad(hero.sheet) - ALL_HELM[0].load + 6,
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

it("erhält alte Hobbit-Ausrüstung beim Import und verweigert unzulässiges Anlegen atomar", async () => {
  const { name, store } = fresh();
  const oldHero = {
    ...character,
    sheet: {
      ...character.sheet,
      culture: "Hobbits aus dem Auenland",
      shield: ALL_SHIELDS[2],
    },
  };
  await store.create("hobbit", oldHero);
  const [before] = await store.list("hobbit");
  await expect(
    store.changeEquipment("hobbit", oldHero.id, {
      type: "add",
      id: "forbidden",
      kind: "Weapon",
      name: "Langschwert",
    }),
  ).rejects.toThrow("Halblinge");
  expect(await store.list("hobbit")).toEqual([before]);
  await store.changeEquipment("hobbit", oldHero.id, {
    type: "unequip",
    id: "legacy-shield",
  });
  await store.changeEquipment("hobbit", oldHero.id, {
    type: "add",
    id: "short",
    kind: "Weapon",
    name: "Kurzschwert",
  });
  await Promise.all([
    store.changeEquipment("hobbit", oldHero.id, { type: "equip", id: "short" }),
    store.updateCurrentStats("hobbit", oldHero.id, { hope: 1 }),
  ]);
  const [saved] = await createIndexedDbStore(name).list("hobbit");
  expect(saved.sheet.inventory!.activeWeaponId).toBe("short");
  expect(saved.sheet.currentStats.hope).toBe(1);
  expect(
    saved.sheet.inventory!.items.some(
      (item) => item.gear.name === "Großes Schild",
    ),
  ).toBe(true);
  expect(saved.sheet.shield).toBeNull();
  expect(parseCharacters(serializeCharacters([saved]))[0].sheet).toEqual(
    saved.sheet,
  );
});

it("speichert Zwergenrüstung ohne wiederholtes Halbieren und erhält Ressourcen und JSON-Daten", async () => {
  const { name, store } = fresh();
  const hero = structuredClone(character);
  hero.sheet.culture = "Zwerge aus Durins Volk";
  hero.sheet.weapons = [];
  hero.sheet.helm = ALL_HELM[0];
  hero.sheet.inventory = undefined;
  await store.create("dwarf", hero);
  const before = (await store.list("dwarf"))[0];
  const load = equipmentLoad(before.sheet);
  await expect(
    store.changeEquipment("dwarf", hero.id, {
      type: "add",
      id: "bow",
      kind: "Weapon",
      name: "Großbogen",
    }),
  ).rejects.toThrow("Naugrim");
  expect(await store.list("dwarf")).toEqual([before]);
  await store.changeEquipment("dwarf", hero.id, {
    type: "unequip",
    id: "legacy-helm",
  });
  await store.changeEquipment("dwarf", hero.id, {
    type: "equip",
    id: "legacy-helm",
  });
  const [saved] = await createIndexedDbStore(name).list("dwarf");
  expect(equipmentLoad(saved.sheet)).toBe(load);
  expect(saved.sheet.helm!.load).toBe(4);
  expect(saved.sheet.currentStats).toEqual(before.sheet.currentStats);
  const roundtrip = parseCharacters(serializeCharacters([saved]))[0];
  expect(roundtrip.sheet).toEqual(saved.sheet);
  expect(equipmentLoad(roundtrip.sheet)).toBe(load);
});

it("sperrt Lebensstandard-Verstöße atomar und erhält den Charakter-Datenstand", async () => {
  const { store } = fresh();
  const hero = {
    ...character,
    dataVersion: 1,
    sheet: {
      ...character.sheet,
      culture: "Elben aus Lindon",
      shield: ALL_SHIELDS[1],
    },
  };
  await store.create("player", hero);
  await store.changeEquipment("player", hero.id, {
    type: "unequip",
    id: "legacy-shield",
  });
  const [before] = await store.list("player");
  for (const command of [
    { type: "equip", id: "legacy-shield" },
    { type: "add", id: "chain", kind: "Armor", name: "Kettenhemd" },
  ] as const)
    await expect(
      store.changeEquipment("player", hero.id, command),
    ).rejects.toThrow("Lebensstandard");
  expect(await store.list("player")).toEqual([before]);
  expect(before.dataVersion).toBe(1);
  await expect(
    store.create("player", { ...hero, id: "future", dataVersion: 2 }),
  ).rejects.toThrow("Inkompatibler Charakter-Datenstand");
  const backup = JSON.parse(serializeCharacters([before, before]));
  backup.characters[1].dataVersion = 2;
  expect(() => parseCharacters(JSON.stringify(backup))).toThrow(
    "Inkompatibler Charakter-Datenstand",
  );
  expect(await store.list("player")).toEqual([before]);
});
