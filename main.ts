// The World Today — 5 December 2026 (Node 22, standard library only).
// The entry's image is the entry.png beside this file, rendered at build
// time in headless Chromium. This program only copies it to /output and
// checks it first: PNG magic, a 1024x1024 IHDR, an IDAT chunk, a trailing
// IEND chunk, and at most 1 MiB. It launches no browser, fetches nothing,
// writes nothing into the repository, and needs no binary but node itself.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENTRY = new URL('./entry.png', import.meta.url);
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1024 * 1024;

const png = readFileSync(ENTRY);
const sha256 = createHash('sha256').update(png).digest('hex');

function fail(message: string): never {
  console.error(`main.ts: entry.png refused: ${message}`);
  process.exit(1);
}

const MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (png.length < 8 || !MAGIC.every((v, i) => png[i] === v)) fail('not a PNG (bad magic bytes)');
if (png.length > MAX_BYTES) fail(`${png.length} bytes, over the 1 MiB cap`);
if (png.length < 33 || png.toString('ascii', 12, 16) !== 'IHDR') fail('no IHDR chunk');
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) fail(`is ${width}x${height}, not 1024x1024`);
const bitDepth = png[24];
const colorType = png[25];
if (bitDepth !== 8) fail(`bit depth is ${bitDepth}, not 8`);
if (colorType !== 2 && colorType !== 6) {
  fail(`color type is ${colorType}, not truecolor (2) or truecolor+alpha (6)`);
}

// CRC-32 (PNG's polynomial, 0xedb88320) over a chunk's type + data, checked
// against the 4-byte CRC stored after the data: a chunk whose CRC does not
// match is corrupt, and the file is not the whole image it claims to be.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Walk the chunk list: an IDAT chunk must appear, every chunk's stored CRC
// must match its type + data, and the file must end with a 12-byte IEND
// chunk (length 0, type IEND, CRC) with no bytes after it — a whole PNG,
// not a PNG with trailing junk.
let sawIdat = false;
let at = 8;
let iendEnd = -1;
while (at + 12 <= png.length) {
  const len = png.readUInt32BE(at);
  const type = png.toString('ascii', at + 4, at + 8);
  if (at + 12 + len > png.length) fail(`chunk ${type} runs past the end of the file`);
  const stored = png.readUInt32BE(at + 8 + len);
  if (crc32(png.subarray(at + 4, at + 8 + len)) !== stored) {
    fail(`chunk ${type} has a bad CRC (corrupt file)`);
  }
  if (type === 'IDAT') sawIdat = true;
  if (type === 'IEND') { iendEnd = at + 12 + len; break; }
  at += 12 + len;
}
if (!sawIdat) fail('no IDAT chunk (no image data)');
if (iendEnd < 0) fail('no IEND chunk');
if (iendEnd !== png.length) fail(`${png.length - iendEnd} trailing bytes after the IEND chunk`);
const tail = png.subarray(png.length - 12);
if (tail.readUInt32BE(0) !== 0 || tail.toString('ascii', 4, 8) !== 'IEND') {
  fail('does not end with an IEND chunk');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.png');
copyFileSync(fileURLToPath(ENTRY), outPath);
// Prove the copy landed intact: re-read it and compare hashes.
const copied = readFileSync(outPath);
const copiedSha = createHash('sha256').update(copied).digest('hex');
if (copiedSha !== sha256) fail(`copy mismatch: output hashes ${copiedSha}, not ${sha256}`);
console.log(`main.ts: copied entry.png (${png.length} bytes, 1024x1024, sha256 ${sha256}) to ${OUTPUT_DIR}`);
