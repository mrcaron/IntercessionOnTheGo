// Branded hat code: one self-contained SVG with a "need prayer?" heading, the QR (error correction H)
// and the Order of the Mustard Seed emblem in a cleared patch at the centre.
// The encoded payload is exactly the link, so previously printed hats keep working.
import { encode } from 'uqr';

// uqr's QrCodeDataType enum values (declared in uqr's index.d.ts but not exported at runtime).
const FUNCTION = 1; // format / version info and separators
const POSITION = 2; // finder patterns
const TIMING = 3;
const ALIGNMENT = 4;

const QUIET = 4; // modules of white around the code, per the QR spec
const INK = '#000';
const WIDTH_MM = 100; // physical size for the downloaded file; on screen CSS (width:100%) overrides it
const HEADING_ADVANCE = 0.9; // heading width as a share of the total width
const HEADING_TOP = 3; // modules above the heading
const MAX_CLEAR_AREA = 0.052; // share of modules cleared for the emblem (ecc H repairs ~30%)

// "need prayer?" outlined from Lexend Mega 700 (@fontsource/lexend-mega 5.3.0) by scripts/outline-heading.mjs (no font needed at print time).
const HEADING_W = 908.5;
const HEADING_H = 97;
const HEADING_PATH = 'm16 74l-16 0l0-53.1l15.2 0l.3 7.6q.4-.4 .8-.8q3.3-3.5 8.2-5.7q4.8-2.2 10.8-2.2q7.2 0 12.2 2.9q5 2.8 7.7 7.9q2.6 5 2.6 11.6l0 31.8l-16.1 0l0-28.9q0-3.7-1.5-6.3q-1.5-2.7-4.2-4.1q-2.7-1.4-6.4-1.4q-3.1 0-5.6 1.1q-2.6 1.1-4.3 2.9q-1.8 1.8-2.7 3.9q-1 2-1 4.1l0 28.7m99.6 1q-10.2 0-17.9-3.5q-7.7-3.6-11.9-9.8q-4.3-6.2-4.3-14q0-6.4 2.6-11.5q2.5-5.1 6.9-8.8q4.3-3.6 10.2-5.6q5.9-2 12.4-2q6.6 0 12.2 2q5.5 2 9.7 5.5q4.1 3.6 6.4 8.5q2.2 4.9 2 10.8l-.1 4.7l-46.4 0q.7 1.5 1.8 2.9q2.6 3.4 7.4 5.4q4.8 1.9 11.4 1.9q6.1 0 10.1-1.4q3.9-1.5 6.5-3.1l7 10.3q-3.5 2.5-7.7 4.2q-4.2 1.7-8.8 2.6q-4.6 .9-9.5 .9m-18.3-33.4l31.8 0q-.5-2.6-2.5-4.5q-2.1-2-5.4-3.2q-3.3-1.1-7.4-1.1q-4.9 0-8.8 1.5q-3.9 1.4-6.2 4.4q-1 1.3-1.5 2.9m99 33.4q-10.2 0-17.9-3.5q-7.7-3.6-11.9-9.8q-4.3-6.2-4.3-14q0-6.4 2.6-11.5q2.5-5.1 6.9-8.8q4.3-3.6 10.2-5.6q5.9-2 12.4-2q6.6 0 12.2 2q5.5 2 9.7 5.5q4.1 3.6 6.4 8.5q2.2 4.9 2 10.8l-.1 4.7l-46.4 0q.7 1.5 1.8 2.9q2.6 3.4 7.4 5.4q4.8 1.9 11.4 1.9q6.1 0 10.1-1.4q3.9-1.5 6.5-3.1l7 10.3q-3.5 2.5-7.7 4.2q-4.2 1.7-8.8 2.6q-4.6 .9-9.5 .9m-18.3-33.4l31.8 0q-.5-2.6-2.5-4.5q-2.1-2-5.4-3.2q-3.3-1.1-7.4-1.1q-4.9 0-8.8 1.5q-3.9 1.4-6.2 4.4q-1 1.3-1.5 2.9m92.6 33.5q-8.3 0-14.5-3.5q-6.2-3.5-9.7-9.8q-3.5-6.3-3.5-14.3q0-8.1 3.6-14.3q3.6-6.3 10.1-9.9q6.4-3.5 14.8-3.5q4.8 0 9 1.1q4.1 1.2 7.4 3.1q2 1.3 3.6 2.8l0-26.8l16.1 0l0 74l-14.9 0l-.5-7q-1.9 2.1-4.9 3.8q-3.3 1.9-7.5 3.1q-4.3 1.2-9.1 1.2m4.7-13.7q5 0 8.8-1.7q3.7-1.8 5.7-4.9q2-3.2 2-7.3q0-4.2-2-7.3q-2-3.1-5.7-4.9q-3.8-1.8-8.8-1.8q-5 0-8.6 1.8q-3.7 1.8-5.8 4.9q-2.1 3.1-2.1 7.3q0 4.1 2.1 7.3q2.1 3.1 5.8 4.9q3.6 1.7 8.6 1.7m122.7 34.6l-16.1 0l0-75.2l15.2 0l.4 6.5q.6-.6 1.3-1.2q3.3-2.7 8.4-4.4q5-1.8 11-1.8q8.3 0 14.6 3.5q6.3 3.5 9.8 9.7q3.5 6.1 3.5 14.3q0 8.1-3.5 14.3q-3.6 6.2-9.9 9.7q-6.4 3.5-14.6 3.5q-6.2 0-11.2-1.8q-5.1-1.9-8.4-4.8q-.3-.2-.5-.5l0 28.2m16.1-34.6q5 0 8.7-1.7q3.6-1.8 5.7-4.9q2-3.2 2-7.4q0-4.2-2-7.3q-2.1-3.2-5.7-4.9q-3.7-1.8-8.7-1.8q-4.9 0-8.6 1.8q-3.8 1.8-5.9 5q-2.1 3.1-2.1 7.2q0 4.2 2.1 7.4q2.1 3.1 5.9 4.9q3.7 1.7 8.6 1.7m73.7 12.6l-16.1 0l0-53.1l15.2 0l.4 9.6q.4-.7 1-1.4q3.4-4.2 8.1-6.8q4.6-2.5 9.7-2.5q3.1 0 5.9 .6q2.7 .6 4.8 1.7l-4.4 17.3q-1.8-1.2-4.8-1.9q-3-.7-5.9-.7q-3.3 0-5.9 1q-2.6 1-4.4 2.8q-1.8 1.8-2.7 4.1q-.9 2.2-.9 4.6l0 24.7m71.6 .9q-8.5 0-14.8-3.5q-6.4-3.6-9.9-9.8q-3.6-6.2-3.6-14.1q0-8.1 3.7-14.3q3.6-6.3 10-9.9q6.4-3.5 14.9-3.5q4.9 0 9.1 1.2q4.1 1.2 7.3 3.2q2.2 1.4 3.8 3l0-6.3l15.9 0l0 53.1l-16.2 0l0-7.1q-1.8 1.8-4.2 3.4q-3.2 2.1-7.3 3.4q-4.1 1.2-8.7 1.2m4.2-13.5q5.1 0 8.8-1.7q3.6-1.8 5.7-4.9q2-3.2 2-7.3q0-4.3-2-7.4q-2.1-3.1-5.7-4.9q-3.7-1.8-8.8-1.8q-5 0-8.7 1.8q-3.7 1.8-5.8 4.9q-2.1 3.1-2.1 7.4q0 4.1 2.1 7.3q2.1 3.1 5.8 4.9q3.7 1.7 8.7 1.7m84.9 35.6l-16.4 0l12.6-23.8l-28-52.3l18.6 0l13.7 28.2q1.7 3.1 3.2 6.3q.4 1.2 .9 2.3q.2-.7 .5-1.3q1.4-3.4 3-6.9l13.1-28.6l18.3 0l-28 53.5l-11.5 22.6m88.1-22q-10.2 0-17.9-3.5q-7.7-3.6-11.9-9.8q-4.3-6.2-4.3-14q0-6.4 2.6-11.5q2.5-5.1 6.9-8.8q4.3-3.6 10.2-5.6q5.9-2 12.4-2q6.6 0 12.2 2q5.5 2 9.7 5.5q4.1 3.6 6.4 8.5q2.2 4.9 2 10.8l-.1 4.7l-46.4 0q.7 1.5 1.8 2.9q2.6 3.4 7.4 5.4q4.8 1.9 11.4 1.9q6.1 0 10.1-1.4q3.9-1.5 6.5-3.1l7 10.3q-3.5 2.5-7.7 4.2q-4.2 1.7-8.8 2.6q-4.6 .9-9.5 .9m-18.3-33.4l31.8 0q-.5-2.6-2.5-4.5q-2.1-2-5.4-3.2q-3.3-1.1-7.4-1.1q-4.9 0-8.8 1.5q-3.9 1.4-6.2 4.4q-1 1.3-1.5 2.9m88.4 32.4l-16.1 0l0-53.1l15.2 0l.4 9.6q.4-.7 1-1.4q3.4-4.2 8.1-6.8q4.6-2.5 9.7-2.5q3.1 0 5.9 .6q2.7 .6 4.8 1.7l-4.4 17.3q-1.8-1.2-4.8-1.9q-3-.7-5.9-.7q-3.3 0-5.9 1q-2.6 1-4.4 2.8q-1.8 1.8-2.7 4.1q-.9 2.2-.9 4.6l0 24.7m76.5-24l-9.2 0l-3.2-14.1q2.4-.3 5.2-1q2.8-.7 5.5-1.6q2.7-1 5-2.4q2.2-1.3 3.6-3.1q1.3-1.7 1.3-3.8q0-2.1-1.4-3.4q-1.4-1.3-3.5-1.8q-2.1-.6-4.6-.6q-5.8 0-10.4 2.4q-4.6 2.4-8.2 7.5l-10.9-11.1q5.2-6.7 12.8-10.6q7.6-3.9 16.8-3.9q7.8 0 13.8 2.6q5.9 2.7 9.3 7.3q3.4 4.6 3.4 10.5q0 3.9-1.9 7.5q-2 3.7-5.3 6.8q-3.4 3.1-7.8 5.4q-4.4 2.3-9.3 3.5l-1 3.9m-14 16.2q0-3.7 2.8-6.3q2.8-2.7 8-2.7q5.4 0 8.2 2.4q2.8 2.4 2.8 6.6q0 3.6-2.8 6.3q-2.9 2.6-8.2 2.6q-5.3 0-8-2.3q-2.8-2.4-2.8-6.6';

