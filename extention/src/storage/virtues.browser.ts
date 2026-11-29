import { afterEach, expect, it } from "vitest";
import { createIndexedDbStore } from "./indexedDb";
import { character } from "../storybook/fixtures";
import { applyInitialVirtue } from "../character-creation/helper/applyInitialVirtue";
import { initialCurrentStats } from "../character-sheet/helper/currentStats";
import { parseCharacters, serializeCharacters } from "./transfer";
const databases: string[] = [];
afterEach(async () => {
  for (const name of databases.splice(0))
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Datenbank blieb geöffnet"));
    });
});
it("erhält den Vorteil bei Neuladen, parallelen Ressourcenänderungen und JSON-Kopien", async () => {
  const name = `tor-virtues-${crypto.randomUUID()}`;
  databases.push(name);
  const store = createIndexedDbStore(name);
  const sheet = applyInitialVirtue(character.sheet, { id: "confidence" });
  const hero = {
    ...character,
    sheet: { ...sheet, currentStats: initialCurrentStats(sheet) },
  };
  await store.create("player", hero);
  await Promise.all([
    store.updateCurrentStats("player", hero.id, { hope: 3 }),
    store.changeEquipment("player", hero.id, {
      type: "add",
      kind: "Weapon",
      id: "short",
      name: "Kurzschwert",
    }),
  ]);
  const [saved] = await createIndexedDbStore(name).list("player");
  expect(saved.dataVersion).toBe(1);
  expect(saved.sheet.initialVirtue).toEqual({ id: "confidence" });
  expect(saved.sheet.hope).toBe(character.sheet.hope + 2);
  expect(saved.sheet.currentStats.hope).toBe(3);
  const copies = parseCharacters(serializeCharacters([saved]));
  expect(copies[0].dataVersion).toBe(1);
  const imported = await store.importCopies("player", copies);
  const all = await store.list("player");
  expect(imported).toBe(1);
  expect(all).toHaveLength(2);
  expect(
    all.every(
      (entry) =>
        entry.sheet.hope === saved.sheet.hope &&
        entry.sheet.initialVirtue?.id === "confidence" &&
        entry.sheet.currentStats.hope === 3,
    ),
  ).toBe(true);
});
