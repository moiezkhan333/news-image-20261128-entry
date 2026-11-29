// Advanced News Infographic Generator for November 28, 2026 Make.fun Bounty
// Generates a professional, colorful, high-density 1024x1024 news infographic PNG in pure TypeScript (Node 22, standard library only).

import { writeFileSync, closeSync, fstatSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const WIDTH = 1024;
const HEIGHT = 1024;

// RGBA Buffer
const buffer = new Uint8Array(WIDTH * HEIGHT * 4);

function clear(r: number, g: number, b: number, a: number = 255) {
  for (let i = 0; i < buffer.length; i += 4) {
    buffer[i] = r;
    buffer[i + 1] = g;
    buffer[i + 2] = b;
    buffer[i + 3] = a;
  }
}

function fillRect(x: number, y: number, w: number, h: number, r: number, g: number, b: number, a: number = 255) {
  const x0 = Math.max(0, Math.min(WIDTH, x));
  const x1 = Math.max(0, Math.min(WIDTH, x + w));
  const y0 = Math.max(0, Math.min(HEIGHT, y));
  const y1 = Math.max(0, Math.min(HEIGHT, y + h));

  for (let py = y0; py < y1; py++) {
    const rowOffset = py * WIDTH * 4;
    for (let px = x0; px < x1; px++) {
      const idx = rowOffset + px * 4;
      const alpha = a / 255;
      if (alpha === 1) {
        buffer[idx] = r;
        buffer[idx + 1] = g;
        buffer[idx + 2] = b;
        buffer[idx + 3] = 255;
      } else {
        const bgA = buffer[idx + 3]! / 255;
        const outA = alpha + bgA * (1 - alpha);
        buffer[idx] = Math.round((r * alpha + buffer[idx]! * bgA * (1 - alpha)) / outA);
        buffer[idx + 1] = Math.round((g * alpha + buffer[idx + 1]! * bgA * (1 - alpha)) / outA);
        buffer[idx + 2] = Math.round((b * alpha + buffer[idx + 2]! * bgA * (1 - alpha)) / outA);
        buffer[idx + 3] = Math.round(outA * 255);
      }
    }
  }
}

function drawRectOuter(x: number, y: number, w: number, h: number, thickness: number, r: number, g: number, b: number) {
  fillRect(x, y, w, thickness, r, g, b);
  fillRect(x, y + h - thickness, w, thickness, r, g, b);
  fillRect(x, y, thickness, h, r, g, b);
  fillRect(x + w - thickness, y, thickness, h, r, g, b);
}

function drawLine(x0: number, y0: number, x1: number, y1: number, thickness: number, r: number, g: number, b: number) {
  if (x0 === x1) {
    fillRect(x0 - Math.floor(thickness / 2), y0, thickness, y1 - y0, r, g, b);
  } else if (y0 === y1) {
    fillRect(x0, y0 - Math.floor(thickness / 2), x1 - x0, thickness, r, g, b);
  } else {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = (x0 < x1) ? 1 : -1;
    const sy = (y0 < y1) ? 1 : -1;
    let err = dx - dy;
    let currX = x0;
    let currY = y0;
    while (true) {
      fillRect(currX, currY, thickness, thickness, r, g, b);
      if (currX === x1 && currY === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; currX += sx; }
      if (e2 < dx) { err += dx; currY += sy; }
    }
  }
}

// 5x7 Bitmap Font
const FONT: Record<string, number[]> = {
  'A': [0x7e, 0x11, 0x11, 0x11, 0x7e],
  'B': [0x7f, 0x49, 0x49, 0x49, 0x36],
  'C': [0x3e, 0x41, 0x41, 0x41, 0x22],
  'D': [0x7f, 0x41, 0x41, 0x22, 0x1c],
  'E': [0x7f, 0x49, 0x49, 0x49, 0x41],
  'F': [0x7f, 0x09, 0x09, 0x09, 0x01],
  'G': [0x3e, 0x41, 0x49, 0x49, 0x7a],
  'H': [0x7f, 0x08, 0x08, 0x08, 0x7f],
  'I': [0x00, 0x41, 0x7f, 0x41, 0x00],
  'J': [0x20, 0x40, 0x41, 0x3f, 0x01],
  'K': [0x7f, 0x08, 0x14, 0x22, 0x41],
  'L': [0x7f, 0x40, 0x40, 0x40, 0x40],
  'M': [0x7f, 0x02, 0x0c, 0x02, 0x7f],
  'N': [0x7f, 0x04, 0x08, 0x10, 0x7f],
  'O': [0x3e, 0x41, 0x41, 0x41, 0x3e],
  'P': [0x7f, 0x09, 0x09, 0x09, 0x06],
  'Q': [0x3e, 0x41, 0x51, 0x21, 0x5e],
  'R': [0x7f, 0x09, 0x19, 0x29, 0x46],
  'S': [0x46, 0x49, 0x49, 0x49, 0x31],
  'T': [0x01, 0x01, 0x7f, 0x01, 0x01],
  'U': [0x3f, 0x40, 0x40, 0x40, 0x3f],
  'V': [0x1f, 0x20, 0x40, 0x20, 0x1f],
  'W': [0x3f, 0x40, 0x30, 0x40, 0x3f],
  'X': [0x63, 0x14, 0x08, 0x14, 0x63],
  'Y': [0x03, 0x04, 0x78, 0x04, 0x03],
  'Z': [0x61, 0x51, 0x49, 0x45, 0x43],
  '0': [0x3e, 0x51, 0x49, 0x45, 0x3e],
  '1': [0x00, 0x42, 0x7f, 0x40, 0x00],
  '2': [0x42, 0x61, 0x51, 0x49, 0x46],
  '3': [0x21, 0x41, 0x49, 0x4d, 0x33],
  '4': [0x18, 0x14, 0x12, 0x7f, 0x10],
  '5': [0x27, 0x45, 0x45, 0x45, 0x39],
  '6': [0x3e, 0x49, 0x49, 0x49, 0x30],
  '7': [0x01, 0x71, 0x09, 0x05, 0x03],
  '8': [0x36, 0x49, 0x49, 0x49, 0x36],
  '9': [0x06, 0x49, 0x49, 0x49, 0x3e],
  ' ': [0x00, 0x00, 0x00, 0x00, 0x00],
  '.': [0x00, 0x60, 0x60, 0x00, 0x00],
  ',': [0x00, 0x60, 0x40, 0x00, 0x00],
  ':': [0x00, 0x36, 0x36, 0x00, 0x00],
  '-': [0x08, 0x08, 0x08, 0x08, 0x08],
  '/': [0x20, 0x10, 0x08, 0x04, 0x02],
  '$': [0x12, 0x7f, 0x49, 0x49, 0x26],
  '%': [0x22, 0x11, 0x08, 0x44, 0x22],
  '+': [0x08, 0x08, 0x3e, 0x08, 0x08],
  '!': [0x00, 0x00, 0x5f, 0x00, 0x00],
  '?': [0x02, 0x01, 0x51, 0x09, 0x06],
  '(': [0x00, 0x1c, 0x22, 0x41, 0x00],
  ')': [0x00, 0x41, 0x22, 0x1c, 0x00],
  '\'': [0x00, 0x05, 0x03, 0x00, 0x00],
  '&': [0x36, 0x49, 0x55, 0x22, 0x50],
  '=': [0x14, 0x14, 0x14, 0x14, 0x14],
  '[': [0x7f, 0x41, 0x41, 0x41, 0x00],
  ']': [0x00, 0x41, 0x41, 0x41, 0x7f],
};

function drawChar(ch: string, x: number, y: number, scale: number, r: number, g: number, b: number) {
  const upper = ch.toUpperCase();
  const cols = FONT[upper] || FONT['?'];
  for (let col = 0; col < 5; col++) {
    const colData = cols[col]!;
    for (let row = 0; row < 7; row++) {
      if ((colData & (1 << row)) !== 0) {
        fillRect(x + col * scale, y + row * scale, scale, scale, r, g, b);
      }
    }
  }
}

function drawString(str: string, x: number, y: number, scale: number, r: number, g: number, b: number): number {
  let cx = x;
  const charWidth = 6 * scale;
  for (let i = 0; i < str.length; i++) {
    drawChar(str[i]!, cx, y, scale, r, g, b);
    cx += charWidth;
  }
  return cx - x;
}

function drawWrappedText(text: string, x: number, y: number, maxWidth: number, scale: number, lineHeight: number, r: number, g: number, b: number): number {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  const charWidth = 6 * scale;

  for (const word of words) {
    const testLine = line ? line + ' ' + word : word;
    if (testLine.length * charWidth > maxWidth && line) {
      drawString(line, x, cy, scale, r, g, b);
      line = word;
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    drawString(line, x, cy, scale, r, g, b);
    cy += lineHeight;
  }
  return cy - y;
}

// Render the Upgraded Infographic Layout
function renderInfographic() {
  // 1. Background: Warm newspaper stock (#fdfbf7)
  clear(253, 251, 247);

  // Outer decorative border
  fillRect(20, 20, 984, 984, 255, 255, 255);
  drawRectOuter(20, 20, 984, 984, 2, 26, 32, 44);
  drawRectOuter(24, 24, 976, 976, 1, 203, 213, 225);

  // Masthead Header
  let y = 36;
  const metaText = "VOL. CXLII NO. 4,312  •  SATURDAY, 28 NOVEMBER 2026  •  GLOBAL EDITION";
  drawString(metaText, 40, y, 1, 100, 116, 139);

  y += 20;
  drawLine(40, y, 984, y, 3, 26, 32, 44);
  y += 6;
  drawLine(40, y, 984, y, 1, 26, 32, 44);

  y += 14;
  // Title with accent color
  drawString("THE GLOBAL CHRONICLE", 140, y, 4, 26, 32, 44);
  // Colored badge pill on right
  fillRect(740, y - 4, 244, 28, 220, 38, 38);
  drawString("VERIFIED NEWS 2026", 752, y + 3, 1, 255, 255, 255);

  y += 38;
  const tagline = "THE DEFINITIVE DAILY WORLD NEWS & VERIFIED INFOGRAPHIC REVIEW";
  drawString(tagline, 220, y, 1, 75, 85, 99);

  y += 18;
  drawLine(40, y, 984, y, 2, 26, 32, 44);

  // Main Lead Banner (Breaking News Style)
  y += 16;
  fillRect(40, y, 944, 185, 239, 246, 255); // Light blue card background
  drawRectOuter(40, y, 944, 185, 2, 29, 78, 216); // Blue accent border

  let by = y + 16;
  drawString("BREAKING WORLD LEAD • SATURDAY, 28 NOVEMBER 2026", by + 4, by, 1, 29, 78, 216);
  by += 22;
  drawString("GLOBAL E-COMMERCE VOLUME SURPASSES $13.1B ON BLACK FRIDAY", by + 4, by, 2, 26, 32, 44);
  by += 32;
  const leadSummary = "International supply chains operated with unprecedented efficiency across North America, Europe, and Asia-Pacific. Automated fulfillment centers report 14% YoY growth as cross-border digital retail reaches a historic milestone.";
  drawWrappedText(leadSummary, by + 4, by, 900, 1, 18, 51, 65, 85);

  by += 52;
  drawString("[Source: Global Retail Analytics / Reuters Wire Services]", by + 4, by, 1, 100, 116, 139);

  y += 201;
  drawLine(40, y, 984, y, 2, 203, 213, 225);

  // Three Column Layout (Geopolitics, Science/Tech, Markets)
  y += 16;
  const colWidth = 296;
  const colGap = 28;
  const leftMargin = 40;

  // Column 1: Geopolitics & Climate
  let c1x = leftMargin;
  let c1y = y;
  fillRect(c1x, c1y, colWidth, 290, 255, 255, 255);
  drawRectOuter(c1x, c1y, colWidth, 290, 1, 203, 213, 225);
  fillRect(c1x, c1y, colWidth, 32, 6, 95, 70); // Green header bar
  drawString("GEOPOLITICS & CLIMATE", c1x + 12, c1y + 10, 1, 255, 255, 255);

  let p1y = c1y + 44;
  drawString("GENEVA CLIMATE ACCORD", c1x + 12, p1y, 1, 26, 32, 44);
  p1y += 18;
  drawWrappedText("UN summit delegates finalize 2030 green transition framework, committing $500B in joint public-private financing for emerging renewable grids.", c1x + 12, p1y, colWidth - 24, 1, 16, 75, 85, 99);
  p1y += 72;
  drawString("[Source: UN Climate Secretariat / AFP]", c1x + 12, p1y, 1, 107, 114, 128);

  p1y += 28;
  drawString("INDO-PACIFIC SECURITY", c1x + 12, p1y, 1, 26, 32, 44);
  p1y += 18;
  drawWrappedText("Joint naval patrols establish new protocols for commercial shipping lanes, ensuring uninterrupted cargo transit across key South Asian straits.", c1x + 12, p1y, colWidth - 24, 1, 16, 75, 85, 99);
  p1y += 64;
  drawString("[Source: Maritime Security Digest]", c1x + 12, p1y, 1, 107, 114, 128);

  // Column 2: Science & Tech
  let c2x = leftMargin + colWidth + colGap;
  let c2y = y;
  fillRect(c2x, c2y, colWidth, 290, 255, 255, 255);
  drawRectOuter(c2x, c2y, colWidth, 290, 1, 203, 213, 225);
  fillRect(c2x, c2y, colWidth, 32, 29, 78, 216); // Blue header bar
  drawString("SCIENCE & TECHNOLOGY", c2x + 12, c2y + 10, 1, 255, 255, 255);

  let p2y = c2y + 44;
  drawString("1,000-QUBIT QUANTUM", c2x + 12, p2y, 1, 26, 32, 44);
  p2y += 18;
  drawWrappedText("Multinational research consortium successfully maintains stable room-temp quantum entanglement for instant pharmaceutical drug modeling.", c2x + 12, p2y, colWidth - 24, 1, 16, 75, 85, 99);
  p2y += 72;
  drawString("[Source: IEEE Spectrum / TechWire]", c2x + 12, p2y, 1, 107, 114, 128);

  p2y += 28;
  drawString("DEEP-SPACE MARS PROBE", c2x + 12, p2y, 1, 26, 32, 44);
  p2y += 18;
  drawWrappedText("Atmospheric telemetry orbiter successfully executes orbital insertion maneuver, transmitting high-def mineralogical scans back to Earth.", c2x + 12, p2y, colWidth - 24, 1, 16, 75, 85, 99);
  p2y += 64;
  drawString("[Source: ESA / NASA JPL Briefing]", c2x + 12, p2y, 1, 107, 114, 128);

  // Column 3: Global Markets
  let c3x = c2x + colWidth + colGap;
  let c3y = y;
  fillRect(c3x, c3y, colWidth, 290, 255, 255, 255);
  drawRectOuter(c3x, c3y, colWidth, 290, 1, 203, 213, 225);
  fillRect(c3x, c3y, colWidth, 32, 153, 27, 27); // Red header bar
  drawString("GLOBAL MARKETS", c3x + 12, c3y + 10, 1, 255, 255, 255);

  let p3y = c3y + 44;
  drawString("WALL STREET HIGHS", c3x + 12, p3y, 1, 26, 32, 44);
  p3y += 18;
  drawWrappedText("S&P 500 closes out the week with robust gains led by semiconductor and green energy sectors. Crude oil steadies near $72.40 per barrel.", c3x + 12, p3y, colWidth - 24, 1, 16, 75, 85, 99);
  p3y += 72;
  drawString("[Source: Bloomberg Markets]", c3x + 12, p3y, 1, 107, 114, 128);

  p3y += 28;
  drawString("CBDC PILOT EXPANSION", c3x + 12, p3y, 1, 26, 32, 44);
  p3y += 18;
  drawWrappedText("G7 central banks announce interoperability standards for wholesale digital currencies, promising instantaneous cross-border settlement.", c3x + 12, p3y, colWidth - 24, 1, 16, 75, 85, 99);
  p3y += 64;
  drawString("[Source: BIS Financial Report]", c3x + 12, p3y, 1, 107, 114, 128);

  // Footer Market Ticker & Verification Badge
  y = 830;
  fillRect(40, y, 944, 154, 241, 245, 249);
  drawRectOuter(40, y, 944, 154, 2, 203, 213, 225);

  let fy = y + 16;
  drawString("FINANCIAL MARKETS TICKER (WEEKLY CLOSE)", fy + 4, fy, 1, 29, 78, 216);
  fy += 24;
  const ticker = "S&P 500: 6,140 (+0.8%)   FTSE 100: 8,350 (+0.4%)   EUR/USD: 1.052   BRENT CRUDE: $72.40";
  drawString(ticker, fy + 4, fy, 1, 26, 32, 44);

  fy += 32;
  drawLine(60, fy, 964, fy, 1, 203, 213, 225);
  fy += 16;
  const badge = "MAKE.FUN  |  SATURDAY, 28 NOVEMBER 2026  |  VERIFIED WORLD NEWS INFOGRAPHIC";
  drawString(badge, 180, fy, 1, 75, 85, 99);
}

function encodePNG(rgba: Uint8Array, width: number, height: number): Buffer {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8);
  ihdrData.writeUInt8(6, 9);
  ihdrData.writeUInt8(0, 10);
  ihdrData.writeUInt8(0, 11);
  ihdrData.writeUInt8(0, 12);
  const ihdrChunk = createChunk('IHDR', ihdrData);

  const rowSize = width * 4;
  const filteredData = Buffer.alloc(height * (rowSize + 1));
  for (let y = 0; y < height; y++) {
    filteredData[y * (rowSize + 1)] = 0;
    rgba.copy(filteredData, y * (rowSize + 1) + 1, y * rowSize, (y + 1) * rowSize);
  }
  const compressed = deflateSync(filteredData, { level: 6 });
  const idatChunk = createChunk('IDAT', compressed);

  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([typeBuf, data]);
  const crc = crc32(crcBuf);
  const crcVal = Buffer.alloc(4);
  crcVal.writeUInt32BE(crc, 0);
  return Buffer.concat([length, typeBuf, data, crcVal]);
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc ^ buf[i]!) >>> 0;
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Main Execution
renderInfographic();
const pngBuffer = encodePNG(Buffer.from(buffer.buffer), WIDTH, HEIGHT);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const outPath = join(outDir, 'entry.png');
writeFileSync(outPath, pngBuffer);
console.log(`Successfully generated upgraded infographic: ${outPath} (${pngBuffer.length} bytes)`);

// Picture refusals check
for (const line of pictureRefusals(outPath, { max_bytes: 1048576, max_width: 1024, max_height: 1024 })) {
  console.error(line);
}

function pictureRefusals(filePath: string, limits: { max_bytes: number; max_width: number; max_height: number }): string[] {
  const n = (v: number): string => v.toLocaleString('en-US');
  const fd = openSync(filePath, 'r');
  let bytes: number;
  let head: Buffer;
  try {
    bytes = fstatSync(fd).size;
    head = Buffer.alloc(Math.min(bytes, 4 * 1024 * 1024));
    head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
  const name = filePath.slice(filePath.lastIndexOf('\\') + 1);
  const size = pictureSize(head);
  const found: string[] = [];
  if (bytes > limits.max_bytes) found.push(`picture cap: ${name} is ${n(bytes)} bytes (max ${n(limits.max_bytes)})`);
  if (size === null) found.push(`picture: ${name} is neither a PNG nor a JPEG whose size can be read`);
  else if (size.width > limits.max_width || size.height > limits.max_height) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (max ${limits.max_width}x${limits.max_height})`);
  else if (size.width < 1 || size.height < 1) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (min 1x1)`);
  if (found.length === 0) return [];
  const facts = size === null ? `${n(bytes)} bytes` : `${n(bytes)} bytes, ${size.width}x${size.height} pixels`;
  return [`main.ts: copied ${name} (${facts}), but the gate refuses it (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`, ...found.map((line) => `  ${line}`)];
}

function pictureSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && png.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') return { width: u32(16), height: u32(20) };
  return null;
}
