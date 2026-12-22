// Wall and floor scenes for large-format products: posters, stands, banners, signs and flags.
import { C, id, scene, shadowOf, floorShadow, design, serif, sans } from './lib.mjs';

/** A printed panel hanging on the wall with a soft drop shadow. */
function panel(x, y, w, h, kind, o = {}) {
  const clip = id('pn');
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">
    ${shadowOf(`<rect width="${w}" height="${h}" rx="${o.radius ?? 0}" FILL/>`, { dx: o.dx ?? 10, dy: o.dy ?? 16, amb: 0.35, con: o.con ?? 0.35 })}
    ${o.thickness ? `<rect x="${o.thickness}" y="${o.thickness}" width="${w}" height="${h}" rx="${o.radius ?? 0}" fill="${o.edgeColor ?? '#d9d6d0'}"/>` : ''}
    <clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${o.radius ?? 0}"/></clipPath>
    <g clip-path="url(#${clip})">
      ${design(kind, w, h, o.designOpts)}
      ${o.texture ? `<rect width="${w}" height="${h}" filter="url(#${o.texture})"/>` : `<rect width="${w}" height="${h}" filter="url(#grain)"/>`}
      <rect width="${w}" height="${h}" fill="url(#light)"/>
      ${o.gloss ? `<polygon points="${-w * 0.1},${h * 0.6} ${w * 0.4},${-h * 0.05} ${w * 0.6},${-h * 0.05} ${w * 0.1},${h * 0.6}" fill="url(#reflect)"/>` : ''}
      ${o.mesh ? `<rect width="${w}" height="${h}" fill="url(#${o.mesh})"/>` : ''}
      ${o.flutes ? Array.from({ length: Math.floor(w / 6) }, (_, i) => `<line x1="${i * 6}" y1="0" x2="${i * 6}" y2="${h}" stroke="#000" stroke-opacity="0.04"/>`).join('') : ''}
    </g>
    ${o.edge ? `<rect width="${w}" height="${h}" rx="${o.radius ?? 0}" fill="none" stroke="${o.edge}" stroke-width="${o.edgeWidth ?? 3}"/>` : ''}
    ${o.eyelets ? eyelets(w, h, o.eyelets) : ''}
    ${o.holes ? [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="url(#metal)"/><circle cx="${a}" cy="${b}" r="2.5" fill="#555"/>`).join('') : ''}
    ${o.standoffs ? [[22, 22], [w - 22, 22], [22, h - 22], [w - 22, h - 22]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="13" fill="url(#metal)"/><circle cx="${a - 3}" cy="${b - 3}" r="5" fill="#fff" opacity="0.6"/>`).join('') : ''}
  </g>`;
}

function eyelets(w, h, gap) {
  const pts = [];
  for (let x = 20; x <= w - 20; x += gap) pts.push([x, 20], [x, h - 20]);
  for (let y = 20 + gap; y < h - 20; y += gap) pts.push([20, y], [w - 20, y]);
  return pts.map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="url(#metal)"/><circle cx="${a}" cy="${b}" r="4.5" fill="#6b655d"/>`).join('');
}

const MESH = `<pattern id="meshDots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.6" fill="#000" opacity="0.35"/></pattern>`;
const meshDefs = `<defs>${MESH}</defs>`;

/* ---------------- posters ---------------- */

