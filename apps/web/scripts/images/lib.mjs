// Shared drawing helpers for the product and option illustrations.
// Everything returns SVG markup strings. Colours follow the PrintBaskets palette.

export const C = {
  onyx: '#17140f',
  bronze: '#8c6a2f',
  gold: '#c8a45d',
  ivory: '#f7f3ec',
  paper: '#ffffff',
  line: '#a8a29e',
  ink: '#3d3832',
  shadow: '#2a1d0f',
};

let uid = 0;
export const id = (p = 'i') => `${p}${++uid}`;
export const resetIds = () => { uid = 0; };

export function rng(seed) {
  let s = seed % 2147483647 || 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/* ---------------- shared defs ---------------- */

export const SCENE_DEFS = `
  <filter id="wood" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.09" numOctaves="3" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.76  0 0 0 0 0.62  0 0 0 -1.1 1.05" result="g"/>
    <feFlood flood-color="#e6d6bd" result="b"/><feComposite in="g" in2="b" operator="over"/>
  </filter>
  <filter id="plaster" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="2" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.91  0 0 0 0 0.88  0 0 0 -0.25 0.32" result="g"/>
    <feFlood flood-color="#eeeae3" result="b"/><feComposite in="g" in2="b" operator="over"/>
  </filter>
  <filter id="marble" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="turbulence" baseFrequency="0.0022 0.0045" numOctaves="4" seed="3" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="a"/>
    <feComponentTransfer in="a" result="v"><feFuncA type="table" tableValues="0.75 0.45 0.12 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
    <feFlood flood-color="#b48f4f" result="vc"/><feComposite in="vc" in2="v" operator="in" result="veins"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.009000000000000001 0.018000000000000002" numOctaves="2" seed="10" result="n2"/>
    <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.57  0 0 0 0 0.53  0 0 0 0.18 -0.04" result="cloud"/>
    <feFlood flood-color="#f2ede5" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="cloud"/><feMergeNode in="veins"/></feMerge>
  </filter>
  <filter id="marbleWall" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="turbulence" baseFrequency="0.0018 0.004" numOctaves="4" seed="8" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="a"/>
    <feComponentTransfer in="a" result="v"><feFuncA type="table" tableValues="0.75 0.45 0.12 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
    <feFlood flood-color="#c09c5c" result="vc"/><feComposite in="vc" in2="v" operator="in" result="veins"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.0075 0.015" numOctaves="2" seed="15" result="n2"/>
    <feColorMatrix in="n2" type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.57  0 0 0 0 0.53  0 0 0 0.18 -0.04" result="cloud"/>
    <feFlood flood-color="#f1ebe2" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="cloud"/><feMergeNode in="veins"/></feMerge>
  </filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="4"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.08 0"/>
  </filter>
  <filter id="fabric" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.35 0.7" numOctaves="2" seed="9"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.07 0"/>
  </filter>
  <filter id="amb" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="24"/></filter>
  <filter id="con" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="leaf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e5c787"/><stop offset="0.45" stop-color="#c8a45d"/><stop offset="1" stop-color="#94722f"/></linearGradient>
  <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset="0.45" stop-color="#b9b9b9"/><stop offset="1" stop-color="#7d7d7d"/></linearGradient>
  <linearGradient id="rosegold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3cfc0"/><stop offset="0.5" stop-color="#c98f7c"/><stop offset="1" stop-color="#8e5a4c"/></linearGradient>
  <linearGradient id="light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></linearGradient>
  <linearGradient id="reflect" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.4" stop-color="#fff" stop-opacity="0.24"/>
    <stop offset="0.5" stop-color="#fff" stop-opacity="0.36"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="window" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8ea" stop-opacity="0.5"/><stop offset="0.55" stop-color="#fff8ea" stop-opacity="0.06"/><stop offset="1" stop-color="#fff8ea" stop-opacity="0"/></linearGradient>
  <radialGradient id="vignette" cx="0.45" cy="0.4" r="0.85"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1d0f" stop-opacity="0.4"/></radialGradient>
  <linearGradient id="photo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2f25"/><stop offset="0.5" stop-color="#7a5a3a"/><stop offset="1" stop-color="#1d1915"/></linearGradient>
  <radialGradient id="photoLight" cx="0.7" cy="0.3" r="0.6"><stop offset="0" stop-color="#f2d49a" stop-opacity="0.8"/><stop offset="1" stop-color="#f2d49a" stop-opacity="0"/></radialGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d8d8d"/><stop offset="0.3" stop-color="#e9e9e9"/><stop offset="0.55" stop-color="#a7a7a7"/><stop offset="1" stop-color="#6f6f6f"/></linearGradient>
  <linearGradient id="metalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e9e9"/><stop offset="1" stop-color="#8a8a8a"/></linearGradient>
  <linearGradient id="sun" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.55"/><stop offset="0.5" stop-color="#ffe9bf" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.06"/></linearGradient>
  <linearGradient id="ledge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.25" stop-color="#fff" stop-opacity="0.1"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></linearGradient>
  <linearGradient id="floorWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b99b74"/><stop offset="1" stop-color="#8f7352"/></linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></linearGradient>
  <linearGradient id="clothShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.22"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.06"/><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient>
`;

export function scene(body, { bg = 'desk' } = {}) {
  const back = bg === 'wall' ? wall() : bg === 'floor' ? floorScene() : desk();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><defs>${SCENE_DEFS}</defs>${back}${decor(bg)}${body}${finish(bg)}</svg>\n`;
}

function desk() {
  return `<rect width="1000" height="1000" filter="url(#marble)"/><rect width="1000" height="1000" fill="url(#sun)"/>
    <g opacity="0.08" fill="#fff">${[0, 1, 2].map((i) => `<polygon points="${620 + i * 120},0 ${700 + i * 120},0 ${300 + i * 120},1000 ${220 + i * 120},1000"/>`).join('')}</g>`;
}

function wall() {
  return `<rect width="1000" height="1000" filter="url(#marbleWall)"/>
    <rect y="846" width="1000" height="154" filter="url(#marble)"/>
    <rect y="846" width="1000" height="154" fill="url(#ledge)"/>
    <rect y="846" width="1000" height="3" fill="#fff" opacity="0.8"/><rect y="849" width="1000" height="2" fill="#000" opacity="0.08"/>
    <rect width="1000" height="1000" fill="url(#sun)"/>
    <g opacity="0.09" fill="#fff">${[0, 1, 2].map((i) => `<polygon points="${640 + i * 110},0 ${710 + i * 110},0 ${330 + i * 110},846 ${260 + i * 110},846"/>`).join('')}</g>`;
}

function floorScene() {
  return `<rect width="1000" height="1000" filter="url(#marble)"/><rect width="1000" height="1000" fill="url(#sun)"/>`;
}

/* ---------------- props from the reference photos ---------------- */

/** Small white hydrangea florets, seen from above. */
function florets(cx, cy, r, n, seed) {
  const R = rng(seed);
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, p = 9 + R() * 7, rot = R() * 90;
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})">${[0, 90, 180, 270].map((q) => `<ellipse cx="0" cy="${-p * 0.55}" rx="${p * 0.42}" ry="${p * 0.6}" transform="rotate(${q})" fill="#fbf8f2"/>`).join('')}<circle r="${p * 0.16}" fill="#d9c49a"/></g>`;
  }
  return `<g filter="url(#con)" opacity="0.35" transform="translate(10 14)">${s.replace(/#fbf8f2|#d9c49a/g, C.shadow)}</g>${s}`;
}

