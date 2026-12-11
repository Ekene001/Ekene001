// Every card on the profile, as HTML. scripts/render.mjs screenshots each one at 2x.
// Look: a design-tool canvas. Named frames, a blue selection outline with handles,
// a layers panel, an inspector, comment pins and a cursor with a name tag.
import { person, products, more, stack, contacts } from '../profile.config.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const css = (t) => `
@font-face{font-family:'Display';src:url('fonts/bricolage-grotesque-latin-700-normal.woff')}
@font-face{font-family:'Inter';src:url('fonts/inter-latin-400-normal.woff');font-weight:400}
@font-face{font-family:'Inter';src:url('fonts/inter-latin-500-normal.woff');font-weight:500}
@font-face{font-family:'Inter';src:url('fonts/inter-latin-600-normal.woff');font-weight:600}
@font-face{font-family:'Mono';src:url('fonts/geist-mono-latin-500-normal.woff')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent}
body{font-family:'Inter',sans-serif;color:${t.text};font-size:13px;-webkit-font-smoothing:antialiased}
.canvas{position:relative;overflow:hidden;border-radius:14px;background-color:${t.canvas};border:1px solid ${t.line};
  background-image:radial-gradient(${t.dot} 1px,transparent 1px);background-size:16px 16px}
.display{font-family:'Display',sans-serif;font-weight:700;letter-spacing:-.03em}
.mono{font-family:'Mono',monospace}
.muted{color:${t.muted}}.faint{color:${t.faint}}
.flabel{position:absolute;font-size:11px;font-weight:500;color:${t.selectText};white-space:nowrap}
.flabel.idle{color:${t.faint}}
.sel{position:absolute;border:1.5px solid ${t.select}}
.sel i{position:absolute;width:7px;height:7px;background:#fff;border:1.5px solid ${t.select}}
.sel i:nth-child(1){left:-4px;top:-4px}.sel i:nth-child(2){right:-4px;top:-4px}
.sel i:nth-child(3){left:-4px;bottom:-4px}.sel i:nth-child(4){right:-4px;bottom:-4px}
.dim{position:absolute;transform:translateX(-50%);background:${t.select};color:#fff;font-size:10.5px;font-weight:500;
  padding:2px 6px;border-radius:3px;white-space:nowrap}
.cursor{position:absolute}
.cursor span{position:absolute;left:13px;top:15px;color:#fff;font-size:11px;font-weight:500;padding:3px 8px;border-radius:2px 10px 10px 10px;white-space:nowrap}
.chip{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:5px;background:${t.panel2};
  border:1px solid ${t.line};font-size:12px;font-weight:500;white-space:nowrap}
.pin{position:absolute;width:28px;height:28px;border-radius:14px 14px 14px 2px;background:${t.panel};border:1px solid ${t.line};
  box-shadow:0 2px 8px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center}
.pin b{width:20px;height:20px;border-radius:50%;color:#fff;font-size:10.5px;font-weight:600;display:flex;align-items:center;justify-content:center}
`;

const handles = '<i></i><i></i><i></i><i></i>';
const cursor = (x, y, name, color) =>
  `<div class="cursor" style="left:${x}px;top:${y}px"><svg width="16" height="18" viewBox="0 0 16 18"><path d="M1.5 1.5v13l3.7-3.2 2.6 5.4 2.2-1-2.6-5.4h4.9z" fill="${color}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg><span style="background:${color}">${esc(name)}</span></div>`;
const frameIcon = (c) => `<svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="${c}" stroke-width="1.1"><path d="M3 0v11M8 0v11M0 3h11M0 8h11"/></svg>`;
const compIcon = (c) => `<svg width="11" height="11" viewBox="0 0 11 11" fill="${c}"><path d="M5.5 0 7.6 2.1 5.5 4.2 3.4 2.1zM5.5 6.8l2.1 2.1L5.5 11 3.4 8.9zM2.1 3.4l2.1 2.1-2.1 2.1L0 5.5zM8.9 3.4 11 5.5 8.9 7.6 6.8 5.5z"/></svg>`;
const arrow = (c) => `<svg width="10" height="10" viewBox="0 0 11 11" fill="none" stroke="${c}" stroke-width="1.5"><path d="M1 10 10 1M3.5 1H10v6.5"/></svg>`;

const page = (t, width, body, extra = '') =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css(t)}${extra}</style></head>` +
  `<body><div id="card" class="canvas" style="width:${width}px">${body}</div></body></html>`;

// ---------- Hero: the whole editor ----------
function hero(t, mode) {
  const layers = ['Hero', ...products.map((p) => p.name), 'Open source', 'Stack', 'Activity', 'Contact'];
  const tools = [
    'M2 1v11l3-2.6 2 4.4 1.8-.8-2-4.4H11z',                // move
    'M4 1v12M10 1v12M1 4h12M1 10h12',                        // frame
    'M2 2h10v10H2z',                                         // shape
    'M2 12 9 2l3 3-7 7H2z',                                  // pen
    'M3 2.5h8M7 2.5V12',                                     // text
    'M2 2h10v7H7l-3 3V9H2z',                                 // comment
  ];
  const extra = `
.bar{height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:${t.panel};border-bottom:1px solid ${t.line}}
.tools{display:flex;gap:4px;align-items:center}
.tool{width:28px;height:28px;border-radius:6px;display:flex;align-items:center;justify-content:center}
.tool.on{background:${t.select}}
.file{font-size:12.5px;font-weight:500}.file span{color:${t.faint};font-weight:400}
.right{display:flex;align-items:center;gap:10px}
.av{width:24px;height:24px;border-radius:50%;border:2px solid ${t.panel};margin-left:-8px;color:#fff;font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center}
.share{background:${t.select};color:#fff;font-weight:500;font-size:12px;padding:6px 12px;border-radius:6px}
.main{display:flex;height:476px}
.side{width:196px;background:${t.panel};padding:12px 0}
.side.l{border-right:1px solid ${t.line}}.side.r{border-left:1px solid ${t.line}}
.tabs{display:flex;gap:14px;padding:0 14px 11px;border-bottom:1px solid ${t.line};font-size:12px;font-weight:500}
.tabs span+span{color:${t.faint}}
.sec{padding:12px 14px 4px;font-size:11px;font-weight:500;color:${t.faint}}
.layer{display:flex;align-items:center;gap:9px;height:30px;padding:0 14px;font-size:12px}
.layer.on{background:color-mix(in srgb, ${t.select} ${mode === 'dark' ? 32 : 16}%, ${t.panel});font-weight:500}
.prop{padding:5px 14px}
.prop small{display:block;font-size:10.5px;color:${t.faint};margin-bottom:4px}
.prop div{background:${t.panel2};border:1px solid ${t.line};border-radius:5px;padding:6px 9px;font-size:12px;font-weight:500;display:flex;align-items:center;gap:8px}
.prop i{width:12px;height:12px;border-radius:3px;display:inline-block}
.stage{flex:1;position:relative}
.frame{position:absolute;left:36px;top:66px;width:496px;height:292px;background:${t.frame};padding:30px 34px}
.frame h1{font-size:82px;line-height:.92}
.frame p{font-size:15px;line-height:1.5;font-weight:500;margin-top:20px;width:400px}
.frame p span{color:${t.muted};font-weight:400}
.ship{position:absolute;left:36px;top:404px;display:flex;align-items:center;gap:8px}
.ship small{font-size:11px;color:${t.faint};margin-right:4px}
.ship .chip{height:30px;gap:7px;background:${t.panel}}
.ship .chip i{width:8px;height:8px;border-radius:2px}
.ship .chip span{color:${t.faint};font-weight:400}`;
  const props = [['Role', person.role], ['Discipline', person.discipline], ['Based in', person.location]];
  return page(t, 960, `
<div class="bar">
  <div class="tools">${tools.map((d, i) => `<div class="tool${i === 0 ? ' on' : ''}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="${i === 0 ? '#fff' : t.muted}" stroke-width="1.3" stroke-linejoin="round"><path d="${d}"/></svg></div>`).join('')}</div>
  <div class="file"><span>${esc(person.login)} /</span> Profile</div>
  <div class="right"><div style="display:flex;padding-left:8px"><div class="av" style="background:${t.comp}">${esc(person.first[0])}</div>${products.map((p) => `<div class="av" style="background:${p.color.light}">${esc(p.name[0])}</div>`).join('')}</div><div class="share">Share</div><span class="faint" style="font-size:12px">100%</span></div>
</div>
<div class="main">
  <div class="side l">
    <div class="tabs"><span>Layers</span><span>Assets</span></div>
    <div class="sec">Profile</div>
    ${layers.map((l, i) => `<div class="layer${i === 0 ? ' on' : ''}">${frameIcon(i === 0 ? t.selectText : t.faint)}${esc(l)}</div>`).join('')}
  </div>
  <div class="stage">
    <span class="flabel" style="left:36px;top:46px">Hero</span>
    <div class="frame"><h1 class="display">${esc(person.first)}<br>${esc(person.last)}</h1><p>${esc(person.lead)} <span>${esc(person.tail)}</span></p></div>
    <div class="sel" style="left:36px;top:66px;width:496px;height:292px">${handles}</div>
    <span class="dim" style="left:284px;top:366px">496 × 292</span>
    <div class="ship"><small>Now shipping</small>${products.map((p) => `<span class="chip"><i style="background:${p.color[mode]}"></i>${esc(p.name)} <span>${esc(p.index)}</span></span>`).join('')}</div>
    ${cursor(470, 300, person.first, t.comp)}
  </div>
  <div class="side r">
    <div class="tabs"><span>Design</span><span>Prototype</span></div>
    <div class="sec">Frame</div>
    ${props.map(([k, v]) => `<div class="prop"><small>${esc(k)}</small><div>${esc(v)}</div></div>`).join('')}
    <div class="sec" style="padding-top:16px">Building on</div>
    <div class="prop"><div><i style="background:${t.text}"></i>Stellar</div></div>
    <div class="sec" style="padding-top:16px">Selection colors</div>
    <div class="prop"><div class="mono" style="font-size:11px"><i style="background:${t.select}"></i>${t.select.slice(1).toUpperCase()}<i style="background:${t.comp};margin-left:auto"></i></div></div>
  </div>
</div>`, extra);
}

// ---------- Work: a screenshot frame beside an inspect panel ----------
function product(t, mode, p, i, shotUrl, captured) {
  const c = p.color[mode];
  const flip = i % 2 === 1;
  const fx = flip ? 404 : 36;      // frame x
  const px = flip ? 36 : 592;      // panel x
  const extra = `
.shot{position:absolute;left:${fx}px;top:72px;width:520px;height:325px;background:${t.frame}}
.shot img{display:block;width:520px;height:325px;object-fit:cover;object-position:top}
.cap{position:absolute;left:${fx}px;top:446px;font-size:11px;color:${t.faint}}
.panel{position:absolute;left:${px}px;top:36px;width:332px;height:428px;background:${t.panel};border:1px solid ${t.line};border-radius:12px;padding:22px 22px 0}
.kind{display:flex;align-items:center;gap:7px;font-size:11.5px;font-weight:500;color:${t.comp}}
.panel h2{font-size:44px;line-height:1;margin-top:12px}
.panel p{font-size:13.5px;line-height:1.5;color:${t.muted};margin-top:12px}
.rows{margin-top:16px;border-top:1px solid ${t.line}}
.rows div{display:flex;justify-content:space-between;align-items:center;height:32px;border-bottom:1px solid ${t.line};font-size:12.5px}
.rows b{font-weight:500}
.tags{display:flex;gap:6px;margin-top:14px;flex-wrap:wrap}
.tags .chip{height:22px;font-size:11px;padding:0 7px}
.visit{position:absolute;left:22px;right:22px;bottom:20px;height:34px;border-radius:7px;background:${c};color:${mode === 'dark' ? '#0c0c0c' : '#fff'};
  display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-weight:600;font-size:12.5px}`;
  return page(t, 960, `
<div style="height:500px">
  <span class="flabel" style="left:${fx}px;top:52px">${esc(p.name)} / Desktop</span>
  <div class="shot"><img src="${shotUrl}"></div>
  <div class="sel" style="left:${fx}px;top:72px;width:520px;height:325px">${handles}</div>
  <span class="dim" style="left:${fx + 260}px;top:405px">1440 × 900</span>
  <span class="cap">${esc(p.host)} · captured ${esc(captured)}</span>
  <div class="pin" style="left:${fx + 478}px;top:${72 + 20}px"><b style="background:${t.comp}">${esc(person.first[0])}</b></div>
  ${cursor(fx + 330, 300, person.first, t.comp)}
  <div class="panel">
    <div class="kind">${compIcon(t.comp)}${esc(p.kicker)}</div>
    <h2 class="display">${esc(p.name)}</h2>
    <p>${esc(p.body)}</p>
    <div class="rows">${p.rows.map(([k, v]) => `<div><b>${esc(k)}</b><span class="muted">${esc(v)}</span></div>`).join('')}</div>
    <div class="tags">${p.tags.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>
    <div class="visit"><span>${esc(p.host)}</span>${arrow(mode === 'dark' ? '#0c0c0c' : '#fff')}</div>
  </div>
</div>`, extra);
}

// ---------- Open source: component cards ----------
function small(t, m) {
  const pr = (m.url.match(/pull\/(\d+)/) || [])[1];
  const extra = `
.comp{position:absolute;left:18px;top:34px;right:18px;bottom:18px;border:1.5px dashed ${t.comp};border-radius:8px;background:${t.frame};padding:16px 18px}
.comp h3{font-size:28px;line-height:1}
.comp p{font-size:13px;line-height:1.5;color:${t.muted};margin-top:8px}
.foot{position:absolute;left:18px;right:18px;bottom:14px;display:flex;align-items:center;gap:6px}
.foot .chip{height:22px;font-size:11px;padding:0 7px}
.foot .pr{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:500;color:${t.comp}}`;
  return page(t, 474, `
<div style="height:212px">
  <span class="flabel" style="left:18px;top:12px;color:${t.comp};display:flex;align-items:center;gap:6px">${compIcon(t.comp)}${esc(m.label)} / ${esc(m.name)}</span>
  <div class="comp">
    <h3 class="display">${esc(m.name)}</h3>
    <p>${esc(m.body)}</p>
    <div class="foot">${m.tags.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}<span class="pr">${pr ? `Merged #${pr}` : 'Open'} ${arrow(t.comp)}</span></div>
  </div>
</div>`, extra);
}

// ---------- Stack: a variables table ----------
function vars(t, mode) {
  const all = [...products.map((p) => ({ ...p, c: p.color[mode] })), ...more];
  const usedIn = (parts) => all.filter((p) => (p.uses || p.tags).some((x) => parts.includes(x)));
  const extra = `
.wrap{padding:34px 36px 36px}
.modal{background:${t.panel};border:1px solid ${t.line};border-radius:12px;overflow:hidden;margin-top:8px}
.head{display:flex;align-items:center;justify-content:space-between;height:46px;padding:0 20px;border-bottom:1px solid ${t.line};font-weight:600;font-size:13px}
.head span{color:${t.faint};font-weight:400;font-size:12px}
table{width:100%;border-collapse:collapse}
th{text-align:left;font-size:11px;font-weight:500;color:${t.faint};padding:10px 20px;border-bottom:1px solid ${t.line};background:${t.panel2}}
td{padding:13px 20px;border-bottom:1px solid ${t.line};vertical-align:middle}
tr:last-child td{border-bottom:0}
td.name{width:170px;font-weight:500;font-size:13px;white-space:nowrap}
td.name svg{margin-right:9px;vertical-align:-1px}
td.val{width:360px}
.chip{margin:2px 4px 2px 0}
.u{display:inline-flex;align-items:center;color:${t.muted};font-size:12.5px;margin:2px 12px 2px 0;white-space:nowrap}
.u i{width:8px;height:8px;border-radius:50%;margin-right:6px;display:inline-block}
.u i.h{border:1.5px solid ${t.faint}}`;
  return page(t, 960, `
<div class="wrap">
  <span class="flabel" style="position:static">Stack</span>
  <div class="modal">
    <div class="head">Local variables<span>${stack.reduce((a, [, p]) => a + p.length, 0)} parts in ${stack.length} groups</span></div>
    <table>
      <tr><th>Group</th><th>Parts</th><th>Used in</th></tr>
      ${stack.map(([layer, parts]) => `<tr><td class="name">${compIcon(t.comp)}${esc(layer)}</td><td class="val">${parts.map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</td><td>${usedIn(parts).map((p) => `<span class="u"><i ${p.c ? `style="background:${p.c}"` : 'class="h"'}></i>${esc(p.name)}</span>`).join('')}</td></tr>`).join('')}
    </table>
  </div>
</div>`, extra);
}

// ---------- Contact: a button component ----------
function contact(t, c) {
  const extra = `
.btn{margin:14px;height:48px;border-radius:9px;background:${t.select};color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 16px}
.btn small{display:block;font-size:10.5px;opacity:.8}
.btn b{font-size:14px;font-weight:600}`;
  return page(t, 312, `<div class="btn"><div><small>${esc(c.label)}</small><b>${esc(c.handle)}</b></div>${arrow('#fff')}</div>`, extra);
}

// The full list of cards to draw, per theme.
export function cards(t, mode, shot) {
  return [
    { file: 'hero', html: hero(t, mode) },
    ...products.map((p, i) => ({ file: p.id, html: product(t, mode, p, i, shot(p).url, shot(p).captured) })),
    ...more.map((m) => ({ file: `more-${m.id}`, html: small(t, m) })),
    { file: 'stack', html: vars(t, mode) },
    ...contacts.map((c) => ({ file: `c-${c.id}`, html: contact(t, c) })),
  ];
}
