// Builds assets/stats-dark.svg and assets/stats-light.svg from the GitHub GraphQL API.
// Run locally with:  GH_TOKEN=$(gh auth token) npm run stats
// Only public pull requests are listed, so nothing from a private repo can leak onto the profile.
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { person, themes } from '../profile.config.mjs';
import { text, fit, width, glyphDefs, resetGlyphs } from './lib/svg.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const login = process.env.GH_USER || person.login;
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!token) throw new Error('Set GH_TOKEN. Locally: GH_TOKEN=$(gh auth token) npm run stats');

const iso = (d) => d.toISOString().slice(0, 10);
const now = new Date();
const yearAgo = new Date(now); yearAgo.setFullYear(now.getFullYear() - 1);

const query = `
query($login: String!, $recent: String!, $year: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
  recent: search(query: $recent, type: ISSUE, first: 30) {
    nodes { ... on PullRequest { title mergedAt repository { nameWithOwner owner { login } } } }
  }
  year: search(query: $year, type: ISSUE, first: 100) {
    issueCount
    nodes { ... on PullRequest { repository { nameWithOwner primaryLanguage { name } } } }
  }
}`;

async function gql(variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-stats' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${JSON.stringify(json.errors || json)}`);
  return json.data;
}

const data = await gql({
  login,
  recent: `author:${login} is:pr is:merged is:public sort:updated-desc`,
  year: `author:${login} is:pr is:merged is:public merged:>=${iso(yearAgo)}`,
});

// ---- shape the numbers ----
const cal = data.user.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap((w) => w.contributionDays);
const weeks = cal.weeks.map((w) => w.contributionDays.reduce((a, d) => a + d.contributionCount, 0));

const activeWeeks = weeks.filter((v) => v > 0).length;
const repos = new Set(data.year.nodes.map((n) => n.repository?.nameWithOwner).filter(Boolean)).size;

const merged = data.recent.nodes
  .filter((n) => n.mergedAt && n.repository.owner.login.toLowerCase() !== login.toLowerCase())
  .sort((a, b) => b.mergedAt.localeCompare(a.mergedAt))
  .slice(0, 5);