// Hexagon mark (left emblem only) from public/logos/order-of-the-mustard-seed.svg, bbox measured once with Chromium getBBox
// on the two emblem paths (x 5.669, y 6.285, w 144.676, h 159.581); the emblem fill there is #ffffff, here recoloured to INK.
const EMBLEM_X = 5.669;
const EMBLEM_Y = 6.285;
const EMBLEM_W = 144.676;
const EMBLEM_H = 159.581;
const EMBLEM_PATH =
  'M141.64503,40.32677L86.7082,8.60931c-5.36665-3.09919-12.03473-3.09919-17.40138,0L14.36999,40.32677 c-5.36665,3.09844-8.70069,8.87327-8.70069,15.07015v63.43531c0,6.19688,3.33404,11.97133,8.70069,15.07014l49.62344,28.64943 v-7.98415l-46.16598-26.65432c-3.23425-1.86679-5.24323-5.34677-5.24323-9.08111V55.39692 c0-3.73434,2.00898-7.21431,5.24323-9.08186L72.76428,14.5976c3.17159-1.83153,7.31486-1.83153,10.48645,0l54.93683,31.71747 c3.23387,1.86717,5.24323,5.34715,5.24323,9.08186v63.43531c0,3.73434-2.00935,7.21432-5.24323,9.08111l-46.16598,26.65432 v7.98415l49.62345-28.64943c5.36702-3.09882,8.70068-8.87326,8.70068-15.07014V55.39692 C150.34572,49.19929,147.01205,43.42484,141.64503,40.32677zM105.37125,96.37295c0.25735-1.23578-0.04277-2.51131-0.82385-3.50099 c-0.78146-0.98967-1.95271-1.57867-3.21624-1.61469c-3.25338-0.09528-11.47462,0.21009-17.51357,4.97536 c-0.90019,0.71023-1.70712,1.49745-2.44716,2.32411V72.76183c3.99568-0.22993,10.12953-1.24342,14.87807-4.9899 c6.04156-4.76715,8.24337-12.69539,8.90928-15.88162c0.25887-1.23577-0.04089-2.51282-0.82272-3.50324 c-0.78183-0.9908-1.9542-1.57942-3.21624-1.61469c-3.25263-0.09041-11.47387,0.20934-17.51357,4.97536 c-6.02656,4.75439-8.30152,12.71452-9.00007,15.91538c-0.03358,0.154-0.0582,0.30862-0.07456,0.46327 c-0.04826,0.23012-0.07513,0.46801-0.07513,0.71248v7.15246c-0.74901-0.84083-1.56695-1.64133-2.48093-2.36243h0.00037 c-6.03969-4.76527-14.2553-5.06615-17.51356-4.97499c-1.26204,0.03527-2.43441,0.62389-3.21624,1.61431 c-0.78183,0.99043-1.08196,2.26746-0.82347,3.50287c0.66666,3.18772,2.86959,11.11634,8.91003,15.88274 c4.84518,3.82254,11.13623,4.8003,15.12379,5.00307v67.75157c0,1.90955,1.5479,3.45746,3.45747,3.45746 s3.45747-1.54791,3.45747-3.45746v-45.1501c3.98837-0.20657,10.25849-1.18958,15.09041-5.00195 C102.50128,107.49042,104.70422,99.5618,105.37125,96.37295z M87.88808,57.1763h0.00037 c2.85609-2.25358,6.69922-3.07631,9.56919-3.36068c-0.94315,2.72591-2.63587,6.27379-5.49233,8.52775 c-2.85722,2.25396-6.72923,3.09957-9.63034,3.40382C83.30701,62.99802,85.03162,59.43026,87.88808,57.1763z M63.61489,84.22491 c-2.85609-2.25359-4.54881-5.80147-5.49195-8.52775c2.86959,0.28437,6.71235,1.10672,9.56844,3.36031h0.00037 c2.85684,2.25395,4.5807,5.82172,5.55273,8.57126C70.34338,87.3241,66.47099,86.47849,63.61489,84.22491z M92.17765,106.82789 c-2.85684,2.25395-6.72923,3.09956-9.62997,3.40419c0.97204-2.74917,2.69589-6.31693,5.55273-8.57014l0.00037-0.00075 c2.85646-2.25396,6.69997-3.07631,9.56919-3.36068C96.72646,101.02642,95.03374,104.57468,92.17765,106.82789z';

