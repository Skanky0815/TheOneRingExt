import type { DiceSymbols } from "./diceSymbols";

/** Own vector artwork inspired by the pale/red official TOR 2e dice.
 * No publisher photographs, fonts or textures are embedded. */
export function paintDieFace(
  ctx: CanvasRenderingContext2D,
  kind: "d6" | "d12",
  face: number,
  symbols: DiceSymbols,
) {
  ctx.fillStyle = "#f9f1d9";
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = ctx.fillStyle = "#811c25";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Restrained decorative frame, drawn in project code.
  const sides = kind === "d12" ? 5 : 4;
  const radius = 110;
  const start = 0;
  ctx.beginPath();
  for (let i = 0; i <= sides; i++) {
    const angle = start + ((i % sides) * Math.PI * 2) / sides;
    const x = 128 + Math.cos(angle) * radius,
      y = 128 + Math.sin(angle) * radius;
    if (!i) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  if (kind === "d12" && face === 11) {
    ctx.drawImage(symbols.eye, 55, 48, 146, 160);
  } else if (kind === "d12" && face === 12) {
    ctx.drawImage(symbols.gandalf, 56, 50, 144, 156);
  } else {
    ctx.font = `bold ${face === 10 ? 96 : 111}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const y = 134;
    const x = kind === "d6" && face === 6 ? 106 : 128;
    if (kind === "d6" && face <= 3) {
      ctx.lineWidth = 2.5;
      ctx.strokeText(String(face), x, y);
    } else ctx.fillText(String(face), x, y);
    if (kind === "d6" && face === 6) {
      ctx.drawImage(symbols.success, 144, 77, 52, 58);
    }
    if (kind === "d12" && (face === 6 || face === 9)) {
      ctx.beginPath();
      ctx.moveTo(108, 187);
      ctx.lineTo(148, 187);
      ctx.stroke();
    }
  }
}
