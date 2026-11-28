import type { ImageContent } from "@owlbear-rodeo/sdk";

/** Device-local Owlbear asset references; never part of portable hero backups. */
export async function tokenAssetCache(
  key: string,
  image?: ImageContent | null,
): Promise<ImageContent | undefined> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open("the-one-ring-token-assets", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("images");
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
    request.onerror = () =>
      reject(new Error("Token-Bildzuordnung konnte nicht geöffnet werden."));
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Token-Bildzuordnung ist blockiert."));
    };
  });
  db.onversionchange = () => db.close();
  try {
    return await new Promise<ImageContent | undefined>((resolve, reject) => {
      const tx = db.transaction(
        "images",
        image !== undefined ? "readwrite" : "readonly",
      );
      const store = tx.objectStore("images");
      let value: ImageContent | undefined;
      const request =
        image === null
          ? store.delete(key)
          : image
            ? store.put(image, key)
            : store.get(key);
      request.onsuccess = () => {
        value = image === null ? undefined : (image ?? request.result);
      };
      tx.oncomplete = () => resolve(value);
      tx.onabort = () =>
        reject(
          new Error("Token-Bildzuordnung konnte nicht gespeichert werden."),
        );
      tx.onerror = () => {};
    });
  } finally {
    db.close();
  }
}
