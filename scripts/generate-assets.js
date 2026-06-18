/**
 * Generates Expo app assets (icon, splash, adaptive-icon, favicon)
 * Uses only Node.js built-ins — no extra packages needed.
 *
 * Icon design:
 *   - Emerald green background (#10b981)
 *   - White rounded square inset (card)
 *   - Emerald house silhouette on the card
 */

const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

// ── CRC32 ────────────────────────────────────────────────────────────────────
const CRC = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC[n] = c;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function u32be(n) { const b = Buffer.alloc(4); b.writeUInt32BE(n, 0); return b; }
function pngChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  return Buffer.concat([u32be(data.length), t, data, u32be(crc32(Buffer.concat([t, data])))]);
}

// ── Pixel canvas ─────────────────────────────────────────────────────────────
function Canvas(w, h) {
  this.w = w; this.h = h;
  this.data = new Uint8Array(w * h * 4); // RGBA
}
Canvas.prototype.set = function (x, y, r, g, b, a = 255) {
  if (x < 0 || x >= this.w || y < 0 || y >= this.h) return;
  const i = (y * this.w + x) * 4;
  // blend over existing pixel (alpha compositing)
  const ao = a / 255;
  const ai = this.data[i + 3] / 255;
  const ao2 = ao + ai * (1 - ao);
  if (ao2 === 0) return;
  this.data[i]     = Math.round((r * ao + this.data[i]     * ai * (1 - ao)) / ao2);
  this.data[i + 1] = Math.round((g * ao + this.data[i + 1] * ai * (1 - ao)) / ao2);
  this.data[i + 2] = Math.round((b * ao + this.data[i + 2] * ai * (1 - ao)) / ao2);
  this.data[i + 3] = Math.round(ao2 * 255);
};
Canvas.prototype.fill = function (r, g, b, a = 255) {
  for (let y = 0; y < this.h; y++)
    for (let x = 0; x < this.w; x++)
      this.set(x, y, r, g, b, a);
};
Canvas.prototype.rect = function (x0, y0, w, h, r, g, b, a = 255) {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      this.set(x, y, r, g, b, a);
};
Canvas.prototype.roundRect = function (x0, y0, w, h, radius, r, g, b, a = 255) {
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const cx = x - x0, cy = y - y0;
      const inCorner =
        (cx < radius && cy < radius && (cx - radius) ** 2 + (cy - radius) ** 2 > radius ** 2) ||
        (cx >= w - radius && cy < radius && (cx - (w - radius)) ** 2 + (cy - radius) ** 2 > radius ** 2) ||
        (cx < radius && cy >= h - radius && (cx - radius) ** 2 + (cy - (h - radius)) ** 2 > radius ** 2) ||
        (cx >= w - radius && cy >= h - radius && (cx - (w - radius)) ** 2 + (cy - (h - radius)) ** 2 > radius ** 2);
      if (!inCorner) this.set(x, y, r, g, b, a);
    }
  }
};
Canvas.prototype.circle = function (cx, cy, radius, r, g, b, a = 255) {
  for (let y = cy - radius; y <= cy + radius; y++)
    for (let x = cx - radius; x <= cx + radius; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2)
        this.set(x, y, r, g, b, a);
};
Canvas.prototype.polygon = function (points, r, g, b, a = 255) {
  // Scanline fill
  const minY = Math.floor(Math.min(...points.map(p => p[1])));
  const maxY = Math.ceil(Math.max(...points.map(p => p[1])));
  for (let y = minY; y <= maxY; y++) {
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) {
        xs.push(x1 + (y - y1) * (x2 - x1) / (y2 - y1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i += 2)
      for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++)
        this.set(x, y, r, g, b, a);
  }
};
Canvas.prototype.toPNG = function () {
  const { w, h, data } = this;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = pngChunk('IHDR', Buffer.concat([u32be(w), u32be(h), Buffer.from([8, 2, 0, 0, 0])]));
  // Convert RGBA→RGB with filter byte 0
  const rows = [];
  for (let y = 0; y < h; y++) {
    const row = Buffer.alloc(1 + w * 3);
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      row[1 + x * 3]     = data[i];
      row[2 + x * 3]     = data[i + 1];
      row[3 + x * 3]     = data[i + 2];
    }
    rows.push(row);
  }
  const idat = pngChunk('IDAT', zlib.deflateSync(Buffer.concat(rows), { level: 9 }));
  const iend = pngChunk('IEND', Buffer.alloc(0));
  return Buffer.concat([sig, ihdr, idat, iend]);
};

// ── Design constants ──────────────────────────────────────────────────────────
// Emerald palette
const E_R = 16, E_G = 185, E_B = 129;    // #10b981 primary
const ED_R = 5, ED_G = 150, ED_B = 105;  // #059669 dark
const W_R = 255, W_G = 255, W_B = 255;   // white

