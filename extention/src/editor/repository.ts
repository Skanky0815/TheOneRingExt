import {
  createIndexedDbStore,
  type CharacterStore,
} from "../storage/indexedDb";
import { prepareCharacterImport } from "../storage/prepareImport";
import { serializeCharacters } from "../storage/transfer";
import { notifyCharacterChange } from "../storage/events";
import type { Character } from "../character-sheet/context/CharacterSheetContext";
import type { Portrait } from "../portraits/portrait";
import type {
  CurrentStats,
  CurrentStatsOptions,
} from "../character-sheet/helper/currentStats";
import type { EquipmentCommand } from "../character-sheet/equipment/inventory";

export const EDITOR_PLAYER = "standalone-editor";
export const EDITOR_DATABASE = "the-one-ring-editor";
export function createEditorRepository(
  store: CharacterStore = createIndexedDbStore(EDITOR_DATABASE),
) {
  const changed = <T>(value: T) => {
    notifyCharacterChange(EDITOR_PLAYER);
    return value;
  };
  return {
    list: () => store.list(EDITOR_PLAYER),
    create: async (hero: Character) =>
      changed(await store.create(EDITOR_PLAYER, { ...hero, roomId: null })),
    rename: async (id: string, name: string) => {
      if (!name.trim()) throw new Error("Bitte einen Namen eingeben.");
      return changed(
        await store.update(EDITOR_PLAYER, id, { name: name.trim() }),
      );
    },
    portrait: async (id: string, portrait: Portrait | null) =>
      changed(await store.update(EDITOR_PLAYER, id, { portrait })),
    remove: async (id: string) =>
      changed(await store.remove(EDITOR_PLAYER, id, "editor-no-room")),
    resources: async (
      id: string,
      patch: Partial<CurrentStats>,
      options?: CurrentStatsOptions,
    ) =>
      changed(
        await store.updateCurrentStats(EDITOR_PLAYER, id, patch, options),
      ),
    equipment: async (id: string, command: EquipmentCommand) =>
      changed(await store.changeEquipment(EDITOR_PLAYER, id, command)),
    importJSON: async (json: string) => {
      const heroes = await prepareCharacterImport(json);
      return changed(await store.importCopies(EDITOR_PLAYER, heroes));
    },
    exportJSON: async (id?: string) => {
      const heroes = (await store.list(EDITOR_PLAYER)).filter(
        (hero) => !id || hero.id === id,
      );
      if (!heroes.length)
        throw new Error("Keine Helden für den Export vorhanden.");
      return serializeCharacters(heroes);
    },
  };
}
export type EditorRepository = ReturnType<typeof createEditorRepository>;