export function poster(v = 'standard') {
  const sizes = { a3: [240, 340], a2: [320, 450], a1: [400, 565], a0: [480, 680], standard: [380, 535] };
  const [w, h] = sizes[v] ?? sizes.standard;
  const x = 500 - w / 2;
  const y = Math.max(90, 470 - h / 2 - 40);
  const kind = v === 'photo' ? 'photo' : v === 'neon' ? 'poster' : 'poster';
  const designOpts = v === 'neon' ? { ink: '#ff3fa4', accent: '#d9f75b', accentText: '#d9f75b' } : v === 'blueback' ? {} : undefined;
  const plant = ''; // the shared wall decor (vase and brass dish) replaces the plant
  const chair = '';
  if (v === 'framed') {
    return scene(`<g transform="translate(${x - 26} ${y - 26})">${shadowOf(`<rect width="${w + 52}" height="${h + 52}" FILL/>`)}<rect width="${w + 52}" height="${h + 52}" fill="url(#gold)"/><rect x="8" y="8" width="${w + 36}" height="${h + 36}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/><rect x="18" y="18" width="${w + 16}" height="${h + 16}" fill="#f7f3ec"/></g>${panel(x, y, w, h, 'poster', { gloss: true, con: 0 })}${plant}`, { bg: 'wall' });
  }
  if (v === 'hanger') {
    return scene(`${panel(x, y, w, h, 'poster', {})}<rect x="${x - 12}" y="${y - 14}" width="${w + 24}" height="24" rx="4" fill="#8f7352"/><rect x="${x - 12}" y="${y + h - 10}" width="${w + 24}" height="24" rx="4" fill="#8f7352"/><path d="M${x + w / 2 - 60},${y - 12} L${x + w / 2},${y - 70} L${x + w / 2 + 60},${y - 12}" fill="none" stroke="#3b2a1a" stroke-width="3"/><circle cx="${x + w / 2}" cy="${y - 72}" r="6" fill="url(#metal)"/>${plant}`, { bg: 'wall' });
  }
  if (v === 'busstop') {
    return scene(`<g transform="translate(250 60)">${shadowOf('<rect width="500" height="790" FILL/>')}<rect width="500" height="790" rx="8" fill="url(#metal)"/><rect x="30" y="30" width="440" height="700" fill="#fff"/></g>
      ${panel(280, 90, 440, 700, 'poster', { gloss: true, con: 0, dx: 0, dy: 0 })}<rect x="280" y="90" width="440" height="700" fill="#fff" opacity="0.08"/>
      <rect x="320" y="850" width="40" height="40" fill="#555"/><rect x="640" y="850" width="40" height="40" fill="#555"/>`, { bg: 'wall' });
  }
  if (v === 'garden') {
    const fence = Array.from({ length: 9 }, (_, i) => `<rect x="${i * 115}" y="120" width="105" height="760" fill="#a98a63"/><rect x="${i * 115}" y="120" width="105" height="760" filter="url(#wood)" opacity="0.4"/><polygon points="${i * 115},120 ${i * 115 + 52},90 ${i * 115 + 105},120" fill="#a98a63"/>`).join('');
    return scene(`${fence}<rect y="300" width="1000" height="22" fill="#8f7352"/><rect y="700" width="1000" height="22" fill="#8f7352"/>${panel(300, 220, 400, 560, 'poster', { gloss: true, eyelets: 180 })}<rect y="880" width="1000" height="120" fill="#6e7f58"/>`, { bg: 'wall' });
  }
  const tape = v === 'sticky' ? '' : [[x - 10, y - 10, -35], [x + w - 40, y - 10, 35]].map(([a, b, r]) => `<rect x="${a}" y="${b}" width="56" height="20" fill="#f3ead6" opacity="0.85" transform="rotate(${r} ${a + 28} ${b + 10})"/>`).join('');
  const blue = v === 'blueback' ? `<g transform="translate(${x + w - 70} ${y + h - 70})"><path d="M70,0 L70,70 L0,70 Z" fill="#2b4fa0"/></g>` : '';
  return scene(`${panel(x, y, w, h, kind, { designOpts, gloss: v !== 'blueback' })}${tape}${blue}${v === 'a0' || v === 'a1' || v === 'standard' ? plant : chair}`, { bg: 'wall' });
}

