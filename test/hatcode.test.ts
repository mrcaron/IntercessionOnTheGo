import { describe, expect, it } from 'vitest';
import jsQR from 'jsqr';
import { encode } from 'uqr';
import { hatCodeSVG } from '../src/dash/hatcode';

const CODE = 'Xq3_-aB9Xq3_-aB9Xq3_-aB9Xq3_-aB9Xq3_-aB9Xq3_';
const PROD = `https://gopray.greenhouse247.org/#k=${CODE}`;
const LOCAL = `http://localhost:8799/#k=${CODE}`;
const SHORT = 'https://x.io/'; // small version, may be too small for an emblem
const LONG = `https://gopray.greenhouse247.org/#k=${CODE}&${'x'.repeat(160)}`; // version 15+

/** Read the dark-module grid back out of the SVG's single modules path. */
function grid(svg: string, n: number): boolean[][] {
  const paths = [...svg.matchAll(/<path[^>]*shape-rendering="crispEdges"[^>]*d="([^"]*)"/g)];
  expect(paths).toHaveLength(1);
  const g = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  for (const m of paths[0]![1]!.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let i = 0; i < Number(m[3]); i++) g[Number(m[2])]![Number(m[1]) + i] = true;
  }
  return g;
}

/** Rasterise the grid as printed (with the emblem patch cleared, no emblem: a worst case) at `scale` px per module. */
function raster(g: boolean[][], scale: number) {
  const q = 4;
  const dim = (g.length + 2 * q) * scale;
  const rgba = new Uint8ClampedArray(dim * dim * 4).fill(255);
  for (let y = 0; y < dim; y++) {
    for (let x = 0; x < dim; x++) {
      const mx = Math.floor(x / scale) - q;
      const my = Math.floor(y / scale) - q;
      if (g[my]?.[mx]) rgba.fill(0, (y * dim + x) * 4, (y * dim + x) * 4 + 3);
    }
  }
  return { rgba, dim };
}

describe.each([
  ['production origin', PROD, 49],
  ['localhost', LOCAL, 49],
  ['short link', SHORT, 0],
  ['long link', LONG, 0],
])('hat code SVG (%s)', (_name, link, n) => {
  const svg = hatCodeSVG(link);
  const ref = encode(link, { ecc: 'H', border: 0 });

  it('is a standalone, accessible SVG with outlined heading and no text or fonts', () => {
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
    expect(svg).toContain('<title>Need prayer? — scan to open the prayer station</title>');
    expect(svg).not.toMatch(/<text|font-family|<image/);
    expect(svg.match(/<rect/g)).toHaveLength(1);
    expect(svg).toMatch(/ width="100mm" height="[\d.]+mm" /);
  });

  it('encodes at ecc H on the expected grid with a 4-module quiet zone', () => {
    if (n) expect(ref.size).toBe(n);
    if (link === SHORT) expect(ref.version).toBeLessThanOrEqual(6);
    if (link === LONG) expect(ref.version).toBeGreaterThanOrEqual(15);
    expect(svg).toMatch(new RegExp(`viewBox="0 0 ${ref.size + 8} `));
  });

  it('still scans: the printed grid decodes to the link at several module scales', () => {
    const g = grid(svg, ref.size);
    for (const scale of [2, 3, 4, 8]) {
      const { rgba, dim } = raster(g, scale);
      expect(jsQR(rgba, dim, dim)?.data, `scale ${scale}`).toBe(link);
    }
  });

  it('keeps finder, timing, format and outer alignment modules exactly as the encoder made them', () => {
    const g = grid(svg, ref.size);
    const c = (ref.size - 1) / 2;
    for (let y = 0; y < ref.size; y++) {
      for (let x = 0; x < ref.size; x++) {
        const t = ref.types[y]![x]!;
        const centreAlign = t === 4 && Math.abs(x - c) <= 2 && Math.abs(y - c) <= 2;
        if (t !== 0 && !centreAlign) expect(g[y]![x], `module ${x},${y} type ${t}`).toBe(ref.data[y]![x]);
      }
    }
    // The three 7x7 finder rings are intact.
    for (const [ox, oy] of [[0, 0], [ref.size - 7, 0], [0, ref.size - 7]] as const) {
      for (let i = 0; i < 7; i++) {
        expect(g[oy]![ox + i]).toBe(true);
        expect(g[oy + 6]![ox + i]).toBe(true);
        expect(g[oy + i]![ox]).toBe(true);
        expect(g[oy + i]![ox + 6]).toBe(true);
      }
      expect(g[oy + 3]![ox + 3]).toBe(true);
    }
  });

  it('clears only a small centred square for the emblem and leaves every other module alone', () => {
    const g = grid(svg, ref.size);
    const cleared: [number, number][] = [];
    for (let y = 0; y < ref.size; y++) for (let x = 0; x < ref.size; x++) if (ref.data[y]![x] && !g[y]![x]) cleared.push([x, y]);
    if (cleared.length === 0) return; // nothing cleared (grid too small for an emblem)
    const xs = cleared.map((p) => p[0]);
    const ys = cleared.map((p) => p[1]);
    const lo = Math.min(...xs, ...ys);
    const hi = Math.max(...xs, ...ys);
    expect(lo + hi).toBe(ref.size - 1); // symmetric about the centre
    expect((hi - lo + 1) ** 2 / ref.size ** 2).toBeLessThanOrEqual(0.052);
    // a full square: no dark module survives inside it
    for (let y = lo; y <= hi; y++) for (let x = lo; x <= hi; x++) expect(g[y]![x]).toBe(false);
    expect(svg.includes('translate(') && svg.match(/<path/g)!.length).toBe(3); // heading, modules, emblem
  });
});
