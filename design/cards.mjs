// Every card on the profile, as HTML. scripts/render.mjs screenshots each one at 2x.
// Layout: engineering drawing sheets. Header strip, 24px drafting grid, registration marks.
import { person, products, more, stack, contacts, sheets } from '../profile.config.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pad = (n) => String(n).padStart(2, '0');

const css = (t) => `
@font-face{font-family:'Serif';src:url('fonts/instrument-serif-latin-400-normal.woff');font-style:normal}
@font-face{font-family:'Serif';src:url('fonts/instrument-serif-latin-400-italic.woff');font-style:italic}
@font-face{font-family:'Geist';src:url('fonts/geist-latin-400-normal.woff');font-weight:400}
@font-face{font-family:'Geist';src:url('fonts/geist-latin-500-normal.woff');font-weight:500}
@font-face{font-family:'Mono';src:url('fonts/geist-mono-latin-500-normal.woff')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${t.bg}}
body{font-family:'Geist',sans-serif;color:${t.text};-webkit-font-smoothing:antialiased}
.sheet{position:relative;overflow:hidden;background-color:${t.bg};border:1px solid ${t.line};
  background-image:linear-gradient(${t.grid} 1px,transparent 1px),linear-gradient(90deg,${t.grid} 1px,transparent 1px);
  background-size:24px 24px;background-position:-1px -1px}
.strip{height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 41px;
  border-bottom:1px solid ${t.line};background:${t.bg}}
.mono{font-family:'Mono',monospace;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:${t.muted};white-space:nowrap}
.faint{color:${t.faint}}
.sq{display:inline-block;width:8px;height:8px;background:${t.text};margin-right:10px;vertical-align:0}
.sq.hollow{background:transparent;border:1.5px solid ${t.text}}
.serif{font-family:'Serif',serif;font-weight:400}
.reg{position:absolute;width:11px;height:11px}
.reg:before,.reg:after{content:'';position:absolute;background:${t.faint}}
.reg:before{left:5px;top:0;width:1px;height:11px}
.reg:after{top:5px;left:0;height:1px;width:11px}
.reg.tl{left:13px;top:13px}.reg.tr{right:13px;top:13px}.reg.bl{left:13px;bottom:13px}.reg.br{right:13px;bottom:13px}
.arrow{width:11px;height:11px}
`;

const reg = '<i class="reg tl"></i><i class="reg tr"></i><i class="reg bl"></i><i class="reg br"></i>';
const arrow = (color) =>
  `<svg class="arrow" viewBox="0 0 11 11" fill="none" stroke="${color}" stroke-width="1.4"><path d="M1 10 10 1M3.5 1H10v6.5"/></svg>`;

const page = (t, width, body, extra = '') =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}${extra}</style></head>` +
  `<body><div id="card" class="sheet" style="width:${width}px">${body}</div></body></html>`;

// ---------- Sheet 01: hero ----------
function hero(t, mode) {
  const nodeH = 56, gap = 14, top = 82 + (3 - Math.min(3, products.length)) * 24;
  const nodes = products.map((p, i) => ({ ...p, y: top + i * (nodeH + gap), c: p.color[mode] }));
  const busX = 300, blockY = top + nodes.length * (nodeH + gap) + 10;
  const wires = nodes.map((n) => {
    const y = n.y + nodeH / 2;
    return `<rect x="248" y="${y - 3}" width="3" height="6" fill="${n.c}"/>` +
      `<path d="M251 ${y}H${busX}" stroke="${t.lineStrong}"/><circle cx="${busX}" cy="${y}" r="3" fill="${t.text}"/>`;
  }).join('');
  const firstY = nodes[0].y + nodeH / 2;
  const extra = `
.hero-body{position:relative;height:440px}
.name{position:absolute;left:41px;top:34px;font-size:128px;line-height:.9;letter-spacing:-.02em}
.name i{display:block;margin-left:-4px}
.line{position:absolute;left:41px;top:306px;width:500px;font-size:19px;line-height:1.45;font-weight:500}
.line span{color:${t.muted};font-weight:400}
.diagram{position:absolute;left:591px;top:0;width:330px;height:440px}
.node{position:absolute;left:0;width:248px;height:${nodeH}px;border:1px solid ${t.lineStrong};background:${t.panel};padding:11px 16px}
.node b{font-weight:500;font-size:16px;display:flex;align-items:center}
.node b i{width:8px;height:8px;margin-right:10px;display:inline-block}
.node .mono{font-size:9.5px;margin:5px 0 0 18px;display:block}
.node em{position:absolute;right:16px;top:13px;font-style:normal}
.net{position:absolute;left:0;width:330px;height:54px;background:${t.text};color:${t.bg};display:flex;align-items:center;justify-content:space-between;padding:0 17px}
.net .serif{font-size:30px;font-style:italic}
.net .mono{color:${t.bg};font-size:10px}
.block{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;height:72px;border-top:1px solid ${t.line};background:${t.bg}}
.block div{padding:15px 0 0 22px;border-left:1px solid ${t.line}}
.block div:first-child{border-left:0;padding-left:41px}
.block p{font-size:15px;font-weight:500;margin-top:9px}
.block .mono{font-size:10px}`;
  return page(t, 960, `
