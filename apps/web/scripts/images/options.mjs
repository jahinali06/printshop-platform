// Option tile illustrations (200 x 200) for finishes, folds, banners, signs, flags, stickers and clothing.

const ONYX = '#16130f';
const GOLD = '#c8a45d';
const IVORY = '#f7f3ec';
const LINE = '#a8a29e';

const DEFS = `<defs>
  <filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.12 0"/></filter>
  <filter id="cloth"><feTurbulence type="fractalNoise" baseFrequency="0.6 1.2" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.1 0"/></filter>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ecd296"/><stop offset="0.45" stop-color="#c8a45d"/><stop offset="1" stop-color="#8e6c2c"/></linearGradient>
  <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fafafa"/><stop offset="0.45" stop-color="#bdbdbd"/><stop offset="1" stop-color="#777"/></linearGradient>
  <linearGradient id="rose" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d6c8"/><stop offset="0.5" stop-color="#cf9580"/><stop offset="1" stop-color="#8e5a4c"/></linearGradient>
  <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1f0"/><stop offset="0.3" stop-color="#c6f1ff"/><stop offset="0.6" stop-color="#fff5bd"/><stop offset="1" stop-color="#d3c2ff"/></linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d8d8d"/><stop offset="0.35" stop-color="#ededed"/><stop offset="0.6" stop-color="#a5a5a5"/><stop offset="1" stop-color="#6f6f6f"/></linearGradient>
  <linearGradient id="reflect" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.2"/></linearGradient>
  <pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#000" opacity="0.45"/></pattern>
  <pattern id="flutes" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="1" height="10" fill="#000" opacity="0.08"/></pattern>
</defs>`;

