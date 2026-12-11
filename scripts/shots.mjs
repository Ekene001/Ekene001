// Captures the live site of each featured product into assets/shots.
// Run `npm run shots`, then `npm run render`.
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { products } from '../profile.config.mjs';
import { launch } from './lib/browser.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'assets', 'shots');
await mkdir(out, { recursive: true });

const browser = await launch();
for (const p of products) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await page.goto(p.url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500)); // let entrance animations settle
  await page.screenshot({ path: path.join(out, p.shot), type: 'png' });
  console.log('shot', p.shot);
  await page.close();
}
await browser.close();
