export const PORTRAIT_SIZE = 256;
export const MAX_PORTRAIT_FILE_BYTES = 5 * 1024 * 1024;
export const MAX_PORTRAIT_URL_LENGTH = 400_000;
export type Portrait = { dataUrl: string };

/** Storage accepts bounded PNG data, never scripts, remote or device-local URLs. */
export function validatePortrait(value: unknown): Portrait | null {
  if (value == null) return null;
  if (typeof value !== "object" || Array.isArray(value))
    throw new Error("Ungültiges Porträt.");
  const dataUrl = (value as Record<string, unknown>).dataUrl;
  if (
    typeof dataUrl !== "string" ||
    dataUrl.length > MAX_PORTRAIT_URL_LENGTH ||
    !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(dataUrl)
  )
    throw new Error("Ungültiges Porträt: ein eingebettetes PNG wird benötigt.");
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = Uint8Array.from(atob(dataUrl.slice(22)), (char) =>
      char.charCodeAt(0),
    );
  } catch {
    throw new Error("Ungültiges Porträt: beschädigte PNG-Daten.");
  }
  const view = new DataView(bytes.buffer);
  if (
    bytes.length < 45 ||
    view.getUint32(0) !== 0x89504e47 ||
    view.getUint32(4) !== 0x0d0a1a0a ||
    view.getUint32(12) !== 0x49484452 ||
    view.getUint32(16) !== PORTRAIT_SIZE ||
    view.getUint32(20) !== PORTRAIT_SIZE
  )
    throw new Error("Ungültiges Porträt: PNG mit 256 × 256 Pixeln erwartet.");
  return { dataUrl };
}

/** Always rasterize and apply the circular mask, including imported portraits. */
export async function roundPortrait(blob: Blob): Promise<Portrait> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(blob.type))
    throw new Error("Bitte ein PNG-, JPEG- oder WebP-Bild wählen.");
  if (!blob.size || blob.size > MAX_PORTRAIT_FILE_BYTES)
    throw new Error(
      "Das Bild darf höchstens 5 MB groß sein und nicht leer sein.",
    );
  const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const png =
    header[0] === 137 &&
    header[1] === 80 &&
    header[2] === 78 &&
    header[3] === 71;
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
  const webp =
    String.fromCharCode(...header.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...header.slice(8, 12)) === "WEBP";
  if (
    !(
      (blob.type === "image/png" && png) ||
      (blob.type === "image/jpeg" && jpeg) ||
      (blob.type === "image/webp" && webp)
    )
  )
    throw new Error("Dateityp und Bildinhalt stimmen nicht überein.");
  let image: ImageBitmap;
  try {
    image = await createImageBitmap(blob);
  } catch {
    throw new Error("Das Bild konnte nicht gelesen werden.");
  }
  try {
    if (
      !image.width ||
      !image.height ||
      image.width > 8192 ||
      image.height > 8192 ||
      image.width * image.height > 20_000_000
    )
      throw new Error(
        "Das Bild ist zu groß (höchstens 8192 Pixel je Seite und 20 Megapixel).",
      );
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = PORTRAIT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Bildverarbeitung ist nicht verfügbar.");
    ctx.beginPath();
    ctx.arc(128, 128, 128, 0, Math.PI * 2);
    ctx.clip();
    const side = Math.min(image.width, image.height);
    ctx.drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      256,
      256,
    );
    return validatePortrait({ dataUrl: canvas.toDataURL("image/png") })!;
  } finally {
    image.close();
  }
}
export function portraitBlob(portrait: Portrait): Blob {
  const value = validatePortrait(portrait)!;
  const bytes = Uint8Array.from(atob(value.dataUrl.slice(22)), (char) =>
    char.charCodeAt(0),
  );
  return new Blob([bytes], { type: "image/png" });
}