export function stand(v = 'aboard') {
  if (v === 'aboard') {
    return scene(`${floorShadow(500, 880, 260, 30, 0.35)}
      <polygon points="330,140 670,140 760,880 240,880" fill="#26231f"/><polygon points="330,140 670,140 690,170 310,170" fill="#3a3632"/>
      ${panel(320, 190, 360, 520, 'poster', { con: 0, dx: 0, dy: 4 })}
      <rect x="270" y="780" width="460" height="20" fill="#1d1a16"/>`, { bg: 'wall' });
  }
  if (v === 'swing' || v === 'water') {
    const base = v === 'water'
      ? `<path d="M280,820 Q280,770 330,770 H670 Q720,770 720,820 V880 H280 Z" fill="#26231f"/><rect x="300" y="780" width="400" height="12" fill="#fff" opacity="0.08"/>`
      : `<rect x="300" y="840" width="400" height="40" rx="8" fill="#26231f"/><path d="M480,840 Q500,800 520,840" fill="none" stroke="url(#metal)" stroke-width="8"/>`;
    return scene(`${floorShadow(500, 890, 260, 26, 0.35)}${base}
      <rect x="320" y="120" width="360" height="660" rx="6" fill="url(#metal)"/>${panel(340, 140, 320, 620, 'poster', { con: 0, dx: 0, dy: 0 })}
      <rect x="490" y="760" width="20" height="${v === 'water' ? 20 : 80}" fill="url(#metal)"/>`, { bg: 'wall' });
  }
  if (v === 'frame') {
    return scene(`<g transform="translate(270 110)">${shadowOf('<rect width="460" height="640" FILL/>')}<rect width="460" height="640" rx="6" fill="url(#metal)"/><rect x="20" y="20" width="420" height="600" fill="#fff"/></g>
      ${panel(290, 130, 420, 600, 'poster', { con: 0, dx: 0, dy: 0, gloss: true })}
      <rect x="270" y="110" width="460" height="22" fill="url(#metalV)"/><rect x="270" y="728" width="460" height="22" fill="url(#metalV)"/>
      <polygon points="270,110 300,110 300,140 270,140" fill="#fff" opacity="0.5"/>`, { bg: 'wall' });
  }
  if (v === 'pavement') {
    return scene(`${floorShadow(500, 885, 240, 26, 0.35)}
      <rect x="300" y="120" width="400" height="16" fill="url(#metal)"/><rect x="300" y="120" width="16" height="740" fill="url(#metal)"/><rect x="684" y="120" width="16" height="740" fill="url(#metal)"/>
      <rect x="260" y="850" width="480" height="30" rx="6" fill="#26231f"/>
      ${panel(330, 160, 340, 520, 'open', { con: 0, dx: 4, dy: 6 })}`, { bg: 'wall' });
  }
  return scene('', { bg: 'wall' });
}

/* ---------------- banners ---------------- */

