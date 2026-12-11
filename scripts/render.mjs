// Draws every card in design/cards.mjs to assets/dark and assets/light, then rewrites README.md.
import { mkdir, writeFile, stat, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { themes } from '../profile.config.mjs';
import { cards } from '../design/cards.mjs';
import { launch } from './lib/browser.mjs';
import { writeReadme } from './readme.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const design = path.join(root, 'design');
const tmp = path.join(design, '.card.html'); // lives in design/ so relative font URLs resolve

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shotInfo = new Map();
async function shot(p) {
  const file = path.join(root, 'assets', 'shots', p.shot);
  const { mtime } = await stat(file);
  return { url: pathToFileURL(file).href, captured: `${MONTHS[mtime.getMonth()]} ${mtime.getFullYear()}` };
}

const browser = await launch();
const page = await browser.newPage();
await page.setViewport({ width: 1000, height: 800, deviceScaleFactor: 2 });

const { products } = await import('../profile.config.mjs');
for (const p of products) shotInfo.set(p.id, await shot(p));

for (const mode of ['dark', 'light']) {
  const out = path.join(root, 'assets', mode);
  await mkdir(out, { recursive: true });
  for (const card of cards(themes[mode], mode, (p) => shotInfo.get(p.id))) {
    await writeFile(tmp, card.html);
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const el = await page.$('#card');
    await el.screenshot({ path: path.join(out, `${card.file}.webp`), type: 'webp', quality: 92, omitBackground: true });
    console.log(mode, card.file);
  }
}
await browser.close();
await rm(tmp, { force: true });
await writeReadme(root);
console.log('README.md written');