/** True when module (x, y) lies inside the centre alignment pattern (5x5 around the middle), which is safe to clear. */
const inCentreAlignment = (x: number, y: number, size: number) => {
  const c = (size - 1) / 2;
  return Math.abs(x - c) <= 2 && Math.abs(y - c) <= 2;
};

/** Whether a cleared square of `clear` modules at the centre touches nothing a scanner needs. */
const clearIsSafe = (types: number[][], size: number, clear: number) => {
  const s = (size - clear) / 2;
  for (let y = s; y < s + clear; y++) {
    for (let x = s; x < s + clear; x++) {
      const t = types[y]![x]!;
      if (t === POSITION || t === TIMING || t === FUNCTION) return false;
      if (t === ALIGNMENT && !inCentreAlignment(x, y, size)) return false;
    }
  }
  return true;
};

export function hatCodeSVG(link: string): string {
  const qr = encode(link, { ecc: 'H', border: 0 });
  const n = qr.size;

  // Largest odd square (so it centres on module boundaries) within the area budget and clear of protected modules.
  let clear = Math.floor(Math.sqrt(MAX_CLEAR_AREA * n * n));
  if (clear % 2 === 0) clear--;
  while (clear >= 5 && !clearIsSafe(qr.types as number[][], n, clear)) clear -= 2;
  if (clear < 5) clear = 0; // too small for a legible emblem: leave the code untouched
  const c0 = (n - clear) / 2; // clear === 0 makes inClear always false
  const inClear = (x: number, y: number) => x >= c0 && x < c0 + clear && y >= c0 && y < c0 + clear;

  const width = n + 2 * QUIET;
  const hScale = (width * HEADING_ADVANCE) / HEADING_W;
  const hHeight = HEADING_H * hScale;
  const qy = HEADING_TOP + hHeight; // top of the code's quiet zone
  const height = qy + width;

  // All dark modules as one compact path: horizontal runs, one "M x y h w v1 h-w z" each.
  let modules = '';
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!qr.data[y]![x] || inClear(x, y)) {
        x++;
        continue;
      }
      let end = x;
      while (end < n && qr.data[y]![end] && !inClear(end, y)) end++;
      modules += `M${x} ${y}h${end - x}v1h-${end - x}z`;
      x = end;
    }
  }

  // Emblem (skipped when nothing was cleared): fit inside the cleared patch with about one module of white around it.
  const box = clear - 2;
  const eScale = Math.min(box / EMBLEM_W, box / EMBLEM_H);
  const ex = c0 + (clear - EMBLEM_W * eScale) / 2 - EMBLEM_X * eScale;
  const ey = c0 + (clear - EMBLEM_H * eScale) / 2 - EMBLEM_Y * eScale;

  const f = (v: number) => +v.toFixed(3);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH_MM}mm" height="${f((WIDTH_MM * height) / width)}mm" viewBox="0 0 ${width} ${f(height)}" role="img">` +
    `<title>Need prayer? — scan to open the prayer station</title>` +
    `<rect width="${width}" height="${f(height)}" fill="#fff"/>` +
    `<path fill="${INK}" transform="translate(${f((width - HEADING_W * hScale) / 2)} ${HEADING_TOP}) scale(${f(hScale)})" d="${HEADING_PATH}"/>` +
    `<g transform="translate(${QUIET} ${f(qy + QUIET)})">` +
    `<path shape-rendering="crispEdges" fill="#000" d="${modules}"/>` +
    (clear ? `<path fill="${INK}" transform="translate(${f(ex)} ${f(ey)}) scale(${f(eScale)})" d="${EMBLEM_PATH}"/>` : '') +
    `</g></svg>`
  );
}