export function banner(v = 'pvc') {
  if (v === 'roller' || v === 'budget' || v === 'cardboard') {
    const base = v === 'cardboard' ? '#b58c5a' : v === 'budget' ? '#9a9a9a' : 'url(#metal)';
    return scene(`${floorShadow(500, 880, 240, 24, 0.35)}
      ${panel(340, 90, 320, 760, 'flyer', { con: 0.2, dx: 6, dy: 0 })}
      <rect x="300" y="830" width="400" height="50" rx="10" fill="${base}"/><rect x="300" y="830" width="400" height="10" fill="#fff" opacity="0.2"/>
      <rect x="320" y="874" width="30" height="10" rx="3" fill="#333"/><rect x="650" y="874" width="30" height="10" rx="3" fill="#333"/>
      <g transform="translate(720 450)">${panel(0, 0, 150, 360, 'brandDark', { con: 0.2 })}<rect x="-10" y="345" width="170" height="30" rx="6" fill="${base}"/></g>`, { bg: 'wall' });
  }
  if (v === 'fence' || v === 'construction' || v === 'scaffolding') {
    const posts = Array.from({ length: 4 }, (_, i) => `<rect x="${60 + i * 300}" y="200" width="14" height="660" fill="url(#metalV)"/>`).join('');
    const grid = `<g opacity="0.5" stroke="#8a8a8a" stroke-width="2">${Array.from({ length: 40 }, (_, i) => `<line x1="${60 + i * 24}" y1="220" x2="${60 + i * 24}" y2="840"/>`).join('')}${Array.from({ length: 26 }, (_, i) => `<line x1="60" y1="${220 + i * 24}" x2="960" y2="${220 + i * 24}"/>`).join('')}</g>`;
    const scaff = v === 'scaffolding' ? `<g>${Array.from({ length: 4 }, (_, i) => `<rect x="${80 + i * 280}" y="40" width="16" height="840" fill="url(#metalV)"/>`).join('')}${[120, 460, 800].map((y) => `<rect x="40" y="${y}" width="920" height="14" fill="url(#metal)"/>`).join('')}</g>` : '';
    return scene(`${meshDefs}${v === 'scaffolding' ? scaff : `${posts}${grid}`}
      ${panel(100, v === 'scaffolding' ? 150 : 300, 800, v === 'scaffolding' ? 640 : 420, v === 'scaffolding' ? 'brandDark' : 'sale', { eyelets: 100, mesh: v !== 'fence' ? 'meshDots' : null, con: 0.2 })}
      ${v !== 'scaffolding' ? `<rect x="40" y="840" width="940" height="30" rx="4" fill="#26231f"/>` : ''}`, { bg: 'wall' });
  }
  if (v === 'cafe') {
    return scene(`${floorShadow(500, 870, 420, 24, 0.3)}
      ${[90, 480, 870].map((x) => `<rect x="${x}" y="380" width="22" height="480" fill="url(#metalV)"/><circle cx="${x + 11}" cy="376" r="16" fill="url(#metal)"/><ellipse cx="${x + 11}" cy="862" rx="60" ry="12" fill="#26231f"/>`).join('')}
      ${panel(112, 420, 368, 300, 'open', { con: 0 })}${panel(502, 420, 368, 300, 'brandDark', { con: 0 })}
      <rect x="112" y="410" width="758" height="12" fill="url(#metal)"/>`, { bg: 'wall' });
  }
  if (v === 'backdrop') {
    return scene(`${floorShadow(500, 880, 460, 26, 0.3)}
      <rect x="60" y="90" width="20" height="780" fill="url(#metalV)"/><rect x="920" y="90" width="20" height="780" fill="url(#metalV)"/>
      ${panel(80, 100, 840, 700, 'brandDark', { texture: 'fabric', con: 0 })}
      <g opacity="0.5">${Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<g transform="translate(${130 + c * 160} ${150 + r * 160})">${design('logo', 100, 100, { fg: C.ivory })}</g>`).join('')).join('')}</g>`, { bg: 'wall' });
  }
  if (v === 'wall') {
    return scene(`<rect x="240" y="90" width="520" height="16" rx="8" fill="#8f7352"/><path d="M300,98 L500,40 L700,98" fill="none" stroke="#3b2a1a" stroke-width="3"/>
      ${panel(260, 100, 480, 720, 'poster', { texture: 'fabric', con: 0.15 })}<rect x="240" y="812" width="520" height="16" rx="8" fill="#8f7352"/>`, { bg: 'wall' });
  }
  const mesh = v === 'mesh';
  const eco = v === 'eco';
  return scene(`${meshDefs}
    ${[[150, 280], [850, 280]].map(([a, b]) => `<line x1="${a}" y1="120" x2="${a + (a < 500 ? 30 : -30)}" y2="${b}" stroke="#3b2a1a" stroke-width="3"/>`).join('')}
    ${panel(120, 270, 760, 380, eco ? 'brand' : v === 'custom' ? 'sale' : 'open', { eyelets: 120, gloss: !mesh && !eco, mesh: mesh ? 'meshDots' : null, designOpts: eco ? { accent: '#7f9a62' } : undefined })}
    <circle cx="150" cy="116" r="8" fill="url(#metal)"/><circle cx="850" cy="116" r="8" fill="url(#metal)"/>`, { bg: 'wall' });
}

/* ---------------- signs ---------------- */

const BOARDS = {
  foamex: { edgeColor: '#ffffff', thickness: 6 },
  aluminium: { edgeColor: '#b9b9b9', thickness: 4, edge: '#cfcfcf', edgeWidth: 2 },
  correx: { edgeColor: '#f0f0f0', thickness: 5, flutes: true },
  hpl: { edgeColor: '#2a2725', thickness: 7 },
  acrylic: { edgeColor: '#cfe9ef', thickness: 9, gloss: true, standoffs: true },
  card: { edgeColor: '#c8a77a', thickness: 9 },
  magnetic: { edgeColor: '#333', thickness: 2 },
  pvcfree: { edgeColor: '#f4f1ea', thickness: 6 },
};

export function signScene(v = 'foamex') {
  if (v === 'magnetic') {
    return scene(`<path d="M0,180 H1000 V820 H0 Z" fill="#f2f2f0"/><path d="M0,180 H1000 V820 H0 Z" fill="url(#light)"/>
      <rect x="560" y="240" width="18" height="120" rx="9" fill="url(#metalV)"/><line x1="0" y1="560" x2="1000" y2="560" stroke="#d6d6d3" stroke-width="3"/>
      ${panel(150, 330, 520, 300, 'card', { radius: 18, con: 0.15, dx: 3, dy: 4 })}<rect y="820" width="1000" height="180" fill="#2b3035"/>`, { bg: 'wall' });
  }
  if (v === 'estate') {
    return scene(`<rect x="0" y="700" width="1000" height="300" fill="#6e7f58"/>${floorShadow(500, 900, 160, 18, 0.3)}
      <rect x="485" y="420" width="30" height="480" fill="#e9e5dc"/><rect x="485" y="420" width="30" height="480" fill="url(#shade)"/>
      ${panel(260, 160, 480, 320, 'open', { ...BOARDS.correx, con: 0.2 })}<text x="500" y="440" text-anchor="middle" font-family="${sans}" font-weight="700" font-size="44" fill="${C.gold}">FOR SALE</text>`, { bg: 'wall' });
  }
  if (v === 'door') {
    return scene(`<rect x="300" y="60" width="400" height="800" fill="#5c4a36"/><rect x="300" y="60" width="400" height="800" filter="url(#wood)" opacity="0.4"/>
      <rect x="340" y="110" width="320" height="300" fill="none" stroke="#4a3b2b" stroke-width="6"/><rect x="340" y="470" width="320" height="330" fill="none" stroke="#4a3b2b" stroke-width="6"/>
      <circle cx="650" cy="470" r="14" fill="url(#gold)"/>
      ${panel(370, 200, 260, 120, 'open', { ...BOARDS.acrylic, con: 0.2 })}`, { bg: 'wall' });
  }
  if (v === 'bollard') {
    return scene(`<rect y="760" width="1000" height="240" fill="#bdb6aa"/>${[260, 620].map((x) => `${floorShadow(x + 70, 860, 110, 18, 0.35)}<rect x="${x}" y="300" width="140" height="560" rx="20" fill="#26231f"/>
      <g transform="translate(${x} 400)"><rect width="140" height="260" fill="${C.ivory}"/><g transform="translate(0 30)">${design('logo', 140, 200)}</g><rect width="140" height="260" fill="url(#clothShade)"/></g>
      <ellipse cx="${x + 70}" cy="300" rx="70" ry="16" fill="#3a3632"/>`).join('')}`, { bg: 'wall' });
  }
  if (v === 'shopfront') {
    return scene(`<rect x="60" y="80" width="880" height="780" fill="#2b2825"/>
      ${panel(80, 100, 840, 170, 'open', { ...BOARDS.aluminium, con: 0.2 })}
      <rect x="110" y="300" width="360" height="540" fill="#1e2a2f"/><rect x="110" y="300" width="360" height="540" fill="url(#photo)" opacity="0.5"/>
      <rect x="530" y="300" width="360" height="540" fill="#1e2a2f"/><rect x="530" y="300" width="360" height="540" fill="url(#photo)" opacity="0.4"/>
      <polygon points="110,300 260,300 110,560" fill="#fff" opacity="0.08"/><polygon points="530,300 680,300 530,560" fill="#fff" opacity="0.08"/>`, { bg: 'wall' });
  }
  if (v === 'lifesize') {
    return scene(`${floorShadow(500, 880, 180, 22, 0.35)}
      <g transform="translate(330 120)">
        <path d="M170,0 C230,0 250,60 240,110 C232,150 210,170 200,180 L300,230 C340,250 350,300 345,360 L330,560 L280,560 L270,760 L80,760 L70,560 L20,560 L5,360 C0,300 10,250 50,230 L140,180 C130,170 108,150 100,110 C90,60 110,0 170,0 Z" fill="#fff" transform="translate(6 6)"/>
        <path d="M170,0 C230,0 250,60 240,110 C232,150 210,170 200,180 L300,230 C340,250 350,300 345,360 L330,560 L280,560 L270,760 L80,760 L70,560 L20,560 L5,360 C0,300 10,250 50,230 L140,180 C130,170 108,150 100,110 C90,60 110,0 170,0 Z" fill="${C.onyx}"/>
        <circle cx="170" cy="90" r="62" fill="#c79f7c"/><path d="M110,70 Q170,10 230,70 Q220,30 170,24 Q120,30 110,70 Z" fill="#3b2a1a"/>
        <g transform="translate(110 280)">${design('logo', 120, 120, { fg: C.ivory })}</g>
      </g>`, { bg: 'wall' });
  }
  if (v === 'circle' || v === 'wallcircle') {
    const b = v === 'wallcircle' ? BOARDS.aluminium : BOARDS.foamex;
    const clip = id('cc');
    return scene(`<g transform="translate(250 160)">${shadowOf('<circle cx="250" cy="250" r="250" FILL/>')}
      <circle cx="${250 + b.thickness}" cy="${250 + b.thickness}" r="250" fill="${b.edgeColor}"/>
      <clipPath id="${clip}"><circle cx="250" cy="250" r="250"/></clipPath>
      <g clip-path="url(#${clip})">${v === 'wallcircle' ? design('photo', 500, 500) : design('brandDark', 500, 500)}<rect width="500" height="500" fill="url(#light)"/></g></g>`, { bg: 'wall' });
  }
  if (v === 'framed') {
    return scene(`<g transform="translate(200 160)">${shadowOf('<rect width="600" height="440" FILL/>')}<rect width="600" height="440" rx="4" fill="url(#metal)"/></g>${panel(222, 182, 556, 396, 'poster', { con: 0, dx: 0, dy: 0 })}`, { bg: 'wall' });
  }
  if (v === 'outdoor') {
    const bricks = Array.from({ length: 22 }, (_, r) => Array.from({ length: 9 }, (_, c) => `<rect x="${c * 120 - (r % 2) * 60}" y="${r * 40}" width="116" height="36" fill="${['#9c5a43', '#a8644b', '#8f523d'][(r + c) % 3]}"/>`).join('')).join('');
    return scene(`<rect width="1000" height="860" fill="#7a4434"/>${bricks}${panel(180, 220, 640, 420, 'open', { ...BOARDS.aluminium, holes: true })}`, { bg: 'wall' });
  }
  const b = BOARDS[v] ?? BOARDS.foamex;
  const kind = v === 'card' ? 'brand' : v === 'hpl' ? 'brandDark' : v === 'acrylic' ? 'open' : 'poster';
  return scene(`${panel(260, 150, 480, 620, kind, { ...b, holes: !b.standoffs && v !== 'card' })}
    ${v === 'card' ? `<rect x="740" y="156" width="9" height="620" fill="#c8a77a"/>${Array.from({ length: 30 }, (_, i) => `<line x1="740" y1="${160 + i * 20}" x2="749" y2="${170 + i * 20}" stroke="#a98a5f"/>`).join('')}` : ''}`, { bg: 'wall' });
}

/* ---------------- flags ---------------- */

const flagDesigns = {
  brand: (w, h) => design('brandDark', w, h),
  country: (w, h) => `<rect width="${w}" height="${h}" fill="${C.ivory}"/><rect width="${w / 3}" height="${h}" fill="${C.onyx}"/><rect x="${(2 * w) / 3}" width="${w / 3}" height="${h}" fill="${C.gold}"/>`,
  golf: (w, h) => `<rect width="${w}" height="${h}" fill="${C.gold}"/><text x="${w / 2}" y="${h * 0.7}" text-anchor="middle" font-family="${serif}" font-size="${h * 0.6}" fill="${C.onyx}">7</text>`,
};

function wavyFlag(x, y, w, h, kind = 'brand') {
  const clip = id('fl');
  const d = `M0,0 C${w * 0.3},${-h * 0.08} ${w * 0.6},${h * 0.1} ${w},0 L${w},${h} C${w * 0.6},${h * 1.1} ${w * 0.3},${h * 0.92} 0,${h} Z`;
  return `<g transform="translate(${x} ${y})">${shadowOf(`<path d="${d}" FILL/>`, { dx: 20, dy: 30, amb: 0.25, con: 0 })}
    <clipPath id="${clip}"><path d="${d}"/></clipPath><g clip-path="url(#${clip})">${(flagDesigns[kind] ?? flagDesigns.brand)(w, h)}
    <rect width="${w}" height="${h}" filter="url(#fabric)"/>
    <rect width="${w}" height="${h}" fill="url(#clothShade)"/></g></g>`;
}

function featherFlag(x, y, h, shape = 'feather') {
  const w = h * 0.3;
  const d = shape === 'teardrop'
    ? `M0,${h} L0,${h * 0.2} C0,${h * 0.02} ${w * 0.6},-${h * 0.02} ${w},${h * 0.18} C${w * 1.15},${h * 0.35} ${w * 0.9},${h * 0.62} ${w * 0.2},${h * 0.72} L0,${h * 0.72}`
    : shape === 'beach'
      ? `M0,${h} L0,0 C${w * 0.8},0 ${w * 1.05},${h * 0.1} ${w},${h * 0.3} L${w * 0.75},${h * 0.85} L0,${h * 0.85}`
      : `M0,${h} L0,0 C${w * 0.9},${h * 0.02} ${w},${h * 0.2} ${w},${h * 0.45} C${w},${h * 0.7} ${w * 0.8},${h * 0.85} 0,${h * 0.85}`;
  const clip = id('ff');
  return `<g transform="translate(${x} ${y})">
    <clipPath id="${clip}"><path d="${d} Z"/></clipPath>
    <g clip-path="url(#${clip})"><rect width="${w * 1.2}" height="${h}" fill="${C.onyx}"/>
      <g transform="translate(${w * 0.55} ${h * 0.45}) rotate(90)"><text text-anchor="middle" font-family="${serif}" font-size="${w * 0.42}" fill="${C.ivory}">Studio Bloom</text></g>
      <rect width="${w * 0.12}" height="${h}" fill="url(#gold)"/><rect width="${w * 1.2}" height="${h}" filter="url(#fabric)"/><rect width="${w * 1.2}" height="${h}" fill="url(#clothShade)"/></g>
    <rect x="-4" y="0" width="8" height="${h + 40}" fill="url(#metalV)"/>
  </g>`;
}

export function flagScene(v = 'custom') {
  const pole = (x, top, bottom) => `<rect x="${x}" y="${top}" width="14" height="${bottom - top}" fill="url(#metalV)"/><circle cx="${x + 7}" cy="${top - 6}" r="12" fill="url(#gold)"/>`;
  const sky = `<rect width="1000" height="1000" fill="#dfe8ec"/><rect width="1000" height="1000" fill="url(#window)"/><ellipse cx="200" cy="200" rx="200" ry="50" fill="#fff" opacity="0.6" filter="url(#soft)"/><ellipse cx="780" cy="130" rx="160" ry="40" fill="#fff" opacity="0.5" filter="url(#soft)"/><rect y="860" width="1000" height="140" fill="#9aa587"/>`;
  if (['beach', 'feather', 'teardrop'].includes(v)) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${scene('', {}).match(/<defs>[\s\S]*<\/defs>/)[0]}${sky}
      ${featherFlag(360, 120, 700, v)}${featherFlag(620, 260, 560, v)}
      ${floorShadow(380, 900, 120, 14, 0.3)}${floorShadow(640, 900, 110, 14, 0.3)}
      <path d="M300,900 L420,880 L360,920 Z" fill="#26231f"/><path d="M580,900 L690,880 L640,920 Z" fill="#26231f"/></svg>\n`;
  }
  if (v === 'facade') {
    return scene(`<rect x="0" y="0" width="1000" height="860" fill="#d9d2c4"/>${Array.from({ length: 3 }, (_, i) => `<rect x="${120 + i * 300}" y="0" width="180" height="300" fill="#2b3035"/><rect x="${120 + i * 300}" y="420" width="180" height="300" fill="#2b3035"/>`).join('')}
      ${[200, 500, 800].map((x) => `<rect x="${x - 120}" y="320" width="240" height="14" fill="url(#metal)"/>${wavyFlag(x - 110, 334, 220, 440)}`).join('')}`, { bg: 'wall' });
  }
  if (v === 'banner') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${scene('', {}).match(/<defs>[\s\S]*<\/defs>/)[0]}${sky}
      ${pole(330, 80, 900)}<rect x="344" y="110" width="260" height="10" fill="url(#metal)"/>${wavyFlag(344, 120, 260, 640)}
      ${pole(640, 160, 900)}<rect x="654" y="190" width="200" height="10" fill="url(#metal)"/>${wavyFlag(654, 200, 200, 500, 'country')}</svg>\n`;
  }
  if (v === 'shop') {
    return scene(`<rect width="1000" height="860" fill="#ece5d8"/><rect x="0" y="560" width="1000" height="300" fill="#2b2825"/>
      <rect x="120" y="260" width="160" height="12" fill="url(#metal)" transform="rotate(-20 120 260)"/><circle cx="120" cy="262" r="10" fill="url(#metal)"/>
      <g transform="translate(140 250) rotate(-20)">${wavyFlag(0, 0, 360, 240)}</g>`, { bg: 'wall' });
  }
  if (v === 'window') {
    return scene(`<rect x="200" y="220" width="600" height="500" fill="#2b3035"/><rect x="200" y="220" width="600" height="500" fill="url(#photo)" opacity="0.4"/><rect x="180" y="200" width="640" height="540" fill="none" stroke="#2b2825" stroke-width="20"/>
      ${wavyFlag(330, 300, 260, 180)}${wavyFlag(430, 420, 240, 170, 'country')}
      ${[330, 590].map((x) => `<circle cx="${x}" cy="300" r="10" fill="#fff" opacity="0.7"/>`).join('')}`, { bg: 'wall' });
  }
  if (v === 'boat') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${scene('', {}).match(/<defs>[\s\S]*<\/defs>/)[0]}<rect width="1000" height="1000" fill="#dfe8ec"/>
      <rect y="640" width="1000" height="360" fill="#5d7f93"/>${Array.from({ length: 12 }, (_, i) => `<path d="M0,${680 + i * 26} q60,-10 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0" fill="none" stroke="#fff" stroke-opacity="0.15" stroke-width="3"/>`).join('')}
      <path d="M180,620 H820 L740,720 H260 Z" fill="#f4f1ec"/><rect x="480" y="160" width="12" height="460" fill="#cfc8bb"/>
      <rect x="492" y="200" width="10" height="10" fill="#555"/>${wavyFlag(500, 190, 240, 150)}</svg>\n`;
  }
  if (v === 'golf') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${scene('', {}).match(/<defs>[\s\S]*<\/defs>/)[0]}${sky.replace('#9aa587', '#7d9b5c')}
      <ellipse cx="500" cy="880" rx="420" ry="80" fill="#8fb36a"/><ellipse cx="480" cy="870" rx="26" ry="8" fill="#2b2825"/>
      <rect x="474" y="200" width="12" height="670" fill="#f4f1ec"/>${wavyFlag(486, 210, 260, 170, 'golf')}</svg>\n`;
  }
  if (v === 'bunting') {
    const pennants = (y0, sag, kinds) => Array.from({ length: 9 }, (_, i) => {
      const x = 60 + i * 100;
      const y = y0 + Math.sin((i / 8) * Math.PI) * sag;
      const fill = kinds[i % kinds.length];
      return `<polygon points="${x},${y} ${x + 90},${y + 4} ${x + 46},${y + 120}" fill="${fill}"/><polygon points="${x},${y} ${x + 90},${y + 4} ${x + 46},${y + 120}" filter="url(#fabric)"/>`;
    }).join('');
    return scene(`<path d="M40,160 Q500,330 960,160" fill="none" stroke="#3b2a1a" stroke-width="3"/>${pennants(160, 150, [C.onyx, C.gold, C.ivory])}
      <path d="M40,460 Q500,620 960,460" fill="none" stroke="#3b2a1a" stroke-width="3"/>${pennants(460, 140, [C.gold, C.ivory, C.onyx])}`, { bg: 'wall' });
  }
  const kind = v === 'country' ? 'country' : 'brand';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">${scene('', {}).match(/<defs>[\s\S]*<\/defs>/)[0]}${sky}
    ${pole(240, 100, 900)}${wavyFlag(254, 120, 560, 360, kind)}${floorShadow(250, 900, 60, 10, 0.3)}</svg>\n`;
}