const langCount = {};
for (const n of data.year.nodes) {
  const name = n.repository?.primaryLanguage?.name;
  if (name) langCount[name] = (langCount[name] || 0) + 1;
}
const langTotal = Object.values(langCount).reduce((a, b) => a + b, 0) || 1;
let langs = Object.entries(langCount).sort((a, b) => b[1] - a[1]);
if (langs.length > 4) {
  const rest = langs.slice(3).reduce((a, [, v]) => a + v, 0);
  langs = [...langs.slice(0, 3), ['Other', rest]];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (s) => `${MONTHS[Number(s.slice(5, 7)) - 1]} ${s.slice(8, 10)}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ---- draw ----
// A canvas with one selected frame named "Activity".
function draw(t) {
  resetGlyphs();
  const W = 960, H = 540;
  const FX = 36, FY = 58, FW = W - 72, FH = 436;          // the frame
  const L = FX + 28, R = FX + FW - 28;
  const o = [];

  o.push(`<defs>__GLYPHS__<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1" fill="${t.dot}"/></pattern><clipPath id="round"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>`);
  o.push(`<g clip-path="url(#round)"><rect width="${W}" height="${H}" fill="${t.canvas}"/><rect width="${W}" height="${H}" fill="url(#dots)"/></g>`);
  o.push(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.line}"/>`);

  // frame, label, selection outline, handles, size badge
  o.push(text('medium', 'Activity', FX, FY - 9, 11, t.selectText));
  o.push(`<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="${t.frame}"/>`);

  // headline
  o.push(text('display', 'Last twelve months', L, FY + 58, 36, t.text, { tracking: -0.03 }));
  o.push(text('sans', `github.com/${login}`, R, FY + 54, 12, t.faint, { anchor: 'end' }));

  // four numbers, each in its own tile
  const cells = [
    ['Contributions', String(cal.totalContributions)],
    ['Merged pull requests', String(data.year.issueCount)],
    ['Public repos shipped to', String(repos)],
    ['Active weeks', `${activeWeeks} of ${weeks.length}`],
  ];
  const gap = 10, cw = (R - L - gap * 3) / 4, cy = FY + 82;
  cells.forEach(([k, v], i) => {
    const x = L + i * (cw + gap);
    o.push(`<rect x="${x.toFixed(1)}" y="${cy}" width="${cw.toFixed(1)}" height="78" rx="9" fill="${t.panel}" stroke="${t.line}"/>`);
    o.push(text('medium', k, x + 14, cy + 25, 11, t.muted));
    o.push(text('display', v, x + 14, cy + 60, 28, t.text, { tracking: -0.02 }));
  });

  // left column: latest merged pull requests
  const colW = 440, ty = cy + 112;
  o.push(text('medium', 'Latest merged, public repos', L, ty, 11, t.faint));
  if (!merged.length) o.push(text('sans', 'No public pull requests merged yet.', L, ty + 30, 13, t.muted));
  merged.forEach((pr, i) => {
    const y = ty + 12 + i * 41;
    o.push(`<path d="M${L} ${y + 0.5}H${L + colW}" stroke="${t.line}"/>`);
    o.push(`<circle cx="${L + 5}" cy="${y + 21}" r="4" fill="${t.comp}"/>`);
    o.push(text('semibold', fit('semibold', pr.title, 12.5, colW - 80), L + 20, y + 18, 12.5, t.text));
    o.push(text('sans', fit('sans', pr.repository.nameWithOwner, 11.5, colW - 80), L + 20, y + 34, 11.5, t.muted));
    o.push(text('sans', day(pr.mergedAt), L + colW, y + 25, 11.5, t.faint, { anchor: 'end' }));
  });

  // right column: weekly chart
  const X = L + colW + 44, CW = R - X, top = ty + 14, base = ty + 116;
  o.push(text('medium', 'Weekly contributions', X, ty, 11, t.faint));
  o.push(text('sans', `Peak ${Math.max(...weeks)}`, R, ty, 11, t.faint, { anchor: 'end' }));
  const max = Math.max(1, ...weeks), step = CW / weeks.length, bw = Math.max(2, step - 2);
  o.push(`<path d="M${X} ${base + 0.5}H${R}" stroke="${t.line}"/>`);
  weeks.forEach((v, i) => {
    const h = v ? Math.max(2, (v / max) * (base - top)) : 0;
    if (h) o.push(`<rect x="${(X + i * step).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="1" fill="${v === max ? t.comp : t.select}"/>`);
  });
  o.push(text('sans', `${MONTHS[yearAgo.getMonth()]} ${yearAgo.getFullYear()}`, X, base + 17, 10.5, t.faint));
  o.push(text('sans', `${MONTHS[now.getMonth()]} ${now.getFullYear()}`, R, base + 17, 10.5, t.faint, { anchor: 'end' }));

  // right column: language share
  const ly = base + 50;
  const shades = [t.select, t.comp, t.muted, t.faint];
  o.push(text('medium', 'Languages, by merged pull request', X, ly, 11, t.faint));
  let bx = X;
  langs.forEach(([, v], i) => {
    const w = (v / langTotal) * CW;
    o.push(`<rect x="${bx.toFixed(1)}" y="${ly + 11}" width="${Math.max(0, w - 2).toFixed(1)}" height="8" rx="2" fill="${shades[i]}"/>`);
    bx += w;
  });
  let lx = X;
  langs.forEach(([name, v], i) => {
    const s = `${name} ${Math.round((v / langTotal) * 100)}%`;
    o.push(`<circle cx="${(lx + 4).toFixed(1)}" cy="${ly + 37}" r="4" fill="${shades[i]}"/>`);
    o.push(text('sans', s, lx + 13, ly + 41, 11.5, t.muted));
    lx += 13 + width('sans', s, 11.5) + 13;
  });
  if (!langs.length) o.push(text('sans', 'No data yet.', X, ly + 30, 12, t.muted));

  // selection outline on top of the frame content
  o.push(`<rect x="${FX}" y="${FY}" width="${FW}" height="${FH}" fill="none" stroke="${t.select}" stroke-width="1.5"/>`);
  for (const [x, y] of [[FX, FY], [FX + FW, FY], [FX, FY + FH], [FX + FW, FY + FH]])
    o.push(`<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" fill="#fff" stroke="${t.select}" stroke-width="1.5"/>`);
  const badge = `${FW} × ${FH}`, bwid = width('medium', badge, 10.5) + 12;
  o.push(`<rect x="${(W / 2 - bwid / 2).toFixed(1)}" y="${FY + FH + 8}" width="${bwid.toFixed(1)}" height="18" rx="3" fill="${t.select}"/>`);
  o.push(text('medium', badge, W / 2, FY + FH + 21, 10.5, '#ffffff', { anchor: 'middle' }));

  const title = `GitHub activity for ${login}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${o.join('').replace('__GLYPHS__', glyphDefs())}</svg>\n`;
}

await mkdir(path.join(root, 'assets'), { recursive: true });
for (const mode of ['dark', 'light']) {
  await writeFile(path.join(root, 'assets', `stats-${mode}.svg`), draw(themes[mode]));
}
console.log(`stats: ${cal.totalContributions} contributions, ${data.year.issueCount} merged PRs, ${merged.length} listed`);
