import type { Character } from "../character-sheet/context/CharacterSheetContext";
import { validateCharacter } from "./validation";

export interface CharacterStore {
  list(playerId: string): Promise<Character[]>;
  create(playerId: string, character: Character): Promise<Character>;
  update(
    playerId: string,
    id: string,
    update: Partial<Character>,
  ): Promise<Character>;
  remove(playerId: string, id: string, roomId: string): Promise<void>;
  select(playerId: string, id: string, roomId: string): Promise<void>;
  importCopies(playerId: string, characters: Character[]): Promise<number>;
}
type Row = { playerId: string; character: Character };

function storageError(error: DOMException | null): Error {
  return new Error(
    error?.name === "QuotaExceededError"
      ? "Der lokale Speicher ist voll. Bitte eine JSON-Sicherung exportieren und Speicher freigeben."
      : "Der lokale Charakterspeicher konnte nicht gelesen oder geschrieben werden.",
  );
}

export function createIndexedDbStore(
  databaseName = "the-one-ring-characters",
): CharacterStore {
  function open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB ist in diesem Browser nicht verfügbar."));
        return;
      }
      let blocked = false;
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("characters", {
          keyPath: ["playerId", "character.id"],
        });
        store.createIndex("playerId", "playerId");
      };
      request.onblocked = () => {
        blocked = true;
        reject(
          new Error(
            "Der lokale Speicher ist durch ein anderes Fenster blockiert. Bitte alte Fenster schließen und erneut versuchen.",
          ),
        );
      };
      request.onerror = () => reject(storageError(request.error));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        if (blocked) db.close();
        else resolve(db);
      };
    });
  }
  async function transaction<T>(
    mode: IDBTransactionMode,
    action: (
      store: IDBObjectStore,
      setResult: (value: T) => void,
      fail: (message: string) => void,
    ) => void,
  ): Promise<T> {
    const db = await open();
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction("characters", mode);
        let result: T;
        let message: string | undefined;
        tx.oncomplete = () => resolve(result);
        tx.onabort = () =>
          reject(message ? new Error(message) : storageError(tx.error));
        tx.onerror = () => {
          /* onabort meldet den endgültigen Transaktionsfehler. */
        };
        try {
          action(
            tx.objectStore("characters"),
            (value) => {
              result = value;
            },
            (reason) => {
              message = reason;
              tx.abort();
            },
          );
        } catch (error) {
          tx.abort();
          reject(error);
        }
      });
    } finally {
      db.close();
    }
  }
  function checkPlayer(playerId: string) {
    if (!playerId) throw new Error("Keine Spieler-ID verfügbar.");
  }
  return {
    async list(playerId) {
      checkPlayer(playerId);
      return transaction("readonly", (store, done) => {
        const request = store.index("playerId").getAll(playerId);
        request.onsuccess = () =>
          done((request.result as Row[]).map((row) => row.character));
      });
    },
    async create(playerId, value) {
      checkPlayer(playerId);
      const character = validateCharacter(value);
      return transaction("readwrite", (store, done) => {
        store.add({ playerId, character });
        done(character);
      });
    },
    async update(playerId, id, update) {
      checkPlayer(playerId);
      return transaction("readwrite", (store, done, fail) => {
        const request = store.get([playerId, id]);
        request.onsuccess = () => {
          const row = request.result as Row | undefined;
          if (!row) {
            fail("Charakter nicht gefunden.");
            return;
          }
          try {
            const character = validateCharacter({
              ...row.character,
              ...update,
              id,
              roomId: row.character.roomId,
            });
            store.put({ playerId, character });
            done(character);
          } catch (error) {
            fail(
              error instanceof Error
                ? error.message
                : "Ungültige Charakterdaten.",
            );
          }
        };
      });
    },
    async remove(playerId, id, roomId) {
      checkPlayer(playerId);
      return transaction("readwrite", (store, done, fail) => {
        const request = store.get([playerId, id]);
        request.onsuccess = () => {
          const row = request.result as Row | undefined;
          if (!row) {
            fail("Charakter nicht gefunden.");
            return;
          }
          if (row.character.roomId === roomId) {
            fail("Du kannst nicht deinen aktiven Charakter löschen.");
            return;
          }
          store.delete([playerId, id]);
          done();
        };
      });
    },
    async select(playerId, id, roomId) {
      checkPlayer(playerId);
      if (!roomId) throw new Error("Kein Spielraum verfügbar.");
      return transaction("readwrite", (store, done, fail) => {
        const request = store.index("playerId").getAll(playerId);
        request.onsuccess = () => {
          const rows = request.result as Row[];
          if (!rows.some((row) => row.character.id === id)) {
            fail("Charakter nicht gefunden.");
            return;
          }
          for (const row of rows) {
            if (row.character.id === id || row.character.roomId === roomId) {
              store.put({
                playerId,
                character: {
                  ...row.character,
                  roomId: row.character.id === id ? roomId : null,
                },
              });
            }
          }
          done();
        };
      });
    },
    async importCopies(playerId, values) {
      checkPlayer(playerId);
      const characters = values.map((value) => ({
        ...validateCharacter(value),
        id: crypto.randomUUID(),
        roomId: null,
      }));
      return transaction("readwrite", (store, done) => {
        for (const character of characters) store.add({ playerId, character });
        done(characters.length);
      });
    },
  };
}
