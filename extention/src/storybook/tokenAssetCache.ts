import type { ImageContent } from "@owlbear-rodeo/sdk";
const images = new Map<string, ImageContent>();
export async function tokenAssetCache(
  key: string,
  image?: ImageContent | null,
) {
  if (image === null) images.delete(key);
  if (image) images.set(key, structuredClone(image));
  return images.get(key);
}
export function resetTokenAssets() {
  images.clear();
}
