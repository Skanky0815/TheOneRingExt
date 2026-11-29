// Reproducible, dependency-free RGBA fallback icon for Owlbear's raster renderer.
import { deflateSync } from "node:zlib";
import { writeFile } from "node:fs/promises";
const size = 256,
  samples = 4;
const rows = Buffer.alloc(size * (size * 4 + 1));
for (let y = 0; y < size; y++)
  for (let x = 0; x < size; x++) {
    const sum = [0, 0, 0];
    let alpha = 0;
    for (let sy = 0; sy < samples; sy++)
      for (let sx = 0; sx < samples; sx++) {
        const px = x + (sx + 0.5) / samples,
          py = y + (sy + 0.5) / samples;
        const radius = Math.hypot(px - 128, py - 128);
        if (radius > 128) continue;
        let color = radius > 124 ? [174, 141, 85] : [47, 82, 51];
        const head = Math.hypot(px - 128, py - 91) <= 35;
        const shoulders = py <= 194 && Math.hypot(px - 128, py - 194) <= 70;
        const body = py > 194 && py <= 206 && px >= 58 && px <= 198;
        if (head || shoulders || body) color = [236, 225, 184];
        color.forEach((value, i) => {
          sum[i] += value;
        });
        alpha++;
      }
    const offset = y * (size * 4 + 1) + 1 + x * 4;
    sum.forEach((value, i) => {
      rows[offset + i] = alpha ? Math.round(value / alpha) : 0;
    });
    rows[offset + 3] = Math.round((alpha / (samples * samples)) * 255);
  }
function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  const length = Buffer.alloc(4),
    crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  crc.writeUInt32BE(crc32(bytes));
  return Buffer.concat([length, bytes, crc]);
}
const header = Buffer.alloc(13);
header.writeUInt32BE(size);
header.writeUInt32BE(size, 4);
header[8] = 8;
header[9] = 6;
await writeFile(
  new URL("../public/token.png", import.meta.url),
  Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]),
);
