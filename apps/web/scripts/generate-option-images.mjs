// Generates the SVG illustrations for the product option tiles.
// Usage: node scripts/generate-option-images.mjs [outDir]
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] ?? 'public/images/options';
fs.mkdirSync(out, { recursive: true });
// Every tile sits on the same gold-veined marble as the product photos.
const MARBLE = `<defs><filter id="tileMarble" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="turbulence" baseFrequency="0.011 0.022" numOctaves="4" seed="3" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="a"/>
  <feComponentTransfer in="a" result="v"><feFuncA type="table" tableValues="0.7 0.4 0.1 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
  <feFlood flood-color="#b8955a" result="vc"/><feComposite in="vc" in2="v" operator="in" result="veins"/>
  <feFlood flood-color="#f3eee6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="veins"/></feMerge>
</filter><linearGradient id="tileSun" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.5"/><stop offset="1" stop-color="#000" stop-opacity="0.05"/></linearGradient></defs>
<rect width="200" height="200" filter="url(#tileMarble)"/><rect width="200" height="200" fill="url(#tileSun)"/>`;
const write = (name, svg) => fs.writeFileSync(path.join(out, name), svg.trim().replace('<rect width="200" height="200" fill="#f1efeb"/>', MARBLE) + '\n');

// Seeded random so the images are stable between runs.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/* ---------------- Paper / material images ---------------- */

// Flyer corners, with the bottom-right corner curled up.
const A = [42, 26], B = [156, 16], D = [52, 184];
const P1 = [166, 122]; // on edge B->C
const P2 = [116, 178]; // on edge D->C
const F = [128, 132]; // tip of the curled corner
const front = `M${A} L${B} L${P1} Q${[150, 150]} ${P2} L${D} Z`;
const flap = `M${P1} Q${[150, 150]} ${P2} Q${[118, 150]} ${F} Q${[146, 128]} ${P1} Z`;

const MATERIALS = {
  glossy: {
    paper: '#ffffff', back: ['#ffffff', '#dcdcdc'],
    dark: '#15120e', accent: '#d4a24a', red: '#c8323c', line: '#9b9b9b',
    sheen: [{ from: [20, 60], to: [190, 10], width: 26, opacity: 0.85 }, { from: [30, 140], to: [190, 80], width: 8, opacity: 0.6 }],
    shadow: 0.35, blur: 4,
  },
  matte: {
    paper: '#f7f7f5', back: ['#f7f7f5', '#e2e1de'],
    dark: '#2b2824', accent: '#b9925a', red: '#a8474c', line: '#a5a29d',
    sheen: [], shadow: 0.25, blur: 7,
  },
  uncoated: {
    paper: '#faf7f0', back: ['#faf7f0', '#e6e1d6'],
    dark: '#3d3832', accent: '#b0905f', red: '#9c5552', line: '#aaa49a',
    sheen: [], shadow: 0.22, blur: 7, grain: 0.22,
  },
  recycled: {
    paper: '#ebe6db', back: ['#ebe6db', '#d5cfc1'],
    dark: '#3f3b34', accent: '#7f9a62', red: '#8d6a4f', line: '#a39d90',
    sheen: [], shadow: 0.22, blur: 7, grain: 0.25, flecks: '#9a927f',
  },
  silk: {
    paper: '#fdfdfc', back: ['#fdfdfc', '#e4e3e0'],
    dark: '#1f1c18', accent: '#c99c50', red: '#b83c43', line: '#9f9d99',
    sheen: [{ from: [10, 90], to: [190, 20], width: 60, opacity: 0.38 }],
    shadow: 0.28, blur: 5,
  },
  'soft-touch': {
    paper: '#2a2725', back: ['#3a3633', '#1f1d1b'],
    dark: '#2a2725', accent: '#c8a45d', red: '#c8a45d', line: '#6d6862',
    sheen: [], shadow: 0.3, blur: 8, grain: 0.12, velvet: true,
  },
  seed: {
    paper: '#efe8da', back: ['#efe8da', '#d9d0bd'],
    dark: '#4a5a3a', accent: '#7f9a62', red: '#a0855a', line: '#a39d90',
    sheen: [], shadow: 0.22, blur: 7, grain: 0.28, flecks: '#7b8f5a',
  },
  'metallic-gold': {
    paper: '#ead7a8', back: ['#f3e3b8', '#b9954f'],
    dark: '#3b2a1a', accent: '#8c6a2f', red: '#8c6a2f', line: '#a88c55',
    sheen: [{ from: [20, 60], to: [190, 10], width: 34, opacity: 0.9 }, { from: [30, 150], to: [190, 90], width: 14, opacity: 0.6 }],
    shadow: 0.32, blur: 5,
  },
  'metallic-silver': {
    paper: '#d9dadb', back: ['#eeeeee', '#9c9d9f'],
    dark: '#26282b', accent: '#6f7378', red: '#4f5357', line: '#9a9c9f',
    sheen: [{ from: [20, 60], to: [190, 10], width: 34, opacity: 0.95 }, { from: [30, 150], to: [190, 90], width: 14, opacity: 0.6 }],
    shadow: 0.32, blur: 5,
  },
  pearl: {
    paper: '#f6f1ee', back: ['#fbf7f4', '#ddd0cb'],
    dark: '#2b2622', accent: '#c98f7c', red: '#b07a6c', line: '#b3a9a4',
    sheen: [{ from: [10, 90], to: [190, 20], width: 60, opacity: 0.5 }],
    shadow: 0.26, blur: 5,
  },
  synthetic: {
    paper: '#ffffff', back: ['#ffffff', '#d7e2ea'],
    dark: '#15120e', accent: '#c8a45d', red: '#c8323c', line: '#9b9b9b',
    sheen: [{ from: [20, 70], to: [190, 20], width: 20, opacity: 0.9 }, { from: [20, 120], to: [190, 70], width: 20, opacity: 0.7 }],
    shadow: 0.3, blur: 4,
  },
  kraft: {
    paper: '#c79f6f', back: ['#c79f6f', '#a9814f'],
    dark: '#3b2a1a', accent: '#3b2a1a', red: '#5a3c22', line: '#7d5c38',
    sheen: [], shadow: 0.25, blur: 7, grain: 0.3, flecks: '#8c6a43', inkOnly: true,
  },
};

