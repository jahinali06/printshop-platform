// Desk scenes for paper products: flyers, leaflets, booklets, business cards and stickers.
import { C, id, rng, scene, sheet, onDesk, shadowOf, design, bars, serif, sans } from './lib.mjs';

/* Paper looks: background colour, gloss, flecks, sheen and design tweaks. */
export const PAPERS = {
  glossy: { paper: '#fff', gloss: true },
  matte: { paper: '#f8f7f4' },
  silk: { paper: '#fdfdfb', gloss: true, glossSoft: true },
  uncoated: { paper: '#faf6ee' },
  recycled: { paper: '#ece7dc', flecks: '#9a927f', designOpts: { accent: '#7f9a62' } },
  natural: { paper: '#f4efe3', flecks: '#c7bba3' },
  agri: { paper: '#e9e2cf', flecks: '#8c7d59', designOpts: { accent: '#7f9a62' } },
  kraft: { paper: '#c79f6f', flecks: '#8c6a43', designOpts: { ink: '#3b2a1a', accent: '#3b2a1a', light: '#e9d6b9', accentText: '#3b2a1a' } },
  card: { paper: '#fbfaf7', edge: '#e2ddd3', edgeWidth: 3 },
  metallic: { paper: '#efe2c0', sheen: 'gold', gloss: true, designOpts: { light: '#f7ecd1' } },
  pearl: { paper: '#f7f4f1', sheen: 'rosegold', gloss: true },
  synthetic: { paper: '#ffffff', gloss: true, edge: '#dfe7ee', edgeWidth: 2 },
  softtouch: { paper: '#2a2725', designOpts: { ink: '#2a2725' } },
  seed: { paper: '#efe8da', flecks: '#7b8f5a' },
};

const paperOpts = (name) => {
  const p = PAPERS[name] ?? PAPERS.glossy;
  return { paper: p.paper, gloss: p.gloss, flecks: p.flecks, sheen: p.sheen, edge: p.edge, edgeWidth: p.edgeWidth, designOpts: p.designOpts };
};

/* ---------------- flyers ---------------- */

