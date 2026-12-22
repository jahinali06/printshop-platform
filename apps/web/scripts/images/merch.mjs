// Scenes for gifts and clothing.
import { C, id, scene, shadowOf, floorShadow, design, onDesk, sheet } from './lib.mjs';
import { pen } from './paper.mjs';

const fabricOver = (d) => `<path d="${d}" filter="url(#fabric)"/><path d="${d}" fill="url(#clothShade)"/>`;

export function tote(color = '#efe6d2', logoFg = C.onyx) {
  const body = 'M260,330 H740 L760,880 H240 Z';
  return scene(`${floorShadow(500, 890, 290, 26, 0.35)}
    <path d="M360,340 C360,140 640,140 640,340" fill="none" stroke="${color}" stroke-width="34"/>
    <path d="M360,340 C360,140 640,140 640,340" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="34"/>
    <path d="${body}" fill="${color}"/>${fabricOver(body)}
    <g transform="translate(360 470)">${design('logo', 280, 280, { fg: logoFg })}</g>`, { bg: 'wall' });
}

export function mugs(color = '#ffffff') {
  const mug = (x, y, s, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    ${floorShadow(150, 410, 170, 22, 0.35)}
    <path d="M250,110 C340,110 340,290 250,290" fill="none" stroke="${c}" stroke-width="34"/>
    <path d="M250,110 C340,110 340,290 250,290" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="34"/>
    <path d="M20,40 H280 V360 Q280,400 240,400 H60 Q20,400 20,360 Z" fill="${c}"/>
    <ellipse cx="150" cy="40" rx="130" ry="24" fill="#d9d4cb"/><ellipse cx="150" cy="44" rx="118" ry="18" fill="#3b2a1a"/>
    <g transform="translate(${flip ? 280 : 20} 120) scale(${flip ? -1 : 1} 1)"><g transform="translate(40 0)">${design('logo', 180, 200, { fg: c === '#16130f' ? C.ivory : C.onyx })}</g></g>
    <path d="M20,40 H280 V360 Q280,400 240,400 H60 Q20,400 20,360 Z" fill="url(#shade)"/>
    <rect x="50" y="70" width="18" height="300" rx="9" fill="#fff" opacity="0.35"/>
  </g>`;
  return scene(onDesk(`${mug(170, 300, 1, color)}${mug(830, 360, 0.85, '#16130f', true)}`));
}

export function pens(color = '#16130f') {
  return scene(onDesk(`
    ${[-30, -18, -6, 6].map((r, i) => `<g transform="translate(${170 + i * 40} ${360 + i * 90}) rotate(${r})">${pen(i % 2 ? color : C.onyx)}<text x="40" y="14" font-family="Georgia, serif" font-size="12" fill="${C.gold}">Studio Bloom</text></g>`).join('')}
    ${sheet(520, 300, 300, 420, { rot: 8, kind: 'brand' })}`));
}

export function bottle(kind = 'metal') {
  const col = kind === 'rpet' ? '#c8dfe6' : '#16130f';
  const b = (x, y, c) => `<g transform="translate(${x} ${y})">${floorShadow(110, 640, 140, 20, 0.35)}
    <rect x="70" y="0" width="80" height="60" rx="10" fill="${kind === 'rpet' ? '#2b2825' : 'url(#metal)'}"/>
    <path d="M60,60 H160 Q220,100 220,170 V600 Q220,640 180,640 H40 Q0,640 0,600 V170 Q0,100 60,60 Z" fill="${c}" opacity="${kind === 'rpet' ? 0.7 : 1}"/>
    <g transform="translate(20 260)">${design('logo', 180, 200, { fg: kind === 'rpet' ? C.onyx : C.ivory })}</g>
    <path d="M60,60 H160 Q220,100 220,170 V600 Q220,640 180,640 H40 Q0,640 0,600 V170 Q0,100 60,60 Z" fill="url(#shade)"/>
    <rect x="30" y="160" width="18" height="420" rx="9" fill="#fff" opacity="${kind === 'rpet' ? 0.5 : 0.25}"/></g>`;
  return scene(`${b(260, 200, col)}${b(540, 240, kind === 'rpet' ? '#e6d6bd' : C.gold)}`, { bg: 'desk' });
}

export function cups() {
  const cup = (x, y, c) => `<g transform="translate(${x} ${y})">${floorShadow(120, 560, 140, 20, 0.35)}
    <path d="M0,60 H240 L210,560 H30 Z" fill="${c}"/><rect x="-10" y="20" width="260" height="50" rx="12" fill="#2b2825"/>
    <g transform="translate(40 220)">${design('logo', 160, 200, { fg: c === C.onyx ? C.ivory : C.onyx })}</g>
    <path d="M0,60 H240 L210,560 H30 Z" fill="url(#shade)"/></g>`;
  return scene(`${cup(250, 260, C.ivory)}${cup(520, 300, '#a7b39a')}`, { bg: 'desk' });
}

export function hardNotebook() {
  return scene(onDesk(`
    <g transform="translate(240 160) rotate(-6)">${shadowOf('<rect width="400" height="560" rx="14" FILL/>')}
      <rect x="10" y="10" width="400" height="560" rx="14" fill="#e9e4da"/>
      <rect width="400" height="560" rx="14" fill="${C.onyx}"/><rect width="400" height="560" rx="14" filter="url(#fabric)"/>
      <g transform="translate(100 160)">${design('logo', 200, 220, { fg: C.gold })}</g>
      <rect x="330" y="-2" width="14" height="564" fill="${C.gold}"/><rect width="400" height="560" rx="14" fill="url(#light)"/></g>
    <g transform="translate(560 720) rotate(-24)">${pen()}</g>`));
}

export function seedCards() {
  return scene(onDesk(`
    ${sheet(160, 200, 380, 270, { rot: -10, paper: '#efe8da', flecks: '#7b8f5a', kind: 'brand', designOpts: { light: '#efe8da', accent: '#7f9a62' } })}
    ${sheet(420, 400, 380, 270, { rot: 6, paper: '#efe8da', flecks: '#7b8f5a', kind: 'label', designOpts: { bg: '#efe8da', accent: '#7f9a62' } })}
    <g transform="translate(760 300)"><path d="M0,200 Q-10,120 20,60" stroke="#5b6b48" stroke-width="6" fill="none"/><ellipse cx="40" cy="60" rx="34" ry="14" transform="rotate(-30 40 60)" fill="#6e7f58"/><ellipse cx="0" cy="110" rx="30" ry="12" transform="rotate(30 0 110)" fill="#5b6b48"/></g>`));
}

export function bookmarks(paper = 'card') {
  const opts = paper === 'eco' ? { paper: '#ece7dc', flecks: '#9a927f' } : {};
  return scene(onDesk(`
    ${sheet(250, 150, 150, 520, { rot: -14, kind: 'brandDark', ...opts })}
    ${sheet(430, 170, 150, 520, { rot: -2, kind: 'poster', ...opts })}
    ${sheet(600, 220, 150, 520, { rot: 10, kind: 'brand', ...opts })}`));
}

/* ---------------- clothing ---------------- */

const GARMENTS = {
  tee: 'M330,180 Q400,220 500,220 Q600,220 670,180 L860,270 L800,420 L720,380 L720,860 H280 V380 L200,420 L140,270 Z',
  long: 'M330,180 Q400,220 500,220 Q600,220 670,180 L820,250 L900,700 L820,720 L720,420 L720,860 H280 V420 L180,720 L100,700 L180,250 Z',
  polo: 'M330,180 L440,170 L500,260 L560,170 L670,180 L860,270 L800,420 L720,380 L720,860 H280 V380 L200,420 L140,270 Z',
};

function garment(type, color, o = {}) {
  const d = type === 'hoodie' || type === 'sweat' || type === 'jacket' ? GARMENTS.long : type === 'polo' ? GARMENTS.polo : GARMENTS.tee;
  const dark = ['#16130f', '#1f2a44', '#23412f', '#5c1f28', '#2b4fa0'].includes(color);
  const fg = dark ? C.ivory : C.onyx;
  const clip = id('gm');
  return `<g transform="translate(${o.x ?? 0} ${o.y ?? 0}) scale(${o.s ?? 1})">
    ${shadowOf(`<path d="${d}" FILL/>`, { dx: 14, dy: 20, amb: 0.3, con: 0.3 })}
    <clipPath id="${clip}"><path d="${d}"/></clipPath>
    <path d="${d}" fill="${color}"/>
    <g clip-path="url(#${clip})">
      ${type === 'hoodie' ? `<path d="M380,190 Q500,60 620,190 Q600,290 500,300 Q400,290 380,190 Z" fill="${color}"/><path d="M380,190 Q500,60 620,190 Q600,290 500,300 Q400,290 380,190 Z" fill="#000" opacity="0.15"/><path d="M360,620 H640 L620,740 H380 Z" fill="#000" opacity="0.1"/><line x1="470" y1="300" x2="465" y2="420" stroke="${fg}" stroke-width="5" opacity="0.6"/><line x1="530" y1="300" x2="535" y2="420" stroke="${fg}" stroke-width="5" opacity="0.6"/>` : `<path d="M400,200 Q500,280 600,200" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="16"/>`}
      ${type === 'polo' ? `<path d="M440,170 L500,260 L470,330 L420,200 Z" fill="${color}"/><path d="M560,170 L500,260 L530,330 L580,200 Z" fill="${color}"/><path d="M440,170 L500,260 L560,170" fill="none" stroke="#000" stroke-opacity="0.2" stroke-width="4"/><circle cx="500" cy="300" r="5" fill="${fg}" opacity="0.6"/><circle cx="500" cy="330" r="5" fill="${fg}" opacity="0.6"/>` : ''}
      ${type === 'jacket' ? `<line x1="500" y1="220" x2="500" y2="860" stroke="#9a968f" stroke-width="8"/><rect x="290" y="560" width="160" height="10" fill="#d9f75b"/><rect x="550" y="560" width="160" height="10" fill="#d9f75b"/><rect x="100" y="560" width="160" height="10" fill="#d9f75b" transform="rotate(10 180 565)"/>` : ''}
      ${type === 'sport' ? `<path d="M280,380 L720,520 L720,600 L280,460 Z" fill="${C.gold}" opacity="0.9"/>` : ''}
      <g transform="translate(${o.chest ? 560 : 400} ${type === 'hoodie' ? 360 : 320})">${design('logo', o.chest ? 110 : 200, o.chest ? 110 : 200, { fg })}</g>
      <path d="${d}" filter="url(#fabric)"/><rect width="1000" height="1000" fill="url(#clothShade)"/>
    </g>
  </g>`;
}

export function apparel(type = 'tee', color = '#16130f', second = '#efe6d2') {
  if (type === 'cap' || type === 'beanie' || type === 'bucket') return hats(type, color, second);
  const hanger = (x) => `<path d="M${x},90 q0,-30 20,-30 q20,0 20,20 q0,14 -20,24 L${x - 160},180 h360 L${x + 20},104" fill="none" stroke="#8f7352" stroke-width="6"/>`;
  return scene(`<rect x="0" y="80" width="1000" height="10" fill="url(#metal)"/>
    ${type === 'kids' ? `${garment('tee', second, { x: 40, y: 140, s: 0.55 })}${garment('tee', color, { x: 420, y: 150, s: 0.62 })}` : `${garment(type, second, { x: -150, y: 90, s: 0.78 })}${garment(type, color, { x: 210, y: 70, s: 0.82, chest: type === 'polo' || type === 'jacket' })}`}
    ${type === 'kids' ? '' : hanger(620)}`, { bg: 'wall' });
}

function hats(type, color, second) {
  const cap = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${floorShadow(200, 300, 230, 24, 0.35)}
    <path d="M40,220 Q40,40 220,40 Q400,40 400,220 Z" fill="${c}"/><path d="M40,220 Q40,40 220,40 Q400,40 400,220 Z" filter="url(#fabric)"/>
    <path d="M220,40 L220,220 M110,80 L160,220 M330,80 L280,220" stroke="#000" stroke-opacity="0.15" stroke-width="3"/>
    <path d="M300,215 Q470,200 520,250 Q470,290 320,262 Z" fill="${c}"/><path d="M300,215 Q470,200 520,250 Q470,290 320,262 Z" fill="#000" opacity="0.2"/>
    <circle cx="220" cy="42" r="10" fill="${c}"/><g transform="translate(150 90)">${design('logo', 140, 120, { fg: c === '#16130f' || c === '#1f2a44' ? C.gold : C.onyx })}</g>
    <path d="M40,220 Q40,40 220,40 Q400,40 400,220 Z" fill="url(#clothShade)"/></g>`;
  const beanie = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${floorShadow(200, 360, 220, 24, 0.35)}
    <path d="M30,280 Q30,20 200,20 Q370,20 370,280 Z" fill="${c}"/>${Array.from({ length: 16 }, (_, i) => `<line x1="${50 + i * 20}" y1="60" x2="${50 + i * 20}" y2="280" stroke="#000" stroke-opacity="0.08" stroke-width="6"/>`).join('')}
    <rect x="20" y="250" width="360" height="100" rx="20" fill="${c}"/><rect x="20" y="250" width="360" height="100" rx="20" fill="#000" opacity="0.12"/>
    <rect x="150" y="270" width="100" height="60" rx="4" fill="${C.ivory}"/><g transform="translate(150 266)">${design('logo', 100, 66)}</g>
    <path d="M30,280 Q30,20 200,20 Q370,20 370,280 Z" fill="url(#clothShade)"/></g>`;
  const bucket = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${floorShadow(220, 330, 260, 26, 0.35)}
    <path d="M0,260 Q220,200 440,260 Q440,320 220,320 Q0,320 0,260 Z" fill="${c}"/><path d="M0,260 Q220,200 440,260 Q440,320 220,320 Q0,320 0,260 Z" fill="#000" opacity="0.15"/>
    <path d="M90,250 L120,60 Q220,30 320,60 L350,250 Z" fill="${c}"/><path d="M90,250 L120,60 Q220,30 320,60 L350,250 Z" filter="url(#fabric)"/>
    <g transform="translate(160 110)">${design('logo', 120, 110, { fg: c === '#16130f' ? C.gold : C.onyx })}</g><path d="M90,250 L120,60 Q220,30 320,60 L350,250 Z" fill="url(#clothShade)"/></g>`;
  const f = { cap, beanie, bucket }[type];
  return scene(onDesk(`${f(80, 260, 0.9, second)}${f(430, 380, 1, color)}`));
}
