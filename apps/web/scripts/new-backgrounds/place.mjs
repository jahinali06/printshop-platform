// Puts each cut-out flyer on a soft studio backdrop with a contact shadow.
// The cut-out mask is cleaned: only big connected shapes (the flyers) are kept, gaps inside them are filled.
import sharp from 'sharp';
import fs from 'node:fs';
const [cut, out, spec] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(spec, 'utf8'));
fs.mkdirSync(out, { recursive: true });

async function cleanMask(a, w, h, minShare, hull) {
  const n = w * h, on = new Uint8Array(n);
  for (let i = 0; i < n; i++) on[i] = a[i] > 60 ? 1 : 0;
  const lab = new Int32Array(n), stack = new Int32Array(n), shapes = [];
  let id = 0;
  for (let s0 = 0; s0 < n; s0++) {
    if (!on[s0] || lab[s0]) continue;
    id++; let sp = 0; stack[sp++] = s0; lab[s0] = id; const members = [];
    while (sp) { const p = stack[--sp]; members.push(p); const x = p % w, y = (p / w) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1])
        if (q >= 0 && on[q] && !lab[q]) { lab[q] = id; stack[sp++] = q; } }
    if (members.length > minShare * n) shapes.push(members);
  }
  // each flyer is drawn as its outline (convex hull), which fills any parts the tool missed
  const polys = shapes.map((members) => {
    const pts = [];
    const rows = new Map();
    for (const p of members) { const x = p % w, y = (p / w) | 0; const r = rows.get(y); if (!r) rows.set(y, [x, x]); else { if (x < r[0]) r[0] = x; if (x > r[1]) r[1] = x; } }
    for (const [y, [x0, x1]] of rows) { pts.push([x0, y], [x1, y]); }
    if (!hull) return pts;
    pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cross = (o, a2, b) => (a2[0] - o[0]) * (b[1] - o[1]) - (a2[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  });
  if (!hull) { const m = Buffer.alloc(n); for (const members of shapes) for (const p of members) m[p] = 255; return m; }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><rect width="100%" height="100%"/>' +
    polys.map((pl) => '<polygon fill="#fff" points="' + pl.map((p) => p.join(',')).join(' ') + '"/>').join('') + '</svg>';
  return sharp(Buffer.from(svg)).extractChannel(0).raw().toBuffer();
}

for (const { name, top, bottom, dark, minShare = 0.045, hull = true, marble: dropMarble = true, poly, clipX = 0, fill = 0.8 } of jobs) {
  const { data, info } = await sharp(`${cut}/${name}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const a = Buffer.alloc(w * h); for (let i = 0; i < w * h; i++) a[i] = i % w < clipX ? 0 : data[i * 4 + 3];
  // a hand-drawn outline (poly) overrides the tool for photos where the leaflets touch other graphics
  const hull0 = poly
    ? await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><rect width="100%" height="100%"/><polygon fill="#fff" points="' + poly.map((p) => p.join(',')).join(' ') + '"/></svg>')).extractChannel(0).raw().toBuffer()
    : await cleanMask(a, w, h, minShare, hull);
  // inside the outline, drop pixels the tool called background that look like marble (light, grey)
  const px = await sharp(`${cut}/${name}.src.png`).removeAlpha().raw().toBuffer();
  const keep = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) {
    if (!hull0[i]) continue;
    const r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const marble = !poly && dropMarble && mn > 150 && (mx - mn) / mx < 0.14;
    keep[i] = a[i] > 60 || !marble ? 255 : 0;
  }
  // smooth away specks and pin-holes
  const sm = await sharp(keep, { raw: { width: w, height: h, channels: 1 } }).blur(3).extractChannel(0).raw().toBuffer();
  const hard = Buffer.alloc(w * h); for (let i = 0; i < w * h; i++) hard[i] = sm[i] > 128 ? 255 : 0;
  const soft = await sharp(hard, { raw: { width: w, height: h, channels: 1 } }).blur(1.1).extractChannel(0).raw().toBuffer();
  // original photo pixels (not the tool's recoloured ones) under the cleaned mask
  const srcName = fs.existsSync(`${cut}/${name}.src.png`) ? `${cut}/${name}.src.png` : null;
  const orig = await sharp(srcName ?? `${cut}/${name}.png`).removeAlpha().raw().toBuffer();
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) { rgba[i * 4] = orig[i * 3]; rgba[i * 4 + 1] = orig[i * 3 + 1]; rgba[i * 4 + 2] = orig[i * 3 + 2]; rgba[i * 4 + 3] = soft[i]; }
  // crop to the flyers, then scale them to fit the square with an even margin so nothing touches the edge
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (soft[y * w + x] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
  const SIZE = 1200, FIT = SIZE * fill;
  const k = Math.min(FIT / box.width, FIT / box.height);
  const nw = Math.round(box.width * k), nh = Math.round(box.height * k);
  const left = Math.round((SIZE - nw) / 2), topPx = Math.round((SIZE - nh) / 2 - SIZE * 0.015);
  const fg = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).extract(box).resize(nw, nh).png().toBuffer();
  const fa = await sharp(fg).extractChannel(3).raw().toBuffer();
  const op = dark ? 0.6 : 0.3;
  const shadow = async (blur, dx, dy, o) => {
    const sh = Buffer.alloc(SIZE * SIZE * 4);
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) sh[((y + topPx) * SIZE + x + left) * 4 + 3] = Math.round(fa[y * nw + x] * o);
    return { input: await sharp(sh, { raw: { width: SIZE, height: SIZE, channels: 4 } }).blur(blur).png().toBuffer(), left: dx, top: dy };
  };
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><defs>
    <radialGradient id="g" cx="45%" cy="38%" r="85%"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const comp = await sharp(bg).composite([await shadow(30, 16, 24, op), await shadow(6, 3, 5, op * 0.9), { input: fg, left, top: topPx }]).png().toBuffer();
  await sharp(comp).webp({ quality: 86 }).toFile(`${out}/${name}.webp`);
  console.log('placed', name);
}
