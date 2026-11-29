import type { ImageContent } from "@owlbear-rodeo/sdk";

/** Validate the fetched raster, not the editable asset name or picker metadata. */
export async function checkSharedPortrait(
  image: ImageContent,
): Promise<ImageContent> {
  if (typeof image?.url !== "string" || !image.url.startsWith("https://"))
    throw new Error(
      "Das gewählte Bild hat keine gemeinsam erreichbare HTTPS-Adresse. Bitte das runde Porträt in der Owlbear-Bildbibliothek speichern und dort auswählen.",
    );
  let blob: Blob;
  try {
    const response = await fetch(image.url, {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error();
    blob = await response.blob();
  } catch {
    throw new Error(
      "Das Owlbear-Tokenbild ist nicht erreichbar. Bitte das gespeicherte Porträt erneut in der Bildbibliothek auswählen.",
    );
  }
  if (blob.size > 5 * 1024 * 1024)
    throw new Error("Das ausgewählte Tokenbild ist größer als 5 MB.");
  const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const isPNG = [137, 80, 78, 71, 13, 10, 26, 10].every(
    (value, index) => bytes[index] === value,
  );
  const isWebP =
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  const mime = isPNG ? "image/png" : isWebP ? "image/webp" : null;
  if (!mime)
    throw new Error(
      "Bitte das vorbereitete runde PNG aus der Owlbear-Bildbibliothek wählen. SVG und JPEG können hier nicht als transparenter Token verwendet werden.",
    );
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(new Blob([blob], { type: mime }));
  } catch {
    throw new Error("Das ausgewählte Tokenbild konnte nicht gelesen werden.");
  }
  try {
    if (bitmap.width !== 256 || bitmap.height !== 256)
      throw new Error(
        `Das gewählte Bild hat ${bitmap.width} × ${bitmap.height} Pixel. Bitte das vorbereitete Porträt mit 256 × 256 Pixeln auswählen.`,
      );
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Die Bildprüfung ist nicht verfügbar.");
    ctx.drawImage(bitmap, 0, 0);
    for (const [x, y] of [
      [0, 0],
      [255, 0],
      [0, 255],
      [255, 255],
    ])
      if (ctx.getImageData(x, y, 1, 1).data[3] !== 0)
        throw new Error(
          "Das gewählte Bild hat keine transparenten Ecken. Bitte das vorbereitete runde Porträt auswählen.",
        );
    return {
      url: image.url,
      width: bitmap.width,
      height: bitmap.height,
      mime,
    };
  } finally {
    bitmap.close();
  }
}