function sheenBand({ from, to, width, opacity }, i) {
  // A soft diagonal band of reflected light.
  const [x1, y1] = from, [x2, y2] = to;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * width, ny = (dx / len) * width;
  return `
    <linearGradient id="sheen${i}" gradientUnits="userSpaceOnUse" x1="${x1 + nx}" y1="${y1 + ny}" x2="${x1 - nx}" y2="${y1 - ny}">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="${opacity}"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <polygon points="${x1 + nx},${y1 + ny} ${x2 + nx},${y2 + ny} ${x2 - nx},${y2 - ny} ${x1 - nx},${y1 - ny}" fill="url(#sheen${i})"/>`;
}

function design(m) {
  // A simple flyer design: dark header block, accent stripe, headline bars and body text.
  const header = m.inkOnly
    ? `<polygon points="42,26 156,16 160,66 46,76" fill="none" stroke="${m.dark}" stroke-width="3"/>`
    : `<polygon points="42,26 156,16 160,66 46,76" fill="${m.dark}"/>`;
  const headline = m.inkOnly ? m.dark : '#ffffff';
  const lines = [96, 106, 116, 126, 136]
    .map((y, i) => `<line x1="${54}" y1="${y + 6 - i * 0}" x2="${i % 2 ? 128 : 140}" y2="${y - 4}" stroke="${m.line}" stroke-width="3" stroke-linecap="round"/>`)
    .join('');
  return `
    ${header}
    <polygon points="46,76 160,66 161,74 47,84" fill="${m.accent}"/>
    <line x1="56" y1="46" x2="120" y2="40" stroke="${headline}" stroke-width="7" stroke-linecap="round"/>
    <line x1="56" y1="60" x2="100" y2="56" stroke="${headline}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
    <circle cx="138" cy="42" r="10" fill="${m.red}"/>
    ${lines}
    <rect x="58" y="150" width="34" height="12" rx="2" transform="rotate(-5 58 150)" fill="${m.accent}"/>`;
}

function materialSvg(id, m) {
  const r = rng(id.length * 977 + 13);
  const flecks = m.flecks
    ? Array.from({ length: 70 }, () => `<circle cx="${(30 + r() * 140).toFixed(1)}" cy="${(14 + r() * 175).toFixed(1)}" r="${(0.4 + r() * 0.9).toFixed(2)}" fill="${m.flecks}" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`).join('')
    : '';
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <clipPath id="face"><path d="${front}"/></clipPath>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${m.blur}"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/></filter>
    <linearGradient id="back" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m.back[0]}"/><stop offset="1" stop-color="${m.back[1]}"/></linearGradient>
    <radialGradient id="velvet" cx="0.35" cy="0.3" r="0.9"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></radialGradient>
    <linearGradient id="curlShade" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="200" height="200" fill="#f1efeb"/>
  <path d="${front}" transform="translate(5 7)" fill="#000" opacity="${m.shadow}" filter="url(#shadow)"/>
  <path d="${front}" fill="${m.paper}"/>
  <g clip-path="url(#face)">
    ${design(m)}
    ${flecks}
    ${m.grain ? `<rect width="200" height="200" filter="url(#grain)" opacity="${m.grain}" style="mix-blend-mode:multiply"/>` : ''}
    ${m.velvet ? '<rect width="200" height="200" fill="url(#velvet)"/>' : ''}
    ${m.sheen.map(sheenBand).join('')}
    <path d="M${P1} Q150,150 ${P2} L${[P2[0] - 30, P2[1] - 6]} L${[P1[0] - 8, P1[1] - 30]} Z" fill="url(#curlShade)"/>
  </g>
  <path d="${flap}" transform="translate(2 4)" fill="#000" opacity="0.18" filter="url(#shadow)"/>
  <path d="${flap}" fill="url(#back)"/>
  ${m.sheen.length ? `<path d="M${P1} Q146,128 ${F}" stroke="#fff" stroke-width="2" fill="none" opacity="0.9"/>` : ''}
