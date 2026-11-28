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