/** Ribbed glass candle holder from above, with a warm glow. */
function candleTop(cx, cy, r) {
  const ribs = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return `<line x1="${cx + Math.cos(a) * r * 0.62}" y1="${cy + Math.sin(a) * r * 0.62}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="#fff" stroke-opacity="0.55" stroke-width="3"/>`; }).join('');
  return `<circle cx="${cx + 18}" cy="${cy + 24}" r="${r}" fill="${C.shadow}" opacity="0.25" filter="url(#soft)"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.6}" fill="#ffd98a" opacity="0.18" filter="url(#amb)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#efe2c4" opacity="0.75"/>${ribs}
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#gold)" stroke-width="6"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="#f6ead0"/><circle cx="${cx}" cy="${cy}" r="${r * 0.12}" fill="#ffcf6b"/>`;
}

/** Brass tray rim, from above. */
const trayTop = (cx, cy, r) => `<circle cx="${cx + 14}" cy="${cy + 18}" r="${r}" fill="${C.shadow}" opacity="0.25" filter="url(#soft)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gold)"/><circle cx="${cx}" cy="${cy}" r="${r * 0.86}" fill="#b8954f"/><circle cx="${cx}" cy="${cy}" r="${r * 0.86}" fill="url(#reflect)" opacity="0.6"/>`;

