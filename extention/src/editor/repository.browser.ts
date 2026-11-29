import { afterEach, describe, expect, it } from "vitest";
import { createIndexedDbStore } from "../storage/indexedDb";
import { character } from "../storybook/fixtures";
import { createEditorRepository, EDITOR_PLAYER } from "./repository";
import { parseCharacters } from "../storage/transfer";

const databases: string[] = [];
function source() {
  const name = `tor-editor-test-${crypto.randomUUID()}`;
  databases.push(name);
  return createIndexedDbStore(name);
}
afterEach(async () => {
  for (const name of databases.splice(0))
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () =>
        reject(new Error("Testdatenbank ist noch geöffnet."));
    });
});
describe("Eigenständiger Editor mit echter IndexedDB", () => {
  it("trennt Editor und Owlbear, erhält Inventar/Ressourcen und importiert neue Kopien ohne Raum", async () => {
    const editorSource = source(),
      owlbearSource = source();
    const editor = createEditorRepository(editorSource);
    await owlbearSource.create(EDITOR_PLAYER, character);
    await editor.create(character);
    await Promise.all([
      editor.resources(character.id, { hope: 2, endurance: 4, wounded: true }),
      editor.equipment(character.id, {
        type: "add",
        id: "new-sword",
        kind: "Weapon",
        name: "Schwert",
      }),
      editor.rename(character.id, "Editorheld"),
    ]);
    const [saved] = await createEditorRepository(editorSource).list();
    expect(saved.roomId).toBeNull();
    expect(saved.name).toBe("Editorheld");
    expect(saved.sheet.currentStats).toMatchObject({
      hope: 2,
      endurance: 4,
      wounded: true,
    });
    expect(
      saved.sheet.inventory?.items.some((item) => item.id === "new-sword"),
    ).toBe(true);
    const json = await editor.exportJSON(character.id);
    expect(parseCharacters(json)[0]).toEqual(saved);
    expect(await editor.importJSON(json)).toBe(1);
    const heroes = await editor.list();
    expect(heroes).toHaveLength(2);
    const copy = heroes.find((hero) => hero.id !== saved.id)!;
    expect(copy.sheet).toEqual(saved.sheet);
    expect(copy.roomId).toBeNull();
    await editor.remove(saved.id);
    expect(await editor.list()).toEqual([copy]);
    expect(await owlbearSource.list(EDITOR_PLAYER)).toEqual([character]);
  });
  it("schreibt bei ungültiger Teilmenge keine Teilimporte und akzeptiert ältere Sicherungen", async () => {
    const editor = createEditorRepository(source());
    await editor.create(character);
    const original = await editor.list();
    const backup = JSON.parse(await editor.exportJSON());
    backup.characters.push({ ...backup.characters[0], name: null });
    await expect(editor.importJSON(JSON.stringify(backup))).rejects.toThrow();
    expect(await editor.list()).toEqual(original);
    for (const version of [1, 2, 3]) {
      const legacy = JSON.parse(await editor.exportJSON(character.id));
      legacy.version = version;
      expect(await editor.importJSON(JSON.stringify(legacy))).toBe(1);
    }
    expect(await editor.list()).toHaveLength(4);
  });
  it("meldet Speicherfehler und exportiert nicht stillschweigend einen fehlenden Helden", async () => {
    const editor = createEditorRepository(source());
    await expect(editor.exportJSON("missing")).rejects.toThrow("Keine Helden");
    await expect(editor.rename("missing", "Name")).rejects.toThrow();
    await expect(editor.rename("missing", " ")).rejects.toThrow("Namen");
  });
});
