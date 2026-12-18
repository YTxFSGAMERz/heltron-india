// Keep the legacy browser request and the Next.js app icon identical.
// ICO accepts a PNG payload verbatim. Do not resample the wordmark.
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const png = await readFile("src/app/icon.png");
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[24], png[25]], [48, 48, 8, 2]);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header[6] = header[7] = 48;
header.writeUInt16LE(1, 10);
header.writeUInt16LE(24, 12);
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(header.length, 18);
await writeFile("public/favicon.ico", Buffer.concat([header, png]));
