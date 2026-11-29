import OBR, { buildImageUpload } from "@owlbear-rodeo/sdk";
import { getPlayerScope } from "../libs/playerScope";
import { portraitBlob, roundPortrait, type Portrait } from "./portrait";
import { checkSharedPortrait } from "./sharedPortrait";
import { tokenAssetCache } from "./tokenAssetCache";

async function assetIdentity(portrait: Portrait) {
  const scope = getPlayerScope();
  const rounded = await roundPortrait(portraitBlob(portrait));
  const bytes = await portraitBlob(rounded).arrayBuffer();
  const digest = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  const guard = () => {
    if (
      !OBR.isReady ||
      OBR.player.id !== scope.playerId ||
      OBR.room.id !== scope.roomId
    )
      throw new Error(
        "Owlbear-Kontext geändert. Bitte die Porträtaktion erneut starten.",
      );
  };
  guard();
  return {
    key: `${scope.playerId}:${digest}`,
    name: `TOR-Portraet-${digest.slice(0, 24)}`,
    bytes,
    guard,
  };
}

/** Only open the upload. Its acknowledgement is not proof that the image was saved. */
export async function uploadPortraitAsset(portrait: Portrait) {
  const { name, bytes, guard } = await assetIdentity(portrait);
  await OBR.assets.uploadImages(
    [
      buildImageUpload(new File([bytes], `${name}.png`, { type: "image/png" }))
        .name(name)
        .build(),
    ],
    "CHARACTER",
  );
  guard();
}

/** Explicit user action, after completing the upload, avoids competing Owlbear dialogs. */
export async function linkPortraitAsset(portrait: Portrait) {
  const { key, name, guard } = await assetIdentity(portrait);
  const images = await OBR.assets.downloadImages(false, name, "CHARACTER");
  guard();
  if (!images[0]?.image)
    throw new Error(
      "Die Owlbear-Bildauswahl wurde abgebrochen. Das lokale Porträt bleibt erhalten.",
    );
  const image = await checkSharedPortrait(images[0].image);
  guard();
  await tokenAssetCache(key, image);
}

/** Check the persistent link without opening any Owlbear dialog. */
export async function findPortraitAsset(portrait: Portrait) {
  const { key, guard } = await assetIdentity(portrait);
  const cached = await tokenAssetCache(key);
  guard();
  if (!cached) return undefined;
  try {
    return await checkSharedPortrait(cached);
  } catch (error) {
    await tokenAssetCache(key, null);
    throw error;
  }
}

/** Selecting a hero never opens upload or asset pickers. */
export async function getPortraitAsset(portrait: Portrait) {
  const image = await findPortraitAsset(portrait);
  if (!image)
    throw new Error(
      "Bitte beim Porträt zuerst in Owlbear speichern und anschließend über „Tokenbild auswählen“ verknüpfen.",
    );
  return image;
}