const tile = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${DEFS}<rect width="200" height="200" fill="#f1efeb"/>${body}</svg>`;
const shadow = (shape, dx = 4, dy = 6, op = 0.22) => shape.replace('FILL', `fill="#000" opacity="${op}" filter="url(#s)" transform="translate(${dx} ${dy})"`);
const bars = (x, y, w, n, gap, color = LINE, h = 3) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${w * (i % 2 ? 0.75 : 1)}" height="${h}" rx="${h / 2}" fill="${color}"/>`).join('');
const logo = (cx, cy, r, color = GOLD, fg = IVORY) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${r * 0.14}"/><text x="${cx}" y="${cy + r * 0.38}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="${r * 1.1}" fill="${fg}">B</text>`;

/* A business card seen at an angle, used for finishes. */
function finishCard(o = {}) {
  const card = `<rect x="34" y="52" width="132" height="90" rx="${o.round ?? 3}" FILL/>`;
  return tile(`<g transform="rotate(-8 100 100)">
    ${shadow(card)}
    ${card.replace('FILL', `fill="${o.bg ?? ONYX}"`)}
    ${o.texture ? `<rect x="34" y="52" width="132" height="90" rx="3" filter="url(#${o.texture})"/>` : ''}
    ${logo(100, 88, 20, o.foil ? `url(#${o.foil})` : GOLD, o.foil ? `url(#${o.foil})` : o.fg ?? IVORY)}
    <text x="100" y="128" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="${o.foil ? `url(#${o.foil})` : o.fg ?? IVORY}">Studio Bloom</text>
    ${o.spot ? `<g>${logo(100, 88, 20, '#2a2622', '#2a2622')}</g><path d="M80,70 Q100,60 120,72" stroke="#fff" stroke-width="3" opacity="0.7" fill="none"/><circle cx="100" cy="88" r="20" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="2"/>` : ''}
    ${o.gloss ? `<polygon points="40,142 100,52 128,52 68,142" fill="url(#reflect)" opacity="${o.gloss}"/>` : ''}
    ${o.matte ? `<rect x="34" y="52" width="132" height="90" rx="3" fill="#fff" opacity="0.06"/>` : ''}
  </g>`);
}

/* Folded leaflets, drawn as zig-zag panels in perspective. */
function foldTile(kind) {
  const panel = (x, y, w, h, skew, dark) => `<g transform="translate(${x} ${y}) skewY(${skew})"><rect width="${w}" height="${h}" fill="#fff" stroke="#d6d3d1" stroke-width="0.8"/><rect width="${w}" height="${h * 0.3}" fill="${ONYX}" opacity="${dark ? 1 : 0}"/>${bars(6, h * 0.42, w - 12, 4, 10)}<rect width="${w}" height="${h}" fill="#000" opacity="${dark ? 0.05 : 0.12}"/></g>`;
  const s = (pts) => `<polygon points="${pts}" fill="#000" opacity="0.18" filter="url(#s)"/>`;
  if (kind === 'half') return tile(`${s('44,64 156,64 160,166 40,166')}${panel(40, 50, 60, 104, 10, true)}${panel(100, 60, 60, 104, -10, false)}`);
  if (kind === 'tri') return tile(`${s('30,68 170,68 172,164 28,164')}${panel(26, 58, 50, 96, 12, false)}${panel(76, 68, 50, 96, -2, true)}${panel(126, 66, 48, 96, -14, false)}`);
  if (kind === 'z') return tile(`${s('30,68 170,68 172,164 28,164')}${panel(26, 58, 50, 96, 14, false)}${panel(76, 70, 50, 96, -14, true)}${panel(126, 58, 50, 96, 14, false)}`);
  return tile(`${s('22,68 178,68 180,164 20,164')}${panel(18, 56, 40, 96, 12, false)}${panel(58, 64, 40, 96, 4, false)}${panel(98, 68, 40, 96, -4, true)}${panel(138, 64, 40, 96, -12, false)}`);
}

/* A banner rectangle on a plain wall, with a detail of its material or finish. */
function bannerTile(o = {}) {
  const b = `<rect x="22" y="56" width="156" height="88" FILL/>`;
  const eyelets = o.eyelets ? [[30, 64], [100, 64], [170, 64], [30, 136], [100, 136], [170, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#metal)"/><circle cx="${x}" cy="${y}" r="2.4" fill="#5c5650"/>`).join('') : '';
  return tile(`${shadow(b)}${b.replace('FILL', `fill="${o.bg ?? ONYX}"`)}
    <text x="100" y="${o.light ? 112 : 108}" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="${o.fg ?? IVORY}">Studio Bloom</text>
    <rect x="70" y="118" width="60" height="3" fill="${o.accent ?? GOLD}"/>
    ${o.mesh ? '<rect x="22" y="56" width="156" height="88" fill="url(#mesh)"/>' : ''}
    ${o.texture ? `<rect x="22" y="56" width="156" height="88" filter="url(#${o.texture})"/>` : ''}
    ${o.gloss ? '<polygon points="30,144 90,56 110,56 50,144" fill="url(#reflect)" opacity="0.5"/>' : ''}
    ${o.hem ? '<rect x="22" y="56" width="156" height="88" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="4 3" transform="translate(0 0)"/><rect x="26" y="60" width="148" height="80" fill="none" stroke="#000" stroke-opacity="0.3" stroke-width="1"/>' : ''}
    ${o.pockets ? '<rect x="22" y="48" width="156" height="12" rx="6" fill="#26231f"/><rect x="22" y="140" width="156" height="12" rx="6" fill="#26231f"/><rect x="14" y="51" width="172" height="6" rx="3" fill="url(#metal)"/><rect x="14" y="143" width="172" height="6" rx="3" fill="url(#metal)"/>' : ''}
    ${eyelets}${o.extra ?? ''}`);
}

/* Sign board edge-on, showing the board's thickness and surface. */
function boardTile(o) {
  const t = o.t ?? 6;
  return tile(`<g transform="translate(40 40)">
    ${shadow('<rect width="120" height="120" FILL/>', 8, 10, 0.25)}
    <polygon points="120,0 ${120 + t},${t} ${120 + t},${120 + t} 120,120" fill="${o.edge}"/>
    <polygon points="0,120 120,120 ${120 + t},${120 + t} ${t},${120 + t}" fill="${o.edge}" opacity="0.85"/>
    ${o.flutesEdge ? Array.from({ length: 24 }, (_, i) => `<circle cx="${i * 5 + 4}" cy="${120 + t / 2}" r="${t / 3}" fill="#00000020"/>`).join('') : ''}
    <rect width="120" height="120" fill="${o.face}"/>
    ${o.surface ?? ''}
    ${o.flutes ? '<rect width="120" height="120" fill="url(#flutes)"/>' : ''}
    ${o.grain ? '<rect width="120" height="120" filter="url(#grain)"/>' : ''}
    ${o.gloss ? '<polygon points="0,90 70,0 96,0 26,120 0,120" fill="url(#reflect)" opacity="0.7"/>' : ''}
    ${o.logo !== false ? logo(60, 54, 22, GOLD, o.fg ?? ONYX) : ''}
    ${o.extra ?? ''}</g>`);
}