<div class="strip"><span class="mono"><i class="sq"></i>${esc(person.login)} &nbsp;/&nbsp; Profile</span><span class="mono">${esc(person.strapline)}</span></div>
<div class="hero-body">
  <h1 class="name serif">${esc(person.first)}<i>${esc(person.last)}</i></h1>
  <p class="line">${esc(person.lead)} <span>${esc(person.tail)}</span></p>
  <div class="diagram">
    <span class="mono" style="position:absolute;left:0;top:${top - 28}px">Now shipping</span>
    ${nodes.map((n, i) => `<div class="node" style="top:${n.y}px"><b><i style="background:${n.c}"></i>${esc(n.name)}</b><span class="mono">${esc(n.index)}</span><em class="mono faint">${pad(i + 1)}</em></div>`).join('')}
    <svg style="position:absolute;left:0;top:0" width="330" height="440" fill="none">
      ${wires}
      <path d="M${busX} ${firstY}V${blockY - 7}" stroke="${t.lineStrong}"/>
      <path d="M${busX - 5} ${blockY - 8}h10l-5 8z" fill="${t.text}"/>
    </svg>
    <div class="net" style="top:${blockY}px"><span class="serif">Stellar</span><span class="mono">Network</span></div>
  </div>
</div>
<div class="block">
  <div><span class="mono">Role</span><p>${esc(person.role)}</p></div>
  <div><span class="mono">Discipline</span><p>${esc(person.discipline)}</p></div>
  <div><span class="mono">Based in</span><p>${esc(person.location)}</p></div>
  <div><span class="mono">Sheet</span><p>${pad(sheets.hero)} of ${pad(sheets.total)}</p></div>
</div>${reg}`, extra);
}

// ---------- Product sheets ----------
function product(t, mode, p, i, shotUrl, captured) {
  const c = p.color[mode];
  const flip = i % 2 === 1; // sides alternate
  const tint = mode === 'dark' ? `color-mix(in srgb, ${c} 13%, ${t.bg})` : `color-mix(in srgb, ${c} 9%, ${t.bg})`;
  const tintGrid = mode === 'dark' ? `color-mix(in srgb, ${c} 30%, ${t.bg})` : `color-mix(in srgb, ${c} 24%, ${t.bg})`;
  const extra = `
.body{display:flex;height:512px;flex-direction:${flip ? 'row-reverse' : 'row'}}
.text{width:470px;padding:34px 40px 0 41px;position:relative}
.text h2{font-size:84px;line-height:1;letter-spacing:-.015em}
.text .lede{font-size:16px;line-height:1.55;color:${t.muted};margin-top:18px}
.rows{margin-top:24px;border-top:1px solid ${t.line}}
.rows div{display:flex;align-items:center;height:34px;border-bottom:1px solid ${t.line};font-size:14px}
.rows .mono{width:26px;font-size:10px;color:${t.faint}}
.rows b{font-weight:500;flex:1}
.rows span.v{color:${t.muted}}
.box{position:absolute;left:41px;right:40px;bottom:34px;border:1px solid ${t.lineStrong};background:${t.bg}}
.box div{display:flex;align-items:center;height:41px;padding:0 15px;font-size:14px;font-weight:500}
.box div+div{border-top:1px solid ${t.lineStrong};border-left:3px solid ${c};padding-left:12px}
.box .mono{width:70px}
.box .host{font-family:'Mono';color:${c};flex:1;letter-spacing:.04em;font-size:13px}
.panel{flex:1;position:relative;background-color:${tint};border-${flip ? 'right' : 'left'}:1px solid ${t.line};
  background-image:linear-gradient(${tintGrid} 1px,transparent 1px),linear-gradient(90deg,${tintGrid} 1px,transparent 1px);background-size:24px 24px}
.frame{position:absolute;left:38px;top:108px;width:404px;height:253px}
.frame img{position:relative;display:block;width:404px;height:253px;object-fit:cover;object-position:top;border:1px solid ${c};background:${t.bg}}
.frame:before{content:'';position:absolute;left:10px;top:10px;width:404px;height:253px;background:${c}}
.crop{position:absolute;width:12px;height:12px;border:0 solid ${t.muted}}
.crop.a{left:-10px;top:-10px;border-width:1px 0 0 1px}.crop.b{right:-20px;top:-10px;border-width:1px 1px 0 0}
.crop.c{left:-10px;bottom:-20px;border-width:0 0 1px 1px}.crop.d{right:-20px;bottom:-20px;border-width:0 1px 1px 0}
.cap{position:absolute;left:0;right:0;top:392px;text-align:center}`;
  return page(t, 960, `