export function flagAccessory(v) {
  const items = {
    wallmount: `<rect x="300" y="300" width="120" height="200" rx="10" fill="url(#metal)"/><rect x="380" y="370" width="420" height="22" rx="11" fill="url(#metal)" transform="rotate(-30 380 380)"/><circle cx="360" cy="340" r="8" fill="#555"/><circle cx="360" cy="460" r="8" fill="#555"/>`,
    parasol: `${floorShadow(500, 760, 230, 30, 0.35)}<ellipse cx="500" cy="700" rx="230" ry="60" fill="#26231f"/><rect x="270" y="640" width="460" height="60" fill="#26231f"/><ellipse cx="500" cy="640" rx="230" ry="60" fill="#3a3632"/><rect x="484" y="300" width="32" height="350" fill="url(#metal)"/>`,
    crossfoot: `${floorShadow(500, 760, 300, 30, 0.35)}<rect x="200" y="690" width="600" height="26" rx="6" fill="url(#metal)" transform="rotate(12 500 700)"/><rect x="200" y="690" width="600" height="26" rx="6" fill="url(#metal)" transform="rotate(-12 500 700)"/><rect x="486" y="380" width="28" height="320" fill="url(#metal)"/>`,
    waterbag: `${floorShadow(500, 770, 260, 30, 0.35)}<path d="M250,700 Q250,600 500,600 Q750,600 750,700 Q750,760 500,760 Q250,760 250,700 Z" fill="#26231f"/><ellipse cx="500" cy="660" rx="80" ry="24" fill="#3a3632"/><circle cx="660" cy="650" r="16" fill="#555"/>`,
    rotator: `<rect x="460" y="200" width="80" height="560" rx="10" fill="url(#metal)"/><rect x="440" y="420" width="120" height="70" rx="12" fill="#26231f"/><circle cx="500" cy="455" r="20" fill="url(#gold)"/>`,
    pole: `${floorShadow(500, 830, 260, 26, 0.3)}${Array.from({ length: 4 }, (_, i) => `<rect x="${330 + i * 30}" y="${180 + i * 30}" width="14" height="560" rx="7" fill="url(#metalV)" transform="rotate(${-8 + i * 4} 340 700)"/>`).join('')}<path d="M520,420 h220 v380 h-220 Z" fill="#26231f"/><rect x="540" y="430" width="180" height="10" fill="${C.gold}"/>`,
  };
  return scene(items[v] ?? '', { bg: 'floor' });
}
