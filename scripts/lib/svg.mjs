// SVG text as outlines. GitHub serves README images without web fonts,
// so every string is converted to a path with the real font files.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import opentype from 'opentype.js';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'design', 'fonts');
const load = (f) => {
  const b = readFileSync(path.join(dir, f));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};

export const fonts = {
  serif: load('instrument-serif-latin-400-normal.woff'),
  italic: load('instrument-serif-latin-400-italic.woff'),
  sans: load('geist-latin-400-normal.woff'),
  medium: load('geist-latin-500-normal.woff'),
  mono: load('geist-mono-latin-500-normal.woff'),
};

// Only draw characters the font has. Anything else becomes a space.
const clean = (font, s) => [...String(s)].map((ch) => (font.charToGlyphIndex(ch) > 0 || ch === ' ' ? ch : ' ')).join('');

export function width(font, s, size, tracking = 0) {
  const str = clean(fonts[font], s);
  return fonts[font].getAdvanceWidth(str, size) + tracking * size * str.length;
}

// Shortens a string with an ellipsis until it fits `max` pixels.
export function fit(font, s, size, max, tracking = 0) {
  let str = String(s);
  if (width(font, str, size, tracking) <= max) return str;
  while (str.length > 1 && width(font, `${str}...`, size, tracking) > max) str = str.slice(0, -1);
  return `${str.trimEnd()}...`;
}

// Each letter shape is defined once and reused, which keeps the file small.
const glyphs = new Map();
export const resetGlyphs = () => glyphs.clear();
export const glyphDefs = () => [...glyphs.values()].map((g) => `<path id="${g.id}" d="${g.d}"/>`).join("");

// Returns a group of glyph references for `s`. anchor: "start" | "end" | "middle".
export function text(font, s, x, y, size, fill, { tracking = 0, anchor = "start" } = {}) {
  const f = fonts[font];
  const str = clean(f, s);
  const w = width(font, str, size, tracking);
  const k = size / f.unitsPerEm;
  let cx = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
  let out = "";
  for (const ch of str) {
    const g = f.charToGlyph(ch);
    if (ch !== " ") {
      const key = `${font}:${ch}`;
      if (!glyphs.has(key)) glyphs.set(key, { id: `g${glyphs.size}`, d: g.getPath(0, 0, f.unitsPerEm).toPathData(0) });
      out += `<use href="#${glyphs.get(key).id}" transform="translate(${cx.toFixed(2)} ${y}) scale(${k.toFixed(5)})"/>`;
    }
    cx += g.advanceWidth * k + tracking * size;
  }
  return `<g fill="${fill}">${out}</g>`;
}

// Uppercase, tracked annotation in the mono face.
export const label = (s, x, y, fill, opts = {}) =>
  text('mono', String(s).toUpperCase(), x, y, opts.size || 11, fill, { tracking: 0.2, ...opts });
