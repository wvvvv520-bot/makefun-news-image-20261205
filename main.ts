// main.ts — news-image-20261205 entry (Node 22, standard library only).
// The entry is the editorial poster in entry.png: a program that writes one
// image to /output/entry.png. This program copies entry.png there, so two
// runs write identical bytes: no timestamps, no randomness, no network.
// It refuses to hand in a picture past the gate's limits (1 MiB, 1024x1024)
// instead of copying it silently.
import { copyFileSync, mkdirSync, openSync, closeSync, fstatSync, readSync } from 'node:fs';
import { join } from 'node:path';

const src = new URL('./entry.png', import.meta.url);
const fd = openSync(src, 'r');
try {
  const bytes = fstatSync(fd).size;
  const head = Buffer.alloc(24);
  readSync(fd, head, 0, 24, 0);
  const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!head.subarray(0, 8).equals(pngSig)) {
    console.error('entry.png is not a PNG file');
    process.exit(1);
  }
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (bytes > 1048576 || width > 1024 || height > 1024) {
    console.error(`entry.png is ${bytes} bytes, ${width}x${height} pixels: past the gate limits (1 MiB, 1024x1024)`);
    process.exit(1);
  }
} finally {
  closeSync(fd);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
copyFileSync(src, join(outDir, 'entry.png'));
