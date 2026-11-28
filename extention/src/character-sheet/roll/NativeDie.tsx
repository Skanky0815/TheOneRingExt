import { Box, Typography } from "@mui/material";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadDiceSymbols, type DiceSymbols } from "./diceSymbols";
import type { FeatFace } from "./evaluateRoll";
import {
  alignToFace,
  center,
  cross,
  DICE_MESHES,
  dot,
  rotatePoint,
  unit,
  type Vec3,
} from "./diceGeometry";

const faceLabel = (value: FeatFace, kind: "d6" | "d12") =>
  value === "eye"
    ? "Auge"
    : value === "gandalf"
      ? "Gandalf"
      : value === 6 && kind === "d6"
        ? "6 · Erfolgszeichen"
        : String(value);

function paint(
  ctx: CanvasRenderingContext2D,
  kind: "d6" | "d12",
  value: FeatFace,
  angle: number,
  symbols: DiceSymbols,
) {
  const mesh = DICE_MESHES[kind];
  const index = value === "eye" ? 10 : value === "gandalf" ? 11 : value - 1;
  const vertices = alignToFace(mesh, index).map((p) => rotatePoint(p, angle));
  const project = ([x, y, z]: Vec3) => [
    80 + (x * 65) / (1 - z / 5),
    80 - (y * 65) / (1 - z / 5),
  ];
  ctx.clearRect(0, 0, 160, 160);
  const faces = mesh.faces
    .map((indices, i) => {
      const points = indices.map((j) => vertices[j]),
        c = center(points);
      const diff = (a: Vec3, b: Vec3) => a.map((n, j) => n - b[j]) as Vec3;
      const normal = unit(
        cross(diff(points[1], points[0]), diff(points[2], points[0])),
      );
      return { points, c, normal, i };
    })
    .filter(({ normal, c }) => dot(normal, [-c[0], -c[1], 5 - c[2]]) > 0)
    .sort((a, b) => a.c[2] - b.c[2]);
  for (const { points, c, normal, i } of faces) {
    const light = 0.72 + 0.26 * Math.max(0, dot(normal, unit([-0.5, 0.8, 1])));
    ctx.beginPath();
    points
      .map(project)
      .forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle =
      kind === "d12"
        ? `rgb(${Math.round(216 * light)},${Math.round(174 * light)},${Math.round(92 * light)})`
        : `rgb(${Math.round(249 * light)},${Math.round(238 * light)},${Math.round(205 * light)})`;
    ctx.fill();
    ctx.strokeStyle = "#5d3424";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Stark verkürzte Seitenflächen nicht mit unlesbaren Zeichen übermalen.
    if (normal[2] < 0.48) continue;
    ctx.save();
    ctx.clip();
    const [x, y] = project(c),
      face = i + 1;
    ctx.fillStyle = "#4e201a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 23px Georgia, serif";
    if (kind === "d12" && face === 11) {
      ctx.drawImage(symbols.eye, x - 18, y - 20, 36, 40);
    } else if (kind === "d12" && face === 12) {
      ctx.drawImage(symbols.gandalf, x - 18, y - 20, 36, 40);
    } else if (kind === "d6" && face === 6) {
      ctx.fillText("6", x - 5, y);
      ctx.drawImage(symbols.success, x + 3, y - 16, 16, 18);
    } else {
      const label = String(face);
      if (kind === "d6" && face <= 3) {
        ctx.lineWidth = 0.9;
        ctx.strokeText(label, x, y);
      } else ctx.fillText(label, x, y);
    }
    ctx.restore();
  }
}

/** Software-3D-Projektion: gleicher Ergebnisdatensatz, keine zweite Zufallsziehung. */
export default function NativeDie({
  kind,
  value,
  animate,
  discarded = false,
  ignored = false,
}: {
  kind: "d6" | "d12";
  value: FeatFace;
  animate: boolean;
  discarded?: boolean;
  ignored?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [supported, setSupported] = useState(true);
  const attach = useCallback((node: HTMLCanvasElement | null) => {
    canvas.current = node;
    if (node) {
      try {
        setSupported(Boolean(node.getContext("2d")));
      } catch {
        setSupported(false);
      }
    }
  }, []);
  useEffect(() => {
    if (!supported) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    let frame = 0;
    let active = true;
    void loadDiceSymbols()
      .then((symbols) => {
        if (!active) return;
        const start = performance.now();
        const draw = (now: number) => {
          const progress = animate ? Math.min(1, (now - start) / 950) : 1;
          try {
            paint(
              ctx,
              kind,
              value,
              Math.pow(1 - progress, 3) * Math.PI * 5,
              symbols,
            );
          } catch {
            setSupported(false);
            return;
          }
          if (progress < 1) frame = requestAnimationFrame(draw);
        };
        draw(start);
      })
      .catch(() => {
        if (active) setSupported(false);
      });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, [kind, value, animate, supported]);
  return (
    <Box
      component="figure"
      aria-label={`${kind === "d12" ? "W12" : "W6"}: ${faceLabel(value, kind)}${discarded ? " · verworfen" : ""}${ignored ? " · zählt 0" : ""}`}
      sx={{
        m: 0,
        minWidth: 0,
        textAlign: "center",
        opacity: discarded || ignored ? 0.45 : 1,
      }}
    >
      {supported && (
        <Box
          component="canvas"
          ref={attach}
          width={320}
          height={320}
          aria-hidden="true"
          sx={{
            display: "block",
            width: "100%",
            maxWidth: 160,
            mx: "auto",
            aspectRatio: "1",
          }}
        />
      )}
      <Typography component="figcaption" variant="body2">
        {faceLabel(value, kind)}
        {discarded ? " · verworfen" : ""}
        {ignored ? " · zählt 0" : ""}
      </Typography>
    </Box>
  );
}