/** Glass vase with white flowers, standing on the ledge (side view). */
function vaseSide(x, base) {
  const stems = [[-30, -230], [0, -270], [28, -240], [-55, -190], [50, -200]].map(([dx, dy]) => `<path d="M${x + 60},${base - 150} Q${x + 60 + dx * 0.4},${base - 220} ${x + 60 + dx},${base + dy - 20}" stroke="#7d8a5c" stroke-width="3" fill="none"/>`).join('');
  return `${stems}${florets(x + 60, base - 320, 80, 34, 17)}
    <ellipse cx="${x + 66}" cy="${base + 4}" rx="70" ry="10" fill="${C.shadow}" opacity="0.25" filter="url(#soft)"/>
    <path d="M${x + 15},${base - 170} H${x + 105} L${x + 112},${base - 10} Q${x + 112},${base} ${x + 100},${base} H${x + 20} Q${x + 8},${base} ${x + 8},${base - 10} Z" fill="#e8dcc3" opacity="0.55"/>
    ${Array.from({ length: 9 }, (_, i) => `<line x1="${x + 22 + i * 10}" y1="${base - 165}" x2="${x + 18 + i * 11}" y2="${base - 6}" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/>`).join('')}
    <rect x="${x + 10}" y="${base - 176}" width="100" height="8" rx="3" fill="url(#gold)"/>
    <rect x="${x + 18}" y="${base - 70}" width="84" height="60" fill="#d9c79e" opacity="0.4"/>`;
}

function decor(bg) {
  if (bg === 'wall') return vaseSide(28, 860) + `<g transform="translate(900 820)"><ellipse cx="0" cy="40" rx="70" ry="10" fill="${C.shadow}" opacity="0.25" filter="url(#soft)"/><path d="M-50,40 Q-50,-40 0,-50 Q50,-40 50,40 Z" fill="url(#gold)"/><path d="M-30,30 Q-34,-20 -6,-38" stroke="#fff" stroke-opacity="0.5" stroke-width="5" fill="none"/></g>`;
  if (bg === 'floor') return '';
  return candleTop(40, 40, 110) + florets(960, 40, 120, 46, 5) + trayTop(-30, 1010, 170);
}

function finish(bg) {
  const leaves = `<g fill="${C.shadow}" opacity="${bg === 'wall' ? 0.1 : 0.13}" filter="url(#leaf)">
    <ellipse cx="900" cy="110" rx="150" ry="36" transform="rotate(-35 900 110)"/>
    <ellipse cx="975" cy="250" rx="120" ry="30" transform="rotate(-15 975 250)"/>
    <ellipse cx="800" cy="20" rx="110" ry="26" transform="rotate(-60 800 20)"/></g>`;
  return `${leaves}<rect width="1000" height="1000" fill="url(#vignette)"/>`;
}

/* ---------------- shadows ---------------- */

/** Ambient + contact shadow for any shape markup (given as an element string with fill placeholder). */
export function shadowOf(shape, { dx = 18, dy = 26, amb = 0.4, con = 0.5 } = {}) {
  const s = (fill, op, filter, t) => shape.replace('FILL', `fill="${fill}" opacity="${op}" filter="url(#${filter})" transform="translate(${t})"`);
  return s(C.shadow, amb, 'amb', `${dx} ${dy}`) + s(C.shadow, con, 'con', '3 5');
}