<div class="strip"><span class="mono"><i class="sq" style="background:${c}"></i><span style="color:${c}">Fig. ${pad(i + 1)}</span> &nbsp;&nbsp;&nbsp; ${esc(p.kicker)}</span><span class="mono">Sheet ${pad(sheets[p.id])} / ${pad(sheets.total)}</span></div>
<div class="body">
  <div class="text">
    <h2 class="serif">${esc(p.name)}</h2>
    <p class="lede">${esc(p.body)}</p>
    <div class="rows">${p.rows.map(([k, v], j) => `<div><span class="mono">${'ABCDEF'[j]}</span><b>${esc(k)}</b><span class="v">${esc(v)}</span></div>`).join('')}</div>
    <div class="box">
      <div><span class="mono">Stack</span>${p.tags.map(esc).join(' · ')}</div>
      <div><span class="mono">Visit</span><span class="host">${esc(p.host)}</span>${arrow(c)}</div>
    </div>
  </div>
  <div class="panel">
    <div class="frame"><img src="${shotUrl}"><i class="crop a"></i><i class="crop b"></i><i class="crop c"></i><i class="crop d"></i></div>
    <div class="cap mono">${esc(p.host)} &nbsp;·&nbsp; Captured ${esc(captured)}</div>
  </div>
</div>${reg}`, extra);
}

// ---------- Small cards ----------
function small(t, m, j) {
  const extra = `
.in{padding:28px 31px 26px;height:210px;position:relative}
.top{display:flex;justify-content:space-between;align-items:center}
.top span:last-child{display:flex;align-items:center;gap:12px}
h3{font-size:42px;line-height:1;margin-top:16px;letter-spacing:-.01em}
p{font-size:14px;line-height:1.5;color:${t.muted};margin-top:10px}
.tags{position:absolute;left:31px;bottom:24px;color:${t.faint};font-size:10px}`;
  return page(t, 474, `
<div class="in">
  <div class="top"><span class="mono"><i class="sq hollow"></i>${esc(m.label)}</span><span class="mono">${pad(sheets.more)}.${j + 1} ${arrow(t.muted)}</span></div>
  <h3 class="serif">${esc(m.name)}</h3>
  <p>${esc(m.body)}</p>
  <span class="tags mono">${m.tags.map(esc).join(' &nbsp;/&nbsp; ')}</span>
</div>${reg}`, extra);
}

// ---------- Bill of materials ----------
function bom(t, mode) {
  const all = [...products.map((p) => ({ ...p, c: p.color[mode] })), ...more];
  const usedIn = (parts) => all.filter((p) => (p.uses || p.tags).some((x) => parts.includes(x)));
  const extra = `
.in{padding:30px 41px 34px}
h2{font-size:56px;line-height:1;letter-spacing:-.015em}
table{width:100%;border-collapse:collapse;margin-top:36px}
th{text-align:left;font-weight:500;padding-bottom:11px;border-bottom:1px solid ${t.lineStrong}}
td{padding:17px 0;border-bottom:1px solid ${t.line};vertical-align:middle;font-size:15px;line-height:1.5}
td.no{width:62px}td.layer{width:138px;font-weight:500}td.parts{width:318px;padding-right:30px}
.u{display:inline-flex;align-items:center;color:${t.muted};font-size:14px;margin-right:14px;white-space:nowrap}
.u i{width:7px;height:7px;margin-right:7px;display:inline-block}
.u i.h{border:1.5px solid ${t.muted}}`;
  return page(t, 960, `
<div class="strip"><span class="mono"><i class="sq"></i>Stack</span><span class="mono">Sheet ${pad(sheets.stack)} / ${pad(sheets.total)}</span></div>
<div class="in">
  <h2 class="serif">Bill of <i>materials</i></h2>
  <table>
    <tr><th class="mono">No.</th><th class="mono">Layer</th><th class="mono">Parts</th><th class="mono">Used in</th></tr>
    ${stack.map(([layer, parts], i) => `<tr><td class="no mono faint">${pad(i + 1)}</td><td class="layer">${esc(layer)}</td><td class="parts">${parts.map(esc).join(', ')}</td><td>${usedIn(parts).map((p) => `<span class="u"><i ${p.c ? `style="background:${p.c}"` : 'class="h"'}></i>${esc(p.name)}</span>`).join('')}</td></tr>`).join('')}
  </table>
</div>${reg}`, extra);
}

// ---------- Contact cards ----------
function contact(t, c) {
  const extra = `
.in{height:76px;padding:17px 24px;position:relative}
p{font-size:17px;font-weight:500;margin-top:7px}
.arrow{position:absolute;right:24px;top:32px;width:12px;height:12px}`;
  return page(t, 312, `<div class="in"><span class="mono" style="font-size:10px">${esc(c.label)}</span><p>${esc(c.handle)}</p>${arrow(t.muted)}</div>`, extra);
}

// The full list of cards to draw, per theme.
export function cards(t, mode, shot) {
  return [
    { file: 'hero', html: hero(t, mode) },
    ...products.map((p, i) => ({ file: p.id, html: product(t, mode, p, i, shot(p).url, shot(p).captured) })),
    ...more.map((m, j) => ({ file: `more-${m.id}`, html: small(t, m, j) })),
    { file: 'stack', html: bom(t, mode) },
    ...contacts.map((c) => ({ file: `c-${c.id}`, html: contact(t, c) })),
  ];
}
