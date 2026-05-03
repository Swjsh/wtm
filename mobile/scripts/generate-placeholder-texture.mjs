// Generates a 32×32 cream-colored PNG so the bundler can resolve the wood-texture
// require() in ThemeWrapper before J supplies the real asset.
//
// Run via: node scripts/generate-placeholder-texture.mjs
// Output:  assets/textures/wood-light-oak.placeholder.png

import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, '..', 'assets', 'textures', 'wood-light-oak.placeholder.png');

const WIDTH = 32;
const HEIGHT = 32;
// Warm cream RGB (#FAF7F2) — matches surface-base in tailwind.config.js.
const R = 0xfa;
const G = 0xf7;
const B = 0xf2;

function crc32(buf) {
  let c;
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  let crc = 0xffffffff;
  for (const byte of buf) {
    crc = (crc >>> 8) ^ table[(crc ^ byte) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function buildPng() {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr.writeUInt8(8, 8);   // bit depth
  ihdr.writeUInt8(2, 9);   // color type 2 = RGB
  ihdr.writeUInt8(0, 10);  // compression
  ihdr.writeUInt8(0, 11);  // filter
  ihdr.writeUInt8(0, 12);  // interlace

  const rawRow = Buffer.alloc(1 + WIDTH * 3);
  rawRow[0] = 0; // filter byte: None
  for (let i = 0; i < WIDTH; i += 1) {
    rawRow[1 + i * 3] = R;
    rawRow[1 + i * 3 + 1] = G;
    rawRow[1 + i * 3 + 2] = B;
  }
  const raw = Buffer.alloc(rawRow.length * HEIGHT);
  for (let y = 0; y < HEIGHT; y += 1) {
    rawRow.copy(raw, y * rawRow.length);
  }
  const idatData = deflateSync(raw);

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idatData),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(dirname(outPath), { recursive: true });
if (existsSync(outPath) && process.argv[2] !== '--force') {
  console.log('placeholder texture already exists, skipping (pass --force to overwrite)');
  process.exit(0);
}
writeFileSync(outPath, buildPng());
console.log('wrote placeholder', outPath);