/* A small sign showing the mounting method. */
function mountTile(kind) {
  const holes = kind === 'holes' ? [[16, 16], [134, 16], [16, 94], [134, 94]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d9d4cb"/><circle cx="${x}" cy="${y}" r="2.5" fill="url(#metal)"/>`).join('') : '';
  const stand = kind === 'standoffs' ? [[16, 16], [134, 16], [16, 94], [134, 94]].map(([x, y]) => `<circle cx="${x + 3}" cy="${y + 4}" r="9" fill="#000" opacity="0.25" filter="url(#s)"/><circle cx="${x}" cy="${y}" r="8" fill="url(#metal)"/><circle cx="${x - 2}" cy="${y - 2}" r="3" fill="#fff" opacity="0.7"/>`).join('') : '';
  const tape = kind === 'tape' ? `<g transform="translate(150 70) rotate(18)"><rect x="-40" y="-36" width="74" height="96" fill="#000" opacity="0.15" filter="url(#s)"/><rect x="-40" y="-36" width="74" height="96" fill="#fff" stroke="#d6d3d1"/>${[0, 1, 2, 3].map((i) => `<rect x="-32" y="${-28 + i * 22}" width="58" height="14" rx="2" fill="#e8e0cf" stroke="#cfc2a4"/>`).join('')}</g>` : '';
  return tile(`<g transform="translate(${kind === 'tape' ? 14 : 25} 45)">
    ${shadow('<rect width="150" height="110" FILL/>', kind === 'standoffs' ? 10 : 4, kind === 'standoffs' ? 12 : 6, 0.25)}
    <rect width="150" height="110" fill="${ONYX}"/>${logo(75, 48, 20)}<text x="75" y="92" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="${IVORY}">Studio Bloom</text>
    ${holes}${stand}</g>${tape}`);
}

/* A flag fabric close-up or edge finish. */
function flagTile(o = {}) {
  const d = 'M30,50 C70,38 120,66 170,50 L170,150 C120,166 70,138 30,150 Z';
  return tile(`<rect x="22" y="34" width="8" height="150" fill="url(#metal)"/>
    ${shadow(`<path d="${d}" FILL/>`, 6, 8, 0.18)}
    <path d="${d}" fill="${ONYX}"/>
    ${o.double ? '' : ''}
    <g clip-path="url(#fc)"><clipPath id="fc"><path d="${d}"/></clipPath>
      <rect x="30" y="40" width="40" height="120" fill="${GOLD}" opacity="${o.seeThrough ? 0.55 : 1}"/>
      <text x="${o.mirrored ? 120 : 110}" y="108" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="${IVORY}" opacity="${o.seeThrough ? 0.55 : 1}" ${o.mirrored ? 'transform="scale(-1 1) translate(-230 0)"' : ''}>Bloom</text>
      ${o.texture ? `<rect width="200" height="200" filter="url(#${o.texture})"/>` : ''}
      ${o.mesh ? '<rect width="200" height="200" fill="url(#mesh)"/>' : ''}
      <rect x="30" y="40" width="140" height="120" fill="url(#shade)"/>
    </g>
    ${o.extra ?? ''}`);
}

function baseTile(kind) {
  const pole = '<rect x="96" y="24" width="8" height="130" fill="url(#metal)"/>';
  const floor = '<ellipse cx="100" cy="170" rx="80" ry="10" fill="#000" opacity="0.15" filter="url(#s)"/>';
  const bases = {
    none: `${pole}<rect x="94" y="150" width="12" height="20" fill="url(#metal)"/>${floor}`,
    cross: `${floor}<rect x="30" y="156" width="140" height="8" rx="3" fill="url(#metal)" transform="rotate(10 100 160)"/><rect x="30" y="156" width="140" height="8" rx="3" fill="url(#metal)" transform="rotate(-10 100 160)"/>${pole}`,
    water: `${floor}<path d="M40,160 Q40,134 100,134 Q160,134 160,160 Q160,174 100,174 Q40,174 40,160 Z" fill="#26231f"/><ellipse cx="100" cy="146" rx="22" ry="6" fill="#3a3632"/>${pole.replace('130', '116')}`,
    spike: `<rect y="150" width="200" height="50" fill="#8fa66d"/>${pole}<polygon points="94,150 106,150 100,184" fill="url(#metal)"/>`,
  };
  return tile(bases[kind]);
}

/* Sticker shapes and materials. */
function shapePath(kind) {
  switch (kind) {
    case 'round': return '<circle cx="100" cy="100" r="62" FILL/>';
    case 'square': return '<rect x="40" y="40" width="120" height="120" rx="10" FILL/>';
    case 'rectangle': return '<rect x="24" y="58" width="152" height="84" rx="8" FILL/>';
    case 'oval': return '<ellipse cx="100" cy="100" rx="74" ry="50" FILL/>';
    default: return '<path d="M100,36 C140,36 168,58 160,92 C176,126 150,166 108,160 C70,170 30,150 40,112 C26,76 56,36 100,36 Z" FILL/>';
  }
}

function stickerTile(shape, mat = 'white') {
  const p = shapePath(shape);
  const bg = { white: IVORY, paper: '#faf6ee', kraft: '#c79f6f', silver: 'url(#silver)', holo: 'url(#holo)', neon: '#d9f75b', clear: 'none' }[mat];
  const fg = mat === 'kraft' ? '#3b2a1a' : ONYX;
  const peel = mat === 'clear' ? '' : p.replace('FILL', 'fill="#fff"').replace(/(<\w+ )/, '$1transform="translate(100 100) scale(1.08) translate(-100 -100)" ');
  return tile(`${mat === 'clear' ? '<rect x="40" y="70" width="120" height="60" fill="' + GOLD + '" opacity="0.5"/>' : ''}
    ${shadow(p, 3, 5, mat === 'clear' ? 0.08 : 0.2)}${peel}
    <clipPath id="sc">${p.replace('FILL', '')}</clipPath>
    <g clip-path="url(#sc)">
      <rect width="200" height="200" fill="${bg === 'none' ? '#fff' : bg}" opacity="${mat === 'clear' ? 0.18 : 1}"/>
      ${logo(100, 92, 24, mat === 'kraft' ? '#3b2a1a' : GOLD, fg)}
      <text x="100" y="138" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="${fg}">Bloom</text>
      ${['paper', 'kraft'].includes(mat) ? '<rect width="200" height="200" filter="url(#grain)"/>' : ''}
      ${mat === 'paper' || mat === 'kraft' ? '' : '<polygon points="30,170 110,20 140,20 60,170" fill="url(#reflect)" opacity="0.6"/>'}
    </g>
    ${mat === 'clear' ? p.replace('FILL', 'fill="none" stroke="#9aa3a8" stroke-width="1.5" stroke-dasharray="3 3"') : ''}`);
}

/* T-shirt with the print position highlighted. */
function positionTile(pos) {
  const tee = 'M70,40 Q85,50 100,50 Q115,50 130,40 L170,60 L158,92 L142,84 L142,172 H58 V84 L42,92 L30,60 Z';
  const front = (x) => `<g transform="translate(${x} 0) scale(0.5) translate(0 20)">${shadow(`<path d="${tee}" FILL/>`)}<path d="${tee}" fill="${IVORY}" stroke="#d6d3d1"/><path d="${tee}" filter="url(#cloth)"/><path d="M84,46 Q100,64 116,46" fill="none" stroke="#d6d3d1" stroke-width="2"/>`;
  const print = (x, y, s) => `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="3" fill="${GOLD}" opacity="0.25" stroke="${GOLD}" stroke-dasharray="4 3"/>${logo(x, y - s * 0.05, s * 0.3, ONYX, ONYX)}`;
  const big = (label, body) => `<g transform="translate(0 6)">${shadow(`<path d="${tee}" FILL/>`)}<path d="${tee}" fill="${IVORY}" stroke="#d6d3d1"/><path d="${tee}" filter="url(#cloth)"/>${label === 'front' || label === 'chest' ? '<path d="M84,46 Q100,64 116,46" fill="none" stroke="#d6d3d1" stroke-width="2"/>' : '<path d="M84,44 Q100,50 116,44" fill="none" stroke="#d6d3d1" stroke-width="2"/>'}${body}</g>`;
  if (pos === 'front') return tile(big('front', print(100, 108, 52)));
  if (pos === 'back') return tile(big('back', print(100, 104, 60)));
  if (pos === 'chest') return tile(big('chest', print(122, 80, 24)));
  return tile(`${front(-2)}${print(100, 108, 52)}</g>${front(98)}${print(100, 104, 60)}</g>
    <text x="50" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#57534e">Front</text>
    <text x="150" y="186" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#57534e">Back</text>`);
}

export function writeMoreOptions(write) {
  const all = {
    // finishes
    'finish-none': finishCard({ bg: '#fbfaf7', fg: ONYX, texture: 'grain' }),
    'finish-matte-lam': finishCard({ matte: true }),
    'finish-gloss-lam': finishCard({ gloss: 0.9 }),
    'finish-velvet': finishCard({ bg: '#2a2725', texture: 'cloth' }),
    'finish-spot-uv': finishCard({ spot: true }),
    'finish-foil-gold': finishCard({ foil: 'gold' }),
    'finish-foil-silver': finishCard({ foil: 'silver' }),
    'finish-foil-rose': finishCard({ foil: 'rose' }),
    // folds, corners, orientation
    'fold-half': foldTile('half'),
    'fold-tri': foldTile('tri'),
    'fold-z': foldTile('z'),
    'fold-roll': foldTile('roll'),
    'corners-straight': finishCard({ round: 0 }),
    'corners-rounded': finishCard({ round: 14 }),
    'orientation-portrait': tile(`${shadow('<rect x="62" y="34" width="76" height="132" FILL/>')}<rect x="62" y="34" width="76" height="132" fill="#fff"/><rect x="62" y="34" width="76" height="56" fill="${ONYX}"/>${logo(100, 62, 14)}${bars(72, 102, 56, 5, 11)}`),
    'orientation-landscape': tile(`${shadow('<rect x="34" y="62" width="132" height="76" FILL/>')}<rect x="34" y="62" width="132" height="76" fill="#fff"/><rect x="34" y="62" width="56" height="76" fill="${ONYX}"/>${logo(62, 100, 14)}${bars(100, 76, 56, 5, 11)}`),
    // banners
    'banner-pvc': bannerTile({ gloss: true, eyelets: true }),
    'banner-blockout': bannerTile({ eyelets: true, extra: '<rect x="22" y="138" width="156" height="6" fill="#fff" opacity="0.6"/>' }),
    'banner-mesh': bannerTile({ mesh: true, eyelets: true }),
    'banner-fabric': bannerTile({ texture: 'cloth', pockets: true }),
    'banner-eco': bannerTile({ bg: '#ece7dc', fg: '#3f3b34', accent: '#7f9a62', texture: 'grain', light: true, eyelets: true }),
    'banner-eyelets': bannerTile({ eyelets: true }),
    'banner-hem': bannerTile({ hem: true }),
    'banner-pockets': bannerTile({ pockets: true }),
    'banner-cut': bannerTile({ extra: '<path d="M14,50 L30,50 M22,42 L22,58" stroke="#57534e" stroke-width="1.5"/><path d="M170,150 L186,150 M178,142 L178,158" stroke="#57534e" stroke-width="1.5"/>' }),
    'ties-none': bannerTile({ eyelets: true }),
    'ties-included': bannerTile({ eyelets: true, extra: [30, 100, 170].map((x) => `<path d="M${x},64 L${x},30" stroke="#16130f" stroke-width="3"/><path d="M${x - 4},30 L${x + 4},30" stroke="#16130f" stroke-width="3"/>`).join('') }),
    'ties-bungee': bannerTile({ eyelets: true, extra: [30, 100, 170].map((x) => `<path d="M${x},64 C${x - 10},50 ${x + 10},42 ${x},28" stroke="#c7413a" stroke-width="3" fill="none"/><circle cx="${x}" cy="26" r="5" fill="#26231f"/>`).join('') }),
    // boards
    'board-foamex': boardTile({ face: '#ffffff', edge: '#f4f4f2', t: 7, grain: true }),
    'board-aluminium': boardTile({ face: '#fafafa', edge: '#a9a9a9', t: 3, gloss: true }),
    'board-correx': boardTile({ face: '#ffffff', edge: '#e9e9e9', t: 6, flutes: true, flutesEdge: true }),
    'board-acrylic': boardTile({ face: ONYX, edge: '#cfe9ef', t: 9, gloss: true, fg: IVORY }),
    'board-hpl': boardTile({ face: '#2a2725', edge: '#1a1816', t: 7, fg: IVORY }),
    'board-card': boardTile({ face: '#fbfaf7', edge: '#c8a77a', t: 9, grain: true }),
    'board-magnetic': boardTile({ face: '#fbfaf7', edge: '#2b2b2b', t: 3, extra: '<path d="M138,40 a14,14 0 1 1 0,28" fill="none" stroke="#c7413a" stroke-width="7"/><path d="M138,40 h-4 M138,68 h-4" stroke="url(#metal)" stroke-width="7"/>' }),
    'board-pvc-free': boardTile({ face: '#f4f1ea', edge: '#e2dccd', t: 7, grain: true, extra: '<path d="M100,96 q12,-20 4,-36 q-18,8 -16,28 z" fill="#7f9a62"/>' }),
    'mount-none': mountTile('none'),
    'mount-holes': mountTile('holes'),
    'mount-tape': mountTile('tape'),
    'mount-standoffs': mountTile('standoffs'),
    // flags
    'flag-knitted': flagTile({ texture: 'cloth' }),
    'flag-spun': flagTile({ texture: 'grain' }),
    'flag-mesh': flagTile({ mesh: true }),
    'flag-single': flagTile({ seeThrough: true }),
    'flag-double': flagTile({}),
    'flag-sleeve': flagTile({ extra: '<rect x="26" y="44" width="14" height="112" rx="4" fill="#26231f"/><rect x="26" y="44" width="14" height="112" rx="4" fill="url(#shade)"/>' }),
    'flag-rope': flagTile({ extra: '<rect x="26" y="44" width="10" height="112" fill="#f4f1ec"/><path d="M31,30 V170" stroke="#c8b393" stroke-width="3"/><circle cx="31" cy="46" r="4" fill="url(#metal)"/><circle cx="31" cy="154" r="4" fill="url(#metal)"/>' }),
    'flag-eyelets': flagTile({ extra: [[38, 56], [38, 144]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="url(#metal)"/><circle cx="${x}" cy="${y}" r="2.2" fill="#555"/>`).join('') }),
    'base-none': baseTile('none'),
    'base-cross': baseTile('cross'),
    'base-water': baseTile('water'),
    'base-spike': baseTile('spike'),
    // stickers
    'shape-round': stickerTile('round'),
    'shape-square': stickerTile('square'),
    'shape-rectangle': stickerTile('rectangle'),
    'shape-oval': stickerTile('oval'),
    'shape-custom': stickerTile('custom'),
    'sticker-white': stickerTile('round', 'white'),
    'sticker-clear': stickerTile('round', 'clear'),
    'sticker-paper': stickerTile('round', 'paper'),
    'sticker-kraft': stickerTile('round', 'kraft'),
    'sticker-silver': stickerTile('round', 'silver'),
    'sticker-holo': stickerTile('round', 'holo'),
    'sticker-neon': stickerTile('round', 'neon'),
    // clothing
    'position-front': positionTile('front'),
    'position-back': positionTile('back'),
    'position-chest': positionTile('chest'),
    'position-both': positionTile('both'),
  };
  for (const [name, svg] of Object.entries(all)) write(`${name}.svg`, svg);
}