</svg>`;
}

for (const [id, m] of Object.entries(MATERIALS)) write(`material-${id}.svg`, materialSvg(id, m));

/* ---------------- Paper thickness images ----------------
   A sheet resting on a block and hanging over its edge: thin paper droops,
   thick card stays straight, and the edge gets thicker. */

const GSMS = [90, 115, 130, 135, 150, 170, 250, 300, 350, 400, 450];
function thicknessSvg(gsm) {
  const k = Math.min(1.12, Math.max(-0.05, (gsm - 115) / (400 - 115)));
  const t = 1.2 + k * 5.3; // stroke thickness
  const droop = Math.max(0, 62 - k * 58); // degrees
  const rad = (droop * Math.PI) / 180;
  const L = 82, ex = 104, ey = 96;
  const endX = ex + L * Math.cos(rad), endY = ey + L * Math.sin(rad);
  const c1 = [ex + L * 0.4, ey];
  const c2 = [endX - L * 0.35 * Math.cos(rad), endY - L * 0.35 * Math.sin(rad)];
  const f = (p) => p.map((n) => n.toFixed(1)).join(',');
  const sheet = `M20,${ey} L${ex},${ey} C${f(c1)} ${f(c2)} ${f([endX, endY])}`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <linearGradient id="block" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8d4cd"/><stop offset="1" stop-color="#bdb7ad"/></linearGradient>
    <filter id="s"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <rect width="200" height="200" fill="#f1efeb"/>
  <ellipse cx="120" cy="186" rx="70" ry="6" fill="#000" opacity="0.12" filter="url(#s)"/>
  <rect x="10" y="${ey + t / 2}" width="${ex - 10}" height="${180 - ey}" rx="3" fill="url(#block)"/>
  <rect x="10" y="${ey + t / 2}" width="${ex - 10}" height="3" fill="#fff" opacity="0.5"/>
  <path d="${sheet}" fill="none" stroke="#8d877e" stroke-width="${(t + 1.6).toFixed(2)}" stroke-linecap="butt"/>
  <path d="${sheet}" fill="none" stroke="#ffffff" stroke-width="${t.toFixed(2)}" stroke-linecap="butt"/>
</svg>`;
}
for (const g of GSMS) write(`thickness-${g}.svg`, thicknessSvg(g));

/* ---------------- Printing sides ---------------- */

function sheetDesign(x, y, w, h, label, printed) {
  if (!printed) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#d6d3d1"/>
      <text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#a8a29e">blank</text>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#d6d3d1"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h * 0.38}" fill="#16130f"/>
    <rect x="${x}" y="${y + h * 0.38}" width="${w}" height="4" fill="#c8a45d"/>
    <text x="${x + 8}" y="${y + 24}" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#fff">${label}</text>
    ${[0.52, 0.62, 0.72, 0.82].map((f, i) => `<line x1="${x + 8}" y1="${y + h * f}" x2="${x + w - (i % 2 ? 22 : 10)}" y2="${y + h * f}" stroke="#a8a29e" stroke-width="3" stroke-linecap="round"/>`).join('')}`;
}
function sidesSvg(double) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs><filter id="s"><feGaussianBlur stdDeviation="4"/></filter></defs>
  <rect width="200" height="200" fill="#f1efeb"/>
  <g transform="rotate(8 130 100)">
    <rect x="92" y="34" width="78" height="112" transform="translate(4 6)" fill="#000" opacity="0.2" filter="url(#s)"/>
    ${sheetDesign(92, 34, 78, 112, '2', double)}
  </g>
  <g transform="rotate(-6 70 100)">
    <rect x="30" y="46" width="78" height="112" transform="translate(4 6)" fill="#000" opacity="0.25" filter="url(#s)"/>
    ${sheetDesign(30, 46, 78, 112, '1', true)}
  </g>
  <text x="68" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#57534e">Front</text>
  <text x="140" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="11" fill="#57534e">Back</text>
</svg>`;
}
write('sides-single.svg', sidesSvg(false));
write('sides-double.svg', sidesSvg(true));

