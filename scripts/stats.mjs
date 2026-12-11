// Builds assets/stats-dark.svg and assets/stats-light.svg from the GitHub GraphQL API.
// Run locally with:  GH_TOKEN=$(gh auth token) npm run stats
// Only public pull requests are listed, so nothing from a private repo can leak onto the profile.
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { person, themes, sheets } from '../profile.config.mjs';
import { text, label, fit, width, glyphDefs, resetGlyphs } from './lib/svg.mjs';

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
const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// ---- draw ----
function draw(t, mode) {
  resetGlyphs();
  const W = 960, H = 532, L = 41, R = W - 41;
  const accent = mode === 'dark' ? '#2fe0a6' : '#0b8f63';
  const shades = [accent, t.text, t.muted, t.faint];
  const o = [];

  o.push(`<defs>__GLYPHS__<pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0V24M0 24H24" stroke="${t.grid}" fill="none"/></pattern></defs>`);
  o.push(`<rect width="${W}" height="${H}" fill="${t.bg}"/><rect width="${W}" height="${H}" fill="url(#grid)"/>`);
  o.push(`<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${t.line}"/>`);
  // header strip
  o.push(`<rect x="1" y="1" width="${W - 2}" height="47" fill="${t.bg}"/><path d="M0 48.5H${W}" stroke="${t.line}"/>`);
  o.push(`<rect x="${L}" y="20" width="8" height="8" fill="${t.text}"/>`);
  o.push(label('Activity', L + 18, 28, t.muted));
  o.push(label(`Sheet ${pad(sheets.stats)} / ${pad(sheets.total)}`, R, 28, t.muted, { anchor: 'end' }));
  // registration marks
  for (const [x, y] of [[19, 19], [W - 19, 19], [19, H - 19], [W - 19, H - 19]])
    o.push(`<path d="M${x - 5.5} ${y}h11M${x} ${y - 5.5}v11" stroke="${t.faint}"/>`);

  // headline
  const h1 = 'Last twelve ';
  o.push(text('serif', h1, L, 118, 56, t.text));
  o.push(text('italic', 'months', L + width('serif', h1, 56), 118, 56, t.text));

  // four numbers
  const cells = [
    ['Contributions', String(cal.totalContributions)],
    ['Merged pull requests', String(data.year.issueCount)],
    ['Public repos shipped to', String(repos)],
    ['Active weeks', `${activeWeeks} of ${weeks.length}`],
  ];
  const cw = (R - L) / 4;
  o.push(`<path d="M${L} 150.5H${R}M${L} 236.5H${R}" stroke="${t.line}"/>`);
  cells.forEach(([k, v], i) => {
    const x = L + i * cw;
    if (i) o.push(`<path d="M${x - 0.5} 150V236" stroke="${t.line}"/>`);
    o.push(label(k, x + (i ? 20 : 0), 177, t.muted, { size: 10 }));
    o.push(text('serif', v, x + (i ? 20 : 0), 220, 38, t.text));
  });

  // left column: latest merged pull requests
  const colW = 470;
  o.push(label('Latest merged, public repos', L, 274, t.muted, { size: 10 }));
  o.push(`<path d="M${L} 288.5H${L + colW}" stroke="${t.lineStrong}"/>`);
  if (!merged.length) o.push(text('sans', 'No public pull requests merged yet.', L, 316, 14, t.muted));
  merged.forEach((pr, i) => {
    const y = 289 + i * 40;
    o.push(`<path d="M${L} ${y + 40.5}H${L + colW}" stroke="${t.line}"/>`);
    o.push(label(day(pr.mergedAt), L, y + 25, t.faint, { size: 10 }));
    const repo = fit('mono', pr.repository.nameWithOwner, 10, colW - 70);
    o.push(text('mono', repo, L + 70, y + 16, 10, accent, { tracking: 0.04 }));
    o.push(text('medium', fit('medium', pr.title, 13.5, colW - 70), L + 70, y + 33, 13.5, t.text));
  });

  // right column: weekly chart
  const X = 560, CW = R - X, base = 398, top = 292;
  o.push(label('Weekly contributions', X, 274, t.muted, { size: 10 }));
  o.push(label(`Peak ${Math.max(...weeks)}`, R, 274, t.faint, { size: 10, anchor: 'end' }));
  const max = Math.max(1, ...weeks), step = CW / weeks.length, bw = Math.max(2, step - 2);
  o.push(`<path d="M${X} ${base + 0.5}H${R}" stroke="${t.lineStrong}"/>`);
  weeks.forEach((v, i) => {
    const h = v ? Math.max(2, (v / max) * (base - top)) : 0;
    if (h) o.push(`<rect x="${(X + i * step).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" fill="${v === max ? accent : t.muted}"/>`);
  });
  o.push(label(`${MONTHS[yearAgo.getMonth()]} ${yearAgo.getFullYear()}`, X, base + 18, t.faint, { size: 9 }));
  o.push(label(`${MONTHS[now.getMonth()]} ${now.getFullYear()}`, R, base + 18, t.faint, { size: 9, anchor: 'end' }));

  // right column: language share
  o.push(label('Languages, by merged pull request', X, 448, t.muted, { size: 10 }));
  let bx = X;
  langs.forEach(([, v], i) => {
    const w = (v / langTotal) * CW;
    o.push(`<rect x="${bx.toFixed(1)}" y="460" width="${Math.max(0, w - 2).toFixed(1)}" height="8" fill="${shades[i]}"/>`);
    bx += w;
  });
  let lx = X;
  langs.forEach(([name, v], i) => {
    const s = `${name} ${Math.round((v / langTotal) * 100)}%`;
    o.push(`<rect x="${lx.toFixed(1)}" y="483" width="7" height="7" fill="${shades[i]}"/>`);
    o.push(text('sans', s, lx + 12, 491, 12, t.muted));
    lx += 12 + width('sans', s, 12) + 14;
  });
  if (!langs.length) o.push(text('sans', 'No data yet.', X, 480, 12.5, t.muted));

  const title = `GitHub activity for ${login}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${o.join('').replace('__GLYPHS__', glyphDefs())}</svg>\n`;
}

await mkdir(path.join(root, 'assets'), { recursive: true });
for (const mode of ['dark', 'light']) {
  await writeFile(path.join(root, 'assets', `stats-${mode}.svg`), draw(themes[mode], mode));
}
console.log(`stats: ${cal.totalContributions} contributions, ${data.year.issueCount} merged PRs, ${merged.length} listed`);