export function flyers({ paper = 'glossy', foil = null } = {}) {
  const p = paperOpts(paper);
  const foilMark = foil
    ? `<g transform="translate(560 300) rotate(7)"><text x="40" y="565" font-family="${serif}" font-size="34" fill="url(#${foil})">Studio Bloom</text><rect x="40" y="580" width="140" height="4" fill="url(#${foil})"/></g>`
    : '';
  return scene(onDesk(`
    ${sheet(90, 170, 360, 510, { ...p, rot: -12, kind: 'flyer' })}
    ${sheet(300, 120, 360, 510, { ...p, rot: -2, kind: 'brand', designOpts: { ...(p.designOpts ?? {}), ...(foil ? { accent: `url(#${foil})` } : {}) } })}
    ${sheet(520, 290, 380, 540, { ...p, rot: 7, kind: 'flyer', curl: true, designOpts: { ...(p.designOpts ?? {}), ...(foil ? { accent: `url(#${foil})` } : {}) } })}
    ${foilMark}
  `));
}

/* ---------------- folded leaflets ---------------- */

const PANEL_KINDS = ['brand', 'photo', 'flyer', 'menu'];

/** An open folded leaflet: panels side by side with light changing at each fold. */
function openLeaflet(x, y, panelW, h, panels, o = {}) {
  const w = panelW * panels;
  const clip = id('lf');
  const parts = [];
  for (let i = 0; i < panels; i++) {
    const kind = i === panels - 1 ? 'brandDark' : PANEL_KINDS[i % PANEL_KINDS.length];
    const dark = o.zig ? (i % 2 ? 0.14 : 0) : i === 0 ? 0.04 : i === panels - 1 ? 0 : 0.1;
    parts.push(`<g transform="translate(${i * panelW} 0)">
      ${kind === 'photo' ? `<rect width="${panelW}" height="${h}" fill="${o.paper ?? '#fff'}"/><g transform="translate(${panelW * 0.1} ${h * 0.06})">${design('photo', panelW * 0.8, h * 0.4)}</g>${bars(panelW * 0.1, h * 0.52, panelW * 0.8, 6, h * 0.045, h * 0.016)}`
        : kind === 'menu' ? design('menu', panelW, h, o.designOpts)
        : kind === 'flyer' ? `<rect width="${panelW}" height="${h}" fill="${o.paper ?? '#fff'}"/><text x="${panelW * 0.1}" y="${h * 0.12}" font-family="${serif}" font-size="${panelW * 0.1}" fill="${C.onyx}">About us</text>${bars(panelW * 0.1, h * 0.18, panelW * 0.8, 9, h * 0.045, h * 0.016)}<rect x="${panelW * 0.1}" y="${h * 0.65}" width="${panelW * 0.8}" height="${h * 0.22}" fill="url(#gold)" opacity="0.85"/>`
        : design(kind, panelW, h, o.designOpts)}
      <rect width="${panelW}" height="${h}" fill="#000" opacity="${dark}"/>
      ${i > 0 ? `<rect width="3" height="${h}" fill="#fff" opacity="0.6"/><rect x="-2" width="2" height="${h}" fill="#000" opacity="0.15"/>` : ''}
    </g>`);
  }
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">
    ${shadowOf(`<rect width="${w}" height="${h}" FILL/>`)}
    <clipPath id="${clip}"><rect width="${w}" height="${h}"/></clipPath>
    <rect width="${w}" height="${h}" fill="${o.paper ?? '#fff'}"/>
    <g clip-path="url(#${clip})">${parts.join('')}
      <rect width="${w}" height="${h}" filter="url(#grain)"/><rect width="${w}" height="${h}" fill="url(#light)"/>
      ${o.gloss ? `<polygon points="${-w * 0.1},${h * 0.7} ${w * 0.3},${-h * 0.05} ${w * 0.42},${-h * 0.05} ${w * 0.02},${h * 0.7}" fill="url(#reflect)"/>` : ''}
      ${o.flecks ? Array.from({ length: 160 }, (_, k) => { const r = rng(k + 3); return `<circle cx="${(r() * w).toFixed(0)}" cy="${(rng(k * 7 + 1)() * h).toFixed(0)}" r="1.2" fill="${o.flecks}" opacity="0.5"/>`; }).join('') : ''}
    </g></g>`;
}

export function leaflets({ fold = 'tri', paper = 'glossy' } = {}) {
  const p = paperOpts(paper);
  const panels = { half: 2, tri: 3, z: 3, roll: 4 }[fold];
  const panelW = fold === 'roll' ? 170 : fold === 'half' ? 280 : 210;
  const closedW = panelW;
  return scene(onDesk(`
    ${openLeaflet(fold === 'roll' ? 30 : 60, 140, panelW, 470, panels, { ...p, rot: -9, zig: fold === 'z' })}
    ${sheet(520, 360, closedW + 20, 480, { ...p, rot: 8, kind: 'brandDark', curl: false, edge: '#d9d4cb', edgeWidth: 1 })}
    <g transform="translate(520 360) rotate(8)"><rect x="${closedW + 14}" y="0" width="6" height="480" fill="#000" opacity="0.08"/>
      ${fold !== 'half' ? `<rect x="${closedW + 20}" y="6" width="8" height="468" fill="${p.paper}" opacity="0.95"/>` : ''}</g>
  `));
}

/* ---------------- booklets and books ---------------- */

function openSpread(x, y, pageW, h, o = {}) {
  const w = pageW * 2;
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">
    ${shadowOf(`<rect width="${w}" height="${h}" FILL/>`)}
    ${o.thick ? `<rect x="-6" y="6" width="${w + 12}" height="${h}" fill="#e7e2d9"/><rect x="-3" y="3" width="${w + 6}" height="${h}" fill="#f1ede6"/>` : ''}
    <rect width="${pageW}" height="${h}" fill="${o.paper ?? '#fff'}"/>
    <rect x="${pageW}" width="${pageW}" height="${h}" fill="${o.paper ?? '#fff'}"/>
    <g transform="translate(${pageW * 0.08} ${h * 0.06})">${design('photo', pageW * 0.84, h * 0.5)}</g>
    <text x="${pageW * 0.08}" y="${h * 0.66}" font-family="${serif}" font-size="${pageW * 0.08}" fill="${C.onyx}">Our story</text>
    ${bars(pageW * 0.08, h * 0.7, pageW * 0.84, 5, h * 0.04, h * 0.014)}
    <text x="${pageW * 1.08}" y="${h * 0.1}" font-family="${serif}" font-size="${pageW * 0.08}" fill="${C.onyx}">Collection</text>
    ${bars(pageW * 1.08, h * 0.15, pageW * 0.84, 6, h * 0.04, h * 0.014)}
    <g transform="translate(${pageW * 1.08} ${h * 0.45})">${design('brandDark', pageW * 0.84, h * 0.48)}</g>
    <rect x="${pageW - 40}" width="80" height="${h}" fill="url(#shade)" opacity="0.9"/>
    <rect width="${w}" height="${h}" filter="url(#grain)"/><rect width="${w}" height="${h}" fill="url(#light)"/>
    ${o.wire ? Array.from({ length: Math.floor(h / 22) }, (_, i) => `<rect x="${pageW - 9}" y="${12 + i * 22}" width="18" height="10" rx="5" fill="none" stroke="url(#metal)" stroke-width="3"/>`).join('') : ''}
    ${o.staples ? `<rect x="${pageW - 1.5}" y="${h * 0.25}" width="3" height="40" fill="url(#metal)"/><rect x="${pageW - 1.5}" y="${h * 0.7}" width="3" height="40" fill="url(#metal)"/>` : ''}
  </g>`;
}

function closedBook(x, y, w, h, o = {}) {
  const t = o.thickness ?? 8;
  const clip = id('bk');
  const cover = o.cover ?? 'brandDark';
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">
    ${shadowOf(`<rect width="${w + t}" height="${h + t}" FILL/>`)}
    <rect x="${t}" y="${t}" width="${w}" height="${h}" fill="#e9e4da"/>
    ${Array.from({ length: Math.max(1, Math.floor(t / 3)) }, (_, i) => `<line x1="${w + i * 3}" y1="${t}" x2="${w + i * 3}" y2="${h + t}" stroke="#d6d0c4" stroke-width="1"/>`).join('')}
    <polygon points="${w},0 ${w + t},${t} ${w + t},${h + t} ${w},${h}" fill="#efebe3"/>
    <polygon points="0,${h} ${w},${h} ${w + t},${h + t} ${t},${h + t}" fill="#ddd6ca"/>
    <clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${o.radius ?? 0}"/></clipPath>
    <g clip-path="url(#${clip})">
      ${design(cover, w, h, o.designOpts)}
      ${o.spine ? `<rect width="${w * 0.08}" height="${h}" fill="${o.spine}"/><rect x="${w * 0.08}" width="3" height="${h}" fill="#000" opacity="0.2"/>` : ''}
      <rect width="${w}" height="${h}" filter="url(#grain)"/><rect width="${w}" height="${h}" fill="url(#light)"/>
      ${o.gloss ? `<polygon points="${-w * 0.1},${h * 0.6} ${w * 0.45},${-h * 0.05} ${w * 0.7},${-h * 0.05} ${w * 0.15},${h * 0.6}" fill="url(#reflect)"/>` : ''}
    </g>
    ${o.wire ? Array.from({ length: Math.floor(h / 22) }, (_, i) => `<path d="M-6,${14 + i * 22} q-10,5 0,10 h14" fill="none" stroke="url(#metal)" stroke-width="3"/>`).join('') : ''}
    ${o.elastic ? `<rect x="${w * 0.82}" y="-2" width="10" height="${h + 4}" fill="${o.elastic}"/>` : ''}
    ${o.loops ? `<path d="M${w * 0.0},${h * 0.25} q-14,0 -14,14 q0,14 14,14" fill="none" stroke="url(#metal)" stroke-width="3"/><path d="M0,${h * 0.7} q-14,0 -14,14 q0,14 14,14" fill="none" stroke="url(#metal)" stroke-width="3"/>` : ''}
    ${o.glueTop ? `<rect width="${w}" height="16" fill="${C.onyx}"/>` : ''}
  </g>`;
}

export function booklet(type = 'stapled') {
  const T = {
    stapled: { open: { staples: true }, closed: { thickness: 6, gloss: true } },
    perfect: { open: { thick: true }, closed: { thickness: 22, spine: C.onyx } },
    wire: { open: { wire: true }, closed: { thickness: 10, wire: true } },
    loop: { open: { staples: true }, closed: { thickness: 6, loops: true } },
    magazine: { open: { staples: true }, closed: { thickness: 5, gloss: true, cover: 'flyer' } },
    hardback: { open: { thick: true }, closed: { thickness: 30, spine: C.bronze, cover: 'brandDark' } },
    sewn: { open: { thick: true }, closed: { thickness: 34, spine: '#5c1f28', cover: 'brand' } },
    order: { open: { staples: true }, closed: { thickness: 5, cover: 'brand' } },
    menu: { open: { wire: true }, closed: { thickness: 10, wire: true, cover: 'menu', gloss: true } },
    notebook: { open: { thick: true }, closed: { thickness: 18, elastic: C.gold, radius: 10, cover: 'brandDark' } },
    notepad: { open: null, closed: { thickness: 26, glueTop: true, cover: 'brand' } },
  }[type];
  return scene(onDesk(`
    ${T.open ? openSpread(50, 120, 300, 430, { ...T.open, rot: -10 }) : closedBook(80, 160, 330, 460, { ...T.closed, rot: -10, cover: 'menu' })}
    ${closedBook(440, 330, 360, 500, { ...T.closed, rot: 8 })}
    ${type === 'notebook' ? `<g transform="translate(230 760) rotate(-25)">${pen()}</g>` : ''}
  `));
}

export function pen(color = '#17140f') {
  return `<rect x="0" y="10" width="330" height="18" rx="9" fill="${C.shadow}" opacity="0.45" filter="url(#con)" transform="translate(10 16)"/>
    <path d="M0,9 Q0,0 9,0 H262 L300,7 Q312,9 300,11 L262,18 H9 Q0,18 0,9 Z" fill="${color}"/>
    <path d="M0,9 Q0,0 9,0 H262 L300,7 Q312,9 300,11 L262,18 H9 Q0,18 0,9 Z" fill="url(#shade)" opacity="0.6" transform="rotate(90 150 9) scale(1 1)" style="display:none"/>
    <rect x="6" y="2" width="250" height="4" rx="2" fill="#fff" opacity="0.25"/>
    <rect x="200" y="0" width="12" height="18" fill="url(#gold)"/><path d="M292,6 L318,9 L292,12 Z" fill="url(#gold)"/>
    <rect x="20" y="-4" width="120" height="5" rx="2.5" fill="url(#gold)"/>`;
}

export function brochureHolder() {
  return scene(onDesk(`
    ${sheet(120, 520, 320, 300, { rot: -6, kind: 'flyer', shadow: { amb: 0.25 } })}
    <g transform="translate(470 180)">
      ${shadowOf(`<rect x="0" y="0" width="300" height="520" FILL/>`)}
      <rect x="20" y="40" width="260" height="440" fill="#fff"/><g transform="translate(20 40)">${design('flyer', 260, 440)}</g>
      <rect x="0" y="0" width="300" height="520" rx="6" fill="#dff1f6" opacity="0.28" stroke="#ffffff" stroke-width="3"/>
      <rect x="0" y="300" width="300" height="220" fill="#dff1f6" opacity="0.35" stroke="#fff" stroke-width="2"/>
      <polygon points="20,0 80,0 0,300 0,240" fill="#fff" opacity="0.25"/>
    </g>`));
}

/* ---------------- business cards ---------------- */

function card(x, y, w, h, o = {}) {
  const clip = id('cd');
  const r = o.rounded ? 8 : 1;
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">
    ${shadowOf(`<rect width="${w}" height="${h}" rx="${r}" FILL/>`, { dx: 8, dy: 12, amb: 0.35, con: 0.5 })}
    ${o.layers ? `<rect y="3" width="${w}" height="${h}" rx="${r}" fill="${o.layers}"/><rect y="6" width="${w}" height="${h}" rx="${r}" fill="#fff"/>` : ''}
    <clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>
    <g clip-path="url(#${clip})">
      ${design(o.kind ?? 'card', w, h, o.designOpts)}
      ${o.flecks ? Array.from({ length: 60 }, (_, k) => { const a = rng(k + x)(); const b = rng(k * 5 + y)(); return `<circle cx="${(a * w).toFixed(0)}" cy="${(b * h).toFixed(0)}" r="1.2" fill="${o.flecks}" opacity="0.5"/>`; }).join('') : ''}
      <rect width="${w}" height="${h}" filter="url(#grain)"/><rect width="${w}" height="${h}" fill="url(#light)"/>
      ${o.gloss ? `<polygon points="${-w * 0.1},${h} ${w * 0.4},0 ${w * 0.6},0 ${w * 0.1},${h}" fill="url(#reflect)"/>` : ''}
    </g>
    ${o.edge ? `<rect width="${w}" height="${h}" rx="${r}" fill="none" stroke="${o.edge}" stroke-width="2"/>` : ''}
  </g>`;
}

function cardStack(x, y, w, h, n, o = {}) {
  let s = `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">${shadowOf(`<rect width="${w}" height="${h + n * 2}" FILL/>`, { dx: 10, dy: 16 })}`;
  for (let i = n; i > 0; i--) s += `<rect y="${i * 2}" width="${w}" height="${h}" rx="${o.rounded ? 8 : 1}" fill="${i % 2 ? '#b8954f' : '#d6b877'}"/>`;
  s += `</g>`;
  return s + card(x, y, w, h, { ...o, rot: o.rot });
}

export function businessCards(v = 'classic') {
  const V = {
    classic: { front: { kind: 'card' }, back: { kind: 'cardBack' } },
    eco: { front: { kind: 'card', designOpts: { bg: '#ece7dc' }, flecks: '#9a927f' }, back: { kind: 'cardBack', designOpts: { bg: '#5b6b48' } } },
    deluxe: { front: { kind: 'cardBack', designOpts: { bg: '#2a2725', accent: 'url(#gold)' } }, back: { kind: 'card', designOpts: { bg: '#2a2725', ink: '#e5c787', accentText: '#c8a45d' } } },
    special: { front: { kind: 'card', designOpts: { bg: '#efe2c0' }, gloss: true }, back: { kind: 'cardBack', designOpts: { bg: '#cdb27a', fg: '#17140f', accent: '#17140f' } } },
    multilayer: { front: { kind: 'card', layers: '#c8a45d' }, back: { kind: 'cardBack', layers: '#c8a45d' } },
    plastic: { front: { kind: 'card', gloss: true, edge: '#e3e7ea', rounded: true }, back: { kind: 'cardBack', gloss: true, rounded: true } },
    square: { front: { kind: 'cardBack' }, back: { kind: 'logo', designOpts: {} }, square: true },
    us: { front: { kind: 'card' }, back: { kind: 'cardBack' }, wide: true },
    folded: { front: { kind: 'card' }, back: { kind: 'cardBack' }, folded: true },
    kraft: { front: { kind: 'card', designOpts: { bg: '#c79f6f', ink: '#3b2a1a', accentText: '#3b2a1a', accent: '#3b2a1a' }, flecks: '#8c6a43' }, back: { kind: 'cardBack', designOpts: { bg: '#3b2a1a' } } },
  }[v];
  const w = V.square ? 240 : V.wide ? 380 : 340;
  const h = V.square ? 240 : V.wide ? 210 : 220;
  const back = { ...V.back, designOpts: { ...(V.back.designOpts ?? {}) } };
  const folded = V.folded
    ? `<g transform="translate(520 520) rotate(10)">${shadowOf(`<rect width="${w}" height="${h}" FILL/>`)}<rect width="${w}" height="${h}" fill="#f1ede6"/><polygon points="0,0 ${w},0 ${w * 0.92},${-h * 0.5} ${-w * 0.08},${-h * 0.5}" fill="${C.onyx}"/><rect y="0" width="${w}" height="${h}" fill="#fff"/><g>${design('card', w, h)}</g><rect width="${w}" height="${h}" fill="url(#light)"/></g>`
    : '';
  return scene(onDesk(`
    ${cardStack(110, 200, w, h, 14, { ...V.front, rot: -14 })}
    ${card(420, 230, w, h, { ...back, rot: 6 })}
    ${V.folded ? folded : card(360, 520, w, h, { ...V.front, rot: -4 })}
    <g transform="translate(150 780) rotate(-20)">${pen()}</g>
  `));
}

/* ---------------- stickers ---------------- */

const STICKER_STYLES = {
  white: { bg: C.ivory },
  clear: { bg: 'none', clear: true },
  paper: { bg: '#faf6ee' },
  kraft: { bg: '#c79f6f', ink: '#3b2a1a' },
  silver: { bg: 'url(#silver)' },
  holo: { bg: 'url(#rosegold)' },
  neon: { bg: '#d9f75b' },
  reflective: { bg: 'url(#silver)' },
  domed: { bg: C.onyx, domed: true },
};

function stickerShape(shape, w, h) {
  switch (shape) {
    case 'round': return `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 2}" FILL/>`;
    case 'oval': return `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2 * 0.7}" FILL/>`;
    case 'square': return `<rect width="${w}" height="${h}" rx="${w * 0.08}" FILL/>`;
    case 'rectangle': return `<rect width="${w}" height="${h * 0.62}" y="${h * 0.19}" rx="${w * 0.05}" FILL/>`;
    default: return `<path d="M${w * 0.5},0 C${w * 0.85},0 ${w},${h * 0.2} ${w * 0.95},${h * 0.45} C${w * 1.02},${h * 0.75} ${w * 0.75},${h} ${w * 0.45},${h * 0.96} C${w * 0.15},${h * 0.98} 0,${h * 0.75} ${w * 0.05},${h * 0.48} C${w * 0.02},${h * 0.18} ${w * 0.2},0 ${w * 0.5},0 Z" FILL/>`;
  }
}

function sticker(x, y, s, shape, style, rot = 0) {
  const st = STICKER_STYLES[style] ?? STICKER_STYLES.white;
  const clip = id('st');
  const sh = stickerShape(shape, s, s);
  const kind = shape === 'rectangle' || shape === 'oval' ? 'label' : 'logo';
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
    ${shadowOf(sh, { dx: 4, dy: 7, amb: 0.25, con: 0.45 })}
    ${st.clear ? '' : sh.replace('FILL', 'fill="#fff"').replace(/(<\w+ )/, `$1transform="translate(0 0) scale(1.06) translate(${-s * 0.03} ${-s * 0.03})" `)}
    <clipPath id="${clip}">${sh.replace('FILL', '')}</clipPath>
    <g clip-path="url(#${clip})">
      ${st.clear ? `<rect width="${s}" height="${s}" fill="#fff" opacity="0.12"/>` : `<rect width="${s}" height="${s}" fill="${st.bg}"/>`}
      ${design(kind, s, s, { bg: st.bg === 'none' ? 'none' : st.bg, fg: st.domed ? C.ivory : st.ink ?? C.onyx, ink: st.ink ?? C.onyx })}
      <polygon points="${-s * 0.1},${s * 0.7} ${s * 0.4},${-s * 0.1} ${s * 0.6},${-s * 0.1} ${s * 0.1},${s * 0.7}" fill="url(#reflect)" opacity="${st.domed ? 1.6 : 0.8}"/>
    </g>
    ${st.clear ? sh.replace('FILL', 'fill="none" stroke="#ffffff" stroke-width="2" opacity="0.8"') : ''}
  </g>`;
}

export function stickers({ shape = 'mixed', style = 'white', layout = 'scatter' } = {}) {
  const shapes = shape === 'mixed' ? ['round', 'custom', 'square', 'oval', 'rectangle'] : [shape];
  if (layout === 'sheet') {
    let cells = '';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) cells += sticker(40 + c * 120, 50 + r * 120, 100, shapes[(r + c) % shapes.length], style);
    return scene(onDesk(`<g transform="translate(260 140) rotate(-6)">${shadowOf('<rect width="440" height="560" FILL/>')}<rect width="440" height="560" fill="#fbfaf7"/><rect width="440" height="560" filter="url(#grain)"/>${cells}</g>`));
  }
  if (layout === 'roll') {
    const lbl = Array.from({ length: 4 }, (_, i) => sticker(560 + i * 80, 520 + i * 18, 110, shapes[0], style, 8)).join('');
    return scene(onDesk(`
      <g transform="translate(180 260)">
        ${shadowOf('<circle cx="200" cy="200" r="200" FILL/>')}
        <circle cx="200" cy="200" r="200" fill="#f5f2ec"/><circle cx="200" cy="200" r="200" fill="url(#light)"/>
        ${Array.from({ length: 12 }, (_, i) => `<circle cx="200" cy="200" r="${200 - i * 9}" fill="none" stroke="#e2ddd3" stroke-width="1"/>`).join('')}
        <circle cx="200" cy="200" r="80" fill="#c8b393"/><circle cx="200" cy="200" r="64" fill="#e6d6bd"/>
        <path d="M380,280 L700,330 L690,420 L340,380 Z" fill="#f7f4ef"/>
      </g>${lbl}`));
  }
  const r = rng(shapes.length * 31 + style.length);
  let items = '';
  for (let i = 0; i < 9; i++) {
    const s = 150 + r() * 90;
    items += sticker(90 + (i % 3) * 270 + r() * 40, 110 + Math.floor(i / 3) * 260 + r() * 40, s, shapes[i % shapes.length], style, -20 + r() * 40);
  }
  return scene(onDesk(items));
}

/** A big vinyl graphic applied to a wall, window, floor or car. */
export function vinyl(where = 'wall', style = 'white') {
  if (where === 'window') {
    return scene(`
      <rect x="120" y="120" width="760" height="680" fill="#1e2a2f"/>
      <rect x="120" y="120" width="760" height="680" fill="url(#photo)" opacity="0.5"/>
      <polygon points="120,120 420,120 120,560" fill="#fff" opacity="0.08"/>
      <rect x="120" y="120" width="760" height="680" fill="none" stroke="#2b2825" stroke-width="22"/>
      <line x1="500" y1="120" x2="500" y2="800" stroke="#2b2825" stroke-width="14"/>
      <g transform="translate(560 220)">${design('logo', 260, 260, { fg: C.ivory })}</g>
      <g transform="translate(180 260)">${design('open', 260, 160, { ink: 'none' })}</g>
      <polygon points="140,140 360,140 140,520" fill="#fff" opacity="0.07"/>`, { bg: 'wall' });
  }
  if (where === 'floor') {
    return scene(`<g transform="matrix(1 0 -0.5 0.5 420 360)">
      ${shadowOf('<circle cx="300" cy="300" r="300" FILL/>', { dx: 0, dy: 0, amb: 0.1, con: 0.2 })}
      <circle cx="300" cy="300" r="300" fill="${C.onyx}"/><circle cx="300" cy="300" r="270" fill="none" stroke="url(#gold)" stroke-width="18"/>
      <text x="300" y="285" text-anchor="middle" font-family="${sans}" font-weight="700" font-size="70" fill="${C.ivory}">PLEASE</text>
      <text x="300" y="365" text-anchor="middle" font-family="${sans}" font-weight="700" font-size="56" fill="${C.gold}">KEEP 2M APART</text></g>`, { bg: 'floor' });
  }
  if (where === 'car') {
    return scene(`
      <path d="M60,560 Q80,420 260,390 L380,290 Q420,260 520,260 L720,260 Q800,262 860,330 L940,420 Q980,440 980,520 L980,640 L60,640 Z" fill="#e9e7e3"/>
      <path d="M60,560 Q80,420 260,390 L380,290 Q420,260 520,260 L720,260 Q800,262 860,330 L940,420 Q980,440 980,520 L980,640 L60,640 Z" fill="url(#light)"/>
      <path d="M400,300 L520,282 L520,390 L300,392 Z" fill="#2b3035"/><path d="M540,282 L720,282 Q780,286 820,340 L860,390 L540,390 Z" fill="#2b3035"/>
      <polygon points="420,300 470,292 360,390 320,392" fill="#fff" opacity="0.15"/>
      <circle cx="250" cy="650" r="90" fill="#1d1b19"/><circle cx="250" cy="650" r="45" fill="url(#metal)"/>
      <circle cx="800" cy="650" r="90" fill="#1d1b19"/><circle cx="800" cy="650" r="45" fill="url(#metal)"/>
      <g transform="translate(360 430)"><rect width="440" height="150" fill="none"/>${design('logo', 160, 150)}<text x="170" y="70" font-family="${serif}" font-size="44" fill="${C.onyx}">Studio Bloom</text><text x="172" y="110" font-family="${sans}" font-size="20" letter-spacing="4" fill="${C.bronze}">0161 000 0000</text></g>
      <polygon points="0,700 1000,700 1000,1000 0,1000" fill="#cfc9be"/>${`<ellipse cx="520" cy="720" rx="460" ry="30" fill="${C.shadow}" opacity="0.3" filter="url(#soft)"/>`}`, { bg: 'wall' });
  }
  return scene(`
    <g transform="translate(160 160)">
      <circle cx="340" cy="300" r="250" fill="${style === 'white' ? C.onyx : 'url(#gold)'}" opacity="0.92"/>
      <text x="340" y="290" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="110" fill="${C.ivory}">Bloom</text>
      <text x="340" y="370" text-anchor="middle" font-family="${sans}" font-size="30" letter-spacing="10" fill="${C.gold}">STUDIO &amp; SHOP</text>
      <rect x="0" y="0" width="680" height="600" filter="url(#plaster)" opacity="0.25" style="mix-blend-mode:multiply"/>
    </g>
    <g transform="translate(700 560)"><rect width="150" height="290" fill="#5b6b48" rx="70"/><rect x="60" y="250" width="30" height="40" fill="#3b2a1a"/></g>`, { bg: 'wall' });
}

export function bottleLabels() {
  const bottle = (x, y, color, label) => `<g transform="translate(${x} ${y})">
    ${`<ellipse cx="90" cy="560" rx="110" ry="20" fill="${C.shadow}" opacity="0.3" filter="url(#soft)"/>`}
    <path d="M60,0 H120 V80 Q120,120 170,160 Q180,170 180,200 V540 Q180,560 160,560 H20 Q0,560 0,540 V200 Q0,170 10,160 Q60,120 60,80 Z" fill="${color}"/>
    <rect x="58" y="-20" width="64" height="30" rx="4" fill="url(#gold)"/>
    <g transform="translate(10 260)">${design(label, 160, 200)}</g>
    <path d="M30,180 Q20,300 30,520" stroke="#fff" stroke-width="10" opacity="0.25" fill="none"/>
    <rect width="180" height="560" fill="url(#shade)" opacity="0.4"/>
  </g>`;
  return scene(`${bottle(260, 260, '#3b2f25', 'label')}${bottle(560, 300, '#23412f', 'label')}`, { bg: 'desk' });
}

export function envelopes() {
  return scene(onDesk(`
    <g transform="translate(160 240) rotate(-8)">${shadowOf('<rect width="560" height="360" FILL/>')}
      <rect width="560" height="360" fill="#f3efe7"/><polygon points="0,0 280,200 560,0" fill="#ebe5da"/><polyline points="0,0 280,200 560,0" fill="none" stroke="#d9d1c3" stroke-width="2"/>
      ${sticker(240, 150, 90, 'round', 'white')}<rect width="560" height="360" fill="url(#light)"/></g>
    ${sticker(620, 560, 130, 'round', 'white', 12)}${sticker(760, 640, 110, 'rectangle', 'kraft', -8)}`));
}

export function laptop() {
  return scene(onDesk(`
    <g transform="translate(180 200) rotate(-6)">${shadowOf('<rect width="600" height="420" rx="24" FILL/>')}
      <rect width="600" height="420" rx="24" fill="url(#metalV)"/><rect width="600" height="420" rx="24" fill="url(#light)"/>
      ${sticker(60, 60, 140, 'custom', 'white', -10)}${sticker(380, 80, 120, 'round', 'holo', 8)}${sticker(250, 240, 130, 'square', 'white', -4)}${sticker(440, 260, 100, 'oval', 'kraft', 12)}
    </g>`));
}

export function bumper() {
  return scene(`
    <rect x="0" y="380" width="1000" height="360" rx="40" fill="#2b3035"/><rect x="0" y="380" width="1000" height="360" rx="40" fill="url(#light)"/>
    <rect x="0" y="620" width="1000" height="60" fill="#1d1f22"/>
    <g transform="translate(220 450)">${shadowOf('<rect width="560" height="140" FILL/>', { dx: 2, dy: 3, amb: 0.2, con: 0.4 })}<rect width="560" height="140" fill="${C.ivory}"/>
      <text x="30" y="90" font-family="${serif}" font-style="italic" font-size="60" fill="${C.onyx}">Studio Bloom</text>
      <text x="530" y="88" text-anchor="end" font-family="${sans}" font-size="26" letter-spacing="4" fill="${C.bronze}">HONK IF YOU</text>
      <polygon points="-20,140 140,0 220,0 60,140" fill="url(#reflect)"/></g>
    <rect x="80" y="420" width="120" height="50" rx="10" fill="#c7413a"/><rect x="800" y="420" width="120" height="50" rx="10" fill="#c7413a"/>`, { bg: 'wall' });
}

export function magnets() {
  return scene(`
    <rect x="220" y="80" width="560" height="780" rx="18" fill="#f1f0ee"/><rect x="220" y="80" width="560" height="780" rx="18" fill="url(#light)"/>
    <rect x="220" y="350" width="560" height="6" fill="#d8d6d2"/><rect x="740" y="160" width="14" height="140" rx="7" fill="url(#metalV)"/><rect x="740" y="420" width="14" height="200" rx="7" fill="url(#metalV)"/>
    ${sticker(290, 140, 170, 'round', 'white', -8)}${sticker(500, 170, 160, 'square', 'white', 6)}${sticker(320, 440, 220, 'rectangle', 'white', -4)}`, { bg: 'wall' });
}