/* ---------------- Bundling ---------------- */

// An isometric stack of flyers, optionally with a paper band around it.
function stack(cx, baseY, w, d, h, band) {
  const top = (y) => `${cx},${y} ${cx + w},${y + w / 2} ${cx + w - d},${y + w / 2 + d / 2} ${cx - d},${y + d / 2}`;
  const yTop = baseY - h;
  const left = `${cx - d},${yTop + d / 2} ${cx + w - d},${yTop + w / 2 + d / 2} ${cx + w - d},${baseY + w / 2 + d / 2} ${cx - d},${baseY + d / 2}`;
  const right = `${cx + w - d},${yTop + w / 2 + d / 2} ${cx + w},${yTop + w / 2} ${cx + w},${baseY + w / 2} ${cx + w - d},${baseY + w / 2 + d / 2}`;
  const lines = Array.from({ length: Math.max(2, Math.floor(h / 3)) }, (_, i) => {
    const y = yTop + 3 + i * 3;
    return `<polyline points="${cx - d},${y + d / 2} ${cx + w - d},${y + w / 2 + d / 2} ${cx + w},${y + w / 2}" fill="none" stroke="#e7e5e4" stroke-width="0.8"/>`;
  }).join('');
  const bw = w * 0.22, bx = cx + w * 0.4;
  const bandSvg = band
    ? `<polygon points="${bx - d},${yTop + (bx - cx) / 2 + d / 2} ${bx},${yTop + (bx - cx) / 2} ${bx + bw},${yTop + (bx - cx + bw) / 2} ${bx + bw - d},${yTop + (bx - cx + bw) / 2 + d / 2}" fill="#c8a45d"/>
       <polygon points="${bx - d},${yTop + (bx - cx) / 2 + d / 2} ${bx + bw - d},${yTop + (bx - cx + bw) / 2 + d / 2} ${bx + bw - d},${baseY + (bx - cx + bw) / 2 + d / 2} ${bx - d},${baseY + (bx - cx) / 2 + d / 2}" fill="#b08d4a"/>`
    : '';
  return `<polygon points="${left}" fill="#f5f5f4" stroke="#d6d3d1" stroke-width="0.6"/>
    <polygon points="${right}" fill="#e7e5e4" stroke="#d6d3d1" stroke-width="0.6"/>
    ${lines}
    <polygon points="${top(yTop)}" fill="#ffffff" stroke="#d6d3d1" stroke-width="0.6"/>
    <polygon points="${cx + 6},${yTop + 6} ${cx + w * 0.55},${yTop + w * 0.275 + 3} ${cx + w * 0.55 - d * 0.35},${yTop + w * 0.275 + 3 + d * 0.175} ${cx + 6 - d * 0.35},${yTop + 6 + d * 0.175}" fill="#16130f"/>
    ${bandSvg}`;
}

function bundleSvg(per) {
  const bg = `<rect width="200" height="200" fill="#f1efeb"/>`;
  if (!per) {
    // Loose, fanned-out flyers.
    const sheets = [-18, -6, 6, 18].map((a, i) => `
      <g transform="rotate(${a} 100 110)">
        <rect x="62" y="${52 + i * 2}" width="76" height="104" fill="#fff" stroke="#d6d3d1"/>
        <rect x="62" y="${52 + i * 2}" width="76" height="38" fill="#16130f"/>
        <rect x="62" y="${90 + i * 2}" width="76" height="3" fill="#c8a45d"/>
      </g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}${sheets}</svg>`;
  }
  const layouts = {
    250: [[58, 150, 84, 40, 56]],
    100: [[22, 140, 70, 34, 34], [108, 150, 70, 34, 34]],
    50: [[14, 128, 56, 28, 22], [74, 150, 56, 28, 22], [134, 128, 56, 28, 22]],
    25: [[10, 116, 46, 22, 12], [60, 136, 46, 22, 12], [110, 116, 46, 22, 12], [60, 172, 46, 22, 12]],
  };
  const stacks = layouts[per].map(([cx, by, w, d, h]) => stack(cx, by - w / 2, w, d, h, true)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${bg}${stacks}</svg>`;
}
write('bundle-none.svg', bundleSvg(0));
for (const p of [250, 100, 50, 25]) write(`bundle-${p}.svg`, bundleSvg(p));

import { writeMoreOptions } from './images/options.mjs';
writeMoreOptions(write);
console.log(`wrote ${fs.readdirSync(out).length} option images to ${out}`);
