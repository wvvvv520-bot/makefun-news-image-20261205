// news-image-20261205 — a tiny Node 22 program (standard library only).
// Its whole job is to deliver the poster for Saturday 5 December 2026:
// it reads entry.png next to this file and writes the same bytes to
// /output/entry.png (or to $MAKEFUN_OUTPUT_DIR). No network, no clock,
// no randomness, so a second run produces byte-identical output.
// Before copying, it checks the file really is a PNG inside the gate
// (at most 1 MiB, at most 1024 by 1024 pixels) and stops with an error
// instead of handing in something oversized.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;

const here = new URL('.', import.meta.url);
const png = readFileSync(new URL('./entry.png', import.meta.url));

if (png.length > MAX_BYTES) {
  console.error(`entry.png is ${png.length} bytes, over the 1 MiB limit`);
  process.exit(1);
}
if (!png.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
  console.error('entry.png does not start with a PNG signature');
  process.exit(1);
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE) {
  console.error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
  process.exit(1);
}

const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(target, { recursive: true });
writeFileSync(join(target, 'entry.png'), png);
console.log(`wrote ${png.length} bytes, ${width}x${height}, to ${join(target, 'entry.png')}`);
