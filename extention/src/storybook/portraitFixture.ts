import {
  PORTRAIT_LIBRARY,
  loadLibraryPortrait,
  type PortraitGender,
} from "../portraits/library";
import { roundPortrait } from "../portraits/portrait";

/** Reale Sammlung verwenden, mit demselben runden PNG-Zuschnitt wie im Produkt. */
export async function libraryPortrait(
  culture: string,
  calling: string,
  gender: PortraitGender = "männlich",
) {
  const entry = PORTRAIT_LIBRARY.find(
    (portrait) =>
      portrait.culture === culture &&
      portrait.calling === calling &&
      portrait.gender === gender,
  );
  if (!entry)
    throw new Error(
      `Kein Beispielporträt für ${culture} / ${calling} / ${gender}.`,
    );
  return roundPortrait(await loadLibraryPortrait(entry));
}

/** A deliberately rectangular source to verify central cropping and circular alpha. */
export async function portraitFile(color = "#427653") {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 200;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 400, 200);
  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((blob) => resolve(blob!), "image/png"),
  );
  return new File([blob], "portraet.png", { type: "image/png" });
}