// ── Draw icon (1024×1024) ────────────────────────────────────────────────────
function drawIcon(size) {
  const c = new Canvas(size, size);
  const s = size / 1024; // scale factor

  // Background gradient (simulate with bands)
  for (let y = 0; y < size; y++) {
    const t = y / size;
    const r = Math.round(E_R + (ED_R - E_R) * t);
    const g = Math.round(E_G + (ED_G - E_G) * t);
    const b = Math.round(E_B + (ED_B - E_B) * t);
    for (let x = 0; x < size; x++) c.set(x, y, r, g, b);
  }

  // White rounded card in center
  const pad = Math.round(180 * s);
  const cardR = Math.round(120 * s);
  c.roundRect(pad, pad, size - pad * 2, size - pad * 2, cardR, W_R, W_G, W_B);

  // Emerald house silhouette
  const cx = size / 2;
  const roofTop = Math.round(310 * s);
  const roofMid = Math.round(490 * s);
  const bodyTop = Math.round(470 * s);
  const bodyBot = Math.round(720 * s);
  const wallL = Math.round(290 * s);
  const wallR = Math.round(730 * s);
  const roofL = Math.round(230 * s);
  const roofR = Math.round(790 * s);
  const doorW = Math.round(120 * s);
  const doorH = Math.round(160 * s);
  const doorT = Math.round(560 * s);

  // Roof triangle
  c.polygon([
    [cx, roofTop],
    [roofR, roofMid],
    [roofL, roofMid],
  ], E_R, E_G, E_B);

  // House body
  c.rect(wallL, bodyTop, wallR - wallL, bodyBot - bodyTop, E_R, E_G, E_B);

  // Door (white cutout then white rect)
  const doorL = Math.round(cx - doorW / 2);
  c.rect(doorL, doorT, doorW, doorH, W_R, W_G, W_B);

  // Chimney
  const chimneyL = Math.round(580 * s);
  const chimneyW = Math.round(70 * s);
  c.rect(chimneyL, Math.round(240 * s), chimneyW, Math.round(200 * s), E_R, E_G, E_B);

  return c;
}

// ── Draw splash (1242×2436) ──────────────────────────────────────────────────
function drawSplash() {
  const W = 1242, H = 2436;
  const c = new Canvas(W, H);

  // Vertical gradient background
  for (let y = 0; y < H; y++) {
    const t = y / H;
    const r = Math.round(5 + (16 - 5) * (1 - t));
    const g = Math.round(150 + (185 - 150) * (1 - t));
    const b = Math.round(105 + (129 - 105) * (1 - t));
    for (let x = 0; x < W; x++) c.set(x, y, r, g, b);
  }

  // Center icon (smaller)
  const ic = drawIcon(400);
  const ox = Math.floor((W - 400) / 2);
  const oy = Math.floor((H / 2) - 280);
  for (let y = 0; y < 400; y++)
    for (let x = 0; x < 400; x++) {
      const i = (y * 400 + x) * 4;
      c.set(ox + x, oy + y, ic.data[i], ic.data[i+1], ic.data[i+2]);
    }

  // "SLbooking" text rendered as pixel blocks (simplified)
  // White decorative bar below icon
  const barY = oy + 430;
  c.rect(Math.floor(W / 2) - 120, barY, 240, 4, W_R, W_G, W_B, 180);

  // Dots decoration
  for (let i = -2; i <= 2; i++) {
    c.circle(Math.floor(W / 2) + i * 30, barY + 30, 5, W_R, W_G, W_B, i === 0 ? 255 : 140);
  }

  return c;
}

// ── Generate & save ───────────────────────────────────────────────────────────
const outDir = path.join(__dirname, '..', 'assets');
fs.mkdirSync(outDir, { recursive: true });

process.stdout.write('Generating icon.png (1024×1024)... ');
fs.writeFileSync(path.join(outDir, 'icon.png'), drawIcon(1024).toPNG());
console.log('✓');

process.stdout.write('Generating adaptive-icon.png (1024×1024)... ');
fs.writeFileSync(path.join(outDir, 'adaptive-icon.png'), drawIcon(1024).toPNG());
console.log('✓');

process.stdout.write('Generating splash.png (1242×2436)... ');
fs.writeFileSync(path.join(outDir, 'splash.png'), drawSplash().toPNG());
console.log('✓');

process.stdout.write('Generating favicon.png (32×32)... ');
const fav = new Canvas(32, 32);
fav.fill(E_R, E_G, E_B);
fs.writeFileSync(path.join(outDir, 'favicon.png'), fav.toPNG());
console.log('✓');

console.log('\nAll assets saved to assets/');
console.log('  assets/icon.png');
console.log('  assets/adaptive-icon.png');
console.log('  assets/splash.png');
console.log('  assets/favicon.png');
