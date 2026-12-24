/* Generates the PadhaiPlan PWA icons (PNG) with plain Node — no dependencies.
 * Usage: node tools/make-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'icons');
mkdirSync(outDir, { recursive: true });

/* ---------- tiny PNG encoder (RGBA, 8-bit) ---------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

/* ---------- drawing helpers (coords are 0..1) ---------- */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, k) => a + (b - a) * k;

function roundedBoxSdf(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - hw + r;
  const dy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

const circleSdf = (px, py, cx, cy, r) => Math.hypot(px - cx, py - cy) - r;

function segmentSdf(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy), 0, 1);
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

const COL = {
  indigo: [79, 70, 229],
  violet: [124, 58, 237],
  white: [255, 255, 255],
  line: [99, 102, 241],
  amber: [245, 158, 11]
};

function render(size) {
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;

      /* 1. Diagonal gradient background */
      const k = clamp((u * 0.45 + v * 0.75 - 0.1) / 1.0, 0, 1);
      let r = mix(COL.indigo[0], COL.violet[0], k);
      let g = mix(COL.indigo[1], COL.violet[1], k);
      let b = mix(COL.indigo[2], COL.violet[2], k);

      const over = (sdf, colRGB, strength = 1) => {
        const cov = clamp(0.5 - sdf * size, 0, 1) * strength;
        if (cov <= 0) return;
        r = mix(r, colRGB[0], cov);
        g = mix(g, colRGB[1], cov);
        b = mix(b, colRGB[2], cov);
      };

      /* 2. White notebook */
      over(roundedBoxSdf(u, v, 0.5, 0.5, 0.235, 0.285, 0.065), COL.white);

      /* 3. Three indigo lines on the notebook */
      [0.38, 0.47, 0.56].forEach((cy) => {
        over(roundedBoxSdf(u, v, 0.46, cy, 0.13, 0.021, 0.021), COL.line);
      });

      /* 4. Amber badge with a white check mark */
      over(circleSdf(u, v, 0.675, 0.675, 0.115), COL.amber);
      const check = Math.min(
        segmentSdf(u, v, 0.618, 0.678, 0.66, 0.72),
        segmentSdf(u, v, 0.66, 0.72, 0.735, 0.628)
      ) - 0.024;
      over(check, COL.white);

      const i = (y * size + x) * 4;
      rgba[i] = Math.round(clamp(r, 0, 255));
      rgba[i + 1] = Math.round(clamp(g, 0, 255));
      rgba[i + 2] = Math.round(clamp(b, 0, 255));
      rgba[i + 3] = 255;
    }
  }
  return encodePng(size, rgba);
}

const targets = [
  ['icon-512.png', 512],
  ['icon-192.png', 192],
  ['apple-touch-icon.png', 180]
];

targets.forEach(([name, size]) => {
  writeFileSync(join(outDir, name), render(size));
  console.log('wrote icons/' + name + ' (' + size + 'x' + size + ')');
});
