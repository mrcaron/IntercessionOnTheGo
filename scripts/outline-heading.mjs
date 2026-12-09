// One-off generator for the outlined "need prayer?" heading used by src/dash/hatcode.ts.
// Not a runtime dependency: install opentype.js transiently (it is not saved to package.json), then run:
//   npm i --no-save opentype.js@2.0.0 && node scripts/outline-heading.mjs
// Source font: @fontsource/lexend-mega 5.3.0, weight 700, latin subset (resolved from this repo's node_modules).
// Prints HEADING_W / HEADING_H / HEADING_PATH in units of 1/100 em (origin top-left of the ink), as relative
// path commands with zero-length segments dropped.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const opentype = require('opentype.js');
const FONT = new URL('../node_modules/@fontsource/lexend-mega/files/lexend-mega-latin-700-normal.woff', import.meta.url);
const TEXT = 'need prayer?';
const buf = readFileSync(FONT);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const path = font.getPath(TEXT, 0, 0, 100);
const bb = path.getBoundingBox();
const r = (n) => Math.round(n * 10) / 10;
const num = (n) => String(n).replace(/^(-?)0\./, '$1.');
const join = (nums) => nums.map((n) => num(r(n))).reduce((a, n) => a + (n.startsWith('-') ? '' : a ? ' ' : '') + n, '');

let out = '';
let cx = 0; // current point, from rounded absolute values so rounding never drifts
let cy = 0;
let sx = 0;
let sy = 0;
for (const c of path.commands) {
  const ax = (x) => r(x - bb.x1);
  const ay = (y) => r(y - bb.y1);
  if (c.type === 'M') {
    sx = ax(c.x); sy = ay(c.y);
    out += 'm' + join([sx - cx, sy - cy]);
    cx = sx; cy = sy;
  } else if (c.type === 'L') {
    const x = ax(c.x), y = ay(c.y);
    if (x === cx && y === cy) continue;
    out += 'l' + join([x - cx, y - cy]);
    cx = x; cy = y;
  } else if (c.type === 'C') {
    const p = [ax(c.x1), ay(c.y1), ax(c.x2), ay(c.y2), ax(c.x), ay(c.y)];
    out += 'c' + join(p.map((v, i) => r(v - (i % 2 ? cy : cx))));
    cx = p[4]; cy = p[5];
  } else if (c.type === 'Q') {
    const p = [ax(c.x1), ay(c.y1), ax(c.x), ay(c.y)];
    out += 'q' + join(p.map((v, i) => r(v - (i % 2 ? cy : cx))));
    cx = p[2]; cy = p[3];
  } else if (c.type === 'Z') {
    out += 'z';
    cx = sx; cy = sy;
  }
}
console.log(`const HEADING_W = ${r(bb.x2 - bb.x1)};`);
console.log(`const HEADING_H = ${r(bb.y2 - bb.y1)};`);
console.log(`const HEADING_PATH = '${out}';`);