export const floorShadow = (cx, cy, rx, ry, op = 0.25) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.shadow}" opacity="${op}" filter="url(#soft)"/>`;

/* ---------------- designs printed on things ---------------- */

const serif = "Georgia, 'Times New Roman', serif";
const sans = 'Arial, Helvetica, sans-serif';
const black = "'Arial Black', Arial, Helvetica, sans-serif";

const bars = (x, y, w, n, gap, h, color = C.line) =>
  Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${w * (i % 3 === 2 ? 0.7 : i % 2 ? 0.88 : 1)}" height="${h}" rx="${h / 2}" fill="${color}"/>`).join('');

/** Ivory and gold ribbons sweeping across the bottom of a design, like the reference photos. */
export function wave(w, h, o = {}) {
  const y = h * (o.at ?? 0.72);
  return `<path d="M0,${y + h * 0.1} C${w * 0.3},${y - h * 0.02} ${w * 0.6},${y + h * 0.16} ${w},${y - h * 0.06} V${h} H0 Z" fill="${o.fill ?? '#e9dcc4'}"/>
    <path d="M0,${y + h * 0.1} C${w * 0.3},${y - h * 0.02} ${w * 0.6},${y + h * 0.16} ${w},${y - h * 0.06}" fill="none" stroke="url(#gold)" stroke-width="${Math.max(2, h * 0.012)}"/>
    <path d="M0,${y + h * 0.16} C${w * 0.35},${y + h * 0.05} ${w * 0.65},${y + h * 0.2} ${w},${y + h * 0.02}" fill="none" stroke="url(#gold)" stroke-width="${Math.max(1, h * 0.005)}" opacity="0.8"/>`;
}

/**
 * A design drawn in a w x h box at the origin.
 * kinds: flyer, brand, brandDark, poster, menu, photo, sale, open, card, cardBack, label, logo
 */
export function design(kind, w, h, o = {}) {
  const ink = o.ink ?? C.onyx;
  const accent = o.accent ?? 'url(#gold)';
  const light = o.light ?? C.ivory;
  switch (kind) {
    case 'flyer': {
      return `<rect width="${w}" height="${h}" fill="${ink}"/>
        <text x="${w / 2}" y="${h * 0.14}" text-anchor="middle" font-family="${sans}" font-size="${w * 0.034}" letter-spacing="${w * 0.014}" fill="${o.accentText ?? C.gold}">STUDIO BLOOM</text>
        <text x="${w / 2}" y="${h * 0.3}" text-anchor="middle" font-family="${serif}" font-size="${w * 0.13}" fill="${light}">Spring</text>
        <text x="${w / 2}" y="${h * 0.41}" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="${w * 0.12}" fill="${o.accentText ?? C.gold}">Collection</text>
        <rect x="${w * 0.4}" y="${h * 0.45}" width="${w * 0.2}" height="${h * 0.004}" fill="${accent}"/>
        <text x="${w / 2}" y="${h * 0.52}" text-anchor="middle" font-family="${sans}" font-size="${w * 0.032}" letter-spacing="${w * 0.01}" fill="#d6d3d1">NEW SEASON · 30% OFF</text>
        ${wave(w, h, { at: 0.66, fill: light })}
        <text x="${w / 2}" y="${h * 0.9}" text-anchor="middle" font-family="${sans}" font-size="${w * 0.03}" letter-spacing="${w * 0.01}" fill="${ink}">STUDIOBLOOM.EXAMPLE</text>`;
    }
    case 'brand':
    case 'brandDark': {
      const bg = kind === 'brand' ? light : ink;
      const fg = kind === 'brand' ? ink : light;
      const m = Math.min(w, h);
      return `<rect width="${w}" height="${h}" fill="${bg}"/>${kind === 'brandDark' ? wave(w, h, { at: 0.88 }) : `<path d="M${w * 0.55},0 C${w * 0.75},${h * 0.2} ${w * 0.9},${h * 0.1} ${w},${h * 0.3}" fill="none" stroke="url(#gold)" stroke-width="${m * 0.008}"/>`}
        <circle cx="${w / 2}" cy="${h * 0.42}" r="${m * 0.16}" fill="none" stroke="${accent}" stroke-width="${m * 0.018}"/>
        <text x="${w / 2}" y="${h * 0.42 + m * 0.07}" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="${m * 0.2}" fill="${fg}">B</text>
        <text x="${w / 2}" y="${h * 0.72}" text-anchor="middle" font-family="${serif}" font-size="${m * 0.11}" fill="${fg}">Studio Bloom</text>
        <text x="${w / 2}" y="${h * 0.82}" text-anchor="middle" font-family="${sans}" font-size="${m * 0.045}" letter-spacing="${m * 0.015}" fill="${o.accentText ?? C.gold}">INTERIORS</text>`;
    }
    case 'card':
      return `<rect width="${w}" height="${h}" fill="${o.bg ?? light}"/><path d="M${w * 0.6},${h} C${w * 0.75},${h * 0.7} ${w * 0.85},${h * 0.85} ${w},${h * 0.55} V${h} Z" fill="#e9dcc4"/><path d="M${w * 0.6},${h} C${w * 0.75},${h * 0.7} ${w * 0.85},${h * 0.85} ${w},${h * 0.55}" fill="none" stroke="url(#gold)" stroke-width="${h * 0.012}"/>
        <text x="${w * 0.08}" y="${h * 0.28}" font-family="${serif}" font-size="${h * 0.14}" fill="${ink}">Studio Bloom</text>
        <text x="${w * 0.08}" y="${h * 0.4}" font-family="${sans}" font-size="${h * 0.06}" letter-spacing="${h * 0.015}" fill="${o.accentText ?? C.bronze}">INTERIORS · JOINERY</text>
        <rect x="${w * 0.08}" y="${h * 0.48}" width="${w * 0.12}" height="${h * 0.012}" fill="${accent}"/>
        <text x="${w * 0.08}" y="${h * 0.7}" font-family="${sans}" font-size="${h * 0.07}" fill="${ink}">Alex Morgan</text>
        <text x="${w * 0.08}" y="${h * 0.8}" font-family="${sans}" font-size="${h * 0.055}" fill="#77716a">hello@studiobloom.example</text>
        <text x="${w * 0.08}" y="${h * 0.89}" font-family="${sans}" font-size="${h * 0.055}" fill="#77716a">0161 000 0000</text>`;
    case 'cardBack':
      return `<rect width="${w}" height="${h}" fill="${o.bg ?? ink}"/>${wave(w, h, { at: 0.86 })}
        <circle cx="${w / 2}" cy="${h * 0.44}" r="${h * 0.2}" fill="none" stroke="${accent}" stroke-width="${h * 0.02}"/>
        <text x="${w / 2}" y="${h * 0.53}" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="${h * 0.26}" fill="${o.fg ?? light}">B</text>
        <text x="${w / 2}" y="${h * 0.84}" text-anchor="middle" font-family="${serif}" font-size="${h * 0.1}" fill="${o.fg ?? light}">Studio Bloom</text>`;
    case 'poster':
      return `<rect width="${w}" height="${h}" fill="${ink}"/>
        <circle cx="${w * 0.66}" cy="${h * 0.3}" r="${w * 0.22}" fill="${accent}"/>
        <path d="M0,${h * 0.55} L${w * 0.25},${h * 0.38} L${w * 0.42},${h * 0.5} L${w * 0.62},${h * 0.32} L${w},${h * 0.56} V${h} H0 Z" fill="#2a2621"/>
        <path d="M0,${h * 0.62} L${w * 0.3},${h * 0.48} L${w * 0.55},${h * 0.6} L${w * 0.8},${h * 0.46} L${w},${h * 0.6} V${h} H0 Z" fill="#3a352f"/>
        ${wave(w, h, { at: 0.72, fill: light })}
        <text x="${w / 2}" y="${h * 0.86}" text-anchor="middle" font-family="${serif}" font-size="${w * 0.1}" letter-spacing="${w * 0.01}" fill="${ink}">SUMMIT</text>
        <text x="${w / 2}" y="${h * 0.93}" text-anchor="middle" font-family="${sans}" font-size="${w * 0.03}" letter-spacing="${w * 0.012}" fill="${o.accentText ?? C.bronze}">ART PRINT · LIMITED EDITION</text>`;
    case 'menu':
      return `<rect width="${w}" height="${h}" fill="${light}"/>
        <text x="${w / 2}" y="${h * 0.14}" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="${w * 0.12}" fill="${ink}">Menu</text>
        <rect x="${w * 0.4}" y="${h * 0.18}" width="${w * 0.2}" height="${h * 0.006}" fill="${accent}"/>
        ${Array.from({ length: 7 }, (_, i) => `<rect x="${w * 0.1}" y="${h * (0.27 + i * 0.09)}" width="${w * (0.45 + (i % 3) * 0.08)}" height="${h * 0.016}" rx="${h * 0.008}" fill="${ink}" opacity="0.75"/><rect x="${w * 0.1}" y="${h * (0.3 + i * 0.09)}" width="${w * 0.5}" height="${h * 0.01}" rx="${h * 0.005}" fill="${C.line}"/><text x="${w * 0.9}" y="${h * (0.285 + i * 0.09)}" text-anchor="end" font-family="${sans}" font-size="${w * 0.04}" fill="${ink}">${(6 + i * 1.5).toFixed(2)}</text>`).join('')}`;
    case 'photo':
      return `<rect width="${w}" height="${h}" fill="url(#photo)"/><rect width="${w}" height="${h}" fill="url(#photoLight)"/>
        <path d="M${w * 0.36},${h} Q${w * 0.4},${h * 0.55} ${w * 0.55},${h * 0.48} Q${w * 0.7},${h * 0.55} ${w * 0.74},${h} Z" fill="${C.gold}" opacity="0.9"/>
        <rect x="${w * 0.535}" y="${h * 0.1}" width="${w * 0.03}" height="${h * 0.38}" fill="#0f0d0a"/>
        <ellipse cx="${w * 0.55}" cy="${h * 0.48}" rx="${w * 0.1}" ry="${h * 0.02}" fill="#f8e2b0" opacity="0.6"/>`;
    case 'open':
      return `<rect width="${w}" height="${h}" fill="${ink}"/>
        <text x="${w / 2}" y="${h * 0.42}" text-anchor="middle" font-family="${serif}" font-size="${Math.min(w, h) * 0.17}" fill="${light}">Studio Bloom</text>
        <rect x="${w * 0.35}" y="${h * 0.5}" width="${w * 0.3}" height="${h * 0.012}" fill="${accent}"/>
        <text x="${w / 2}" y="${h * 0.68}" text-anchor="middle" font-family="${sans}" font-size="${Math.min(w, h) * 0.07}" letter-spacing="${Math.min(w, h) * 0.02}" fill="${o.accentText ?? C.gold}">OPEN 9 – 5</text>`;
    case 'sale':
      return `<rect width="${w}" height="${h}" fill="${ink}"/>
        <text x="${w * 0.06}" y="${h * 0.62}" font-family="${black}" font-weight="900" font-size="${h * 0.48}" fill="${light}">SALE</text>
        <text x="${w * 0.94}" y="${h * 0.42}" text-anchor="end" font-family="${serif}" font-style="italic" font-size="${h * 0.2}" fill="${o.accentText ?? C.gold}">up to</text>
        <text x="${w * 0.94}" y="${h * 0.74}" text-anchor="end" font-family="${black}" font-weight="900" font-size="${h * 0.34}" fill="${o.accentText ?? C.gold}">50%</text>
        <rect y="${h * 0.86}" width="${w}" height="${h * 0.04}" fill="${accent}"/>`;
    case 'logo': {
      const m = Math.min(w, h);
      return `<circle cx="${w / 2}" cy="${h / 2 - m * 0.08}" r="${m * 0.22}" fill="none" stroke="${accent}" stroke-width="${m * 0.03}"/>
        <text x="${w / 2}" y="${h / 2 + m * 0.02}" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="${m * 0.3}" fill="${o.fg ?? ink}">B</text>
        <text x="${w / 2}" y="${h / 2 + m * 0.3}" text-anchor="middle" font-family="${serif}" font-size="${m * 0.13}" fill="${o.fg ?? ink}">Studio Bloom</text>`;
    }
    case 'label':
      return `<rect width="${w}" height="${h}" fill="${o.bg ?? light}"/>
        <text x="${w / 2}" y="${h * 0.42}" text-anchor="middle" font-family="${serif}" font-style="italic" font-size="${Math.min(w, h) * 0.22}" fill="${ink}">Bloom</text>
        <text x="${w / 2}" y="${h * 0.62}" text-anchor="middle" font-family="${sans}" font-size="${Math.min(w, h) * 0.08}" letter-spacing="${Math.min(w, h) * 0.02}" fill="${o.accentText ?? C.bronze}">SMALL BATCH</text>
        <rect x="${w * 0.35}" y="${h * 0.7}" width="${w * 0.3}" height="${h * 0.02}" fill="${accent}"/>`;
    default:
      return `<rect width="${w}" height="${h}" fill="${light}"/>`;
  }
}

/* ---------------- a printed sheet ---------------- */

/**
 * A flat printed sheet lying on the desk.
 * o: rot, paper colour, kind (design), gloss, curl, grain, flecks, foil, designOpts
 */
export function sheet(x, y, w, h, o = {}) {
  const clip = id('clip');
  const curl = o.curl ? Math.min(w, h) * 0.22 : 0;
  const shape = curl
    ? `M0,0 H${w} V${h - curl} Q${w - curl * 0.08},${h - curl * 0.35} ${w - curl},${h} H0 Z`
    : `M0,0 H${w} V${h} H0 Z`;
  const flap = curl
    ? `<path d="M${w},${h - curl} Q${w - curl * 0.08},${h - curl * 0.35} ${w - curl},${h} Q${w - curl * 0.82},${h - curl * 0.6} ${w - curl * 0.86},${h - curl * 1.05} Q${w - curl * 0.4},${h - curl * 0.9} ${w},${h - curl} Z" fill="${o.backColor ?? '#f1efeb'}"/>
       <path d="M${w},${h - curl} Q${w - curl * 0.4},${h - curl * 0.9} ${w - curl * 0.86},${h - curl * 1.05}" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.8"/>`
    : '';
  const r = rng(Math.round(x * 7 + y * 13 + w));
  const flecks = o.flecks
    ? Array.from({ length: Math.round(w * h / 900) }, () => `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(0.6 + r() * 1.4).toFixed(1)}" fill="${o.flecks}" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`).join('')
    : '';
  return `<g transform="translate(${x} ${y}) rotate(${o.rot ?? 0})">
    ${shadowOf(`<path d="${shape}" FILL/>`, o.shadow)}
    <clipPath id="${clip}"><path d="${shape}"/></clipPath>
    <path d="${shape}" fill="${o.paper ?? C.paper}"/>
    <g clip-path="url(#${clip})">
      ${o.kind ? design(o.kind, w, h, o.designOpts) : ''}
      ${flecks}
      ${o.grain === false ? '' : `<rect width="${w}" height="${h}" filter="url(#grain)"/>`}
      <rect width="${w}" height="${h}" fill="url(#light)"/>
      ${o.gloss ? `<polygon points="${-w * 0.1},${h * 0.55} ${w * 0.5},${-h * 0.05} ${w * 0.78},${-h * 0.05} ${w * 0.18},${h * 0.55}" fill="url(#reflect)"/>` : ''}
      ${o.sheen ? `<rect width="${w}" height="${h}" fill="url(#${o.sheen})" opacity="0.35" style="mix-blend-mode:screen"/>` : ''}
      ${curl ? `<path d="M${w},${h - curl} Q${w - curl * 0.08},${h - curl * 0.35} ${w - curl},${h} L${w - curl * 2},${h} L${w},${h - curl * 2} Z" fill="#000" opacity="0.08"/>` : ''}
    </g>
    ${flap}
    ${o.edge ? `<path d="${shape}" fill="none" stroke="${o.edge}" stroke-width="${o.edgeWidth ?? 2}"/>` : ''}
  </g>`;
}

/** Wrap content in a tilted "seen from above" transform so it reads as lying on the desk. */
export const onDesk = (body, dx = 60, dy = 0) => `<g transform="matrix(1 0 -0.1 0.92 ${dx} ${dy})">${body}</g>`;

export { serif, sans, black, bars };
