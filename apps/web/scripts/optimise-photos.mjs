// Shrinks product photos in public/images/photos to web-sized WebP files.
// Each .png/.jpg/.jpeg is resized to at most 1600 px wide, saved as .webp next to it,
// and the original is deleted (keep your own copy elsewhere). Then run sync-photos.
// Usage: node scripts/optimise-photos.mjs && node scripts/sync-photos.mjs
import { readdirSync, statSync, unlinkSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import sharp from 'sharp';

const dir = 'public/images/photos';
for (const file of readdirSync(dir)) {
  if (!/\.(png|jpe?g)$/i.test(file)) continue;
  const src = join(dir, file);
  const out = join(dir, `${basename(file, extname(file))}.webp`);
  await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  const before = statSync(src).size;
  const after = statSync(out).size;
  unlinkSync(src);
  console.log(`${file}: ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`);
}
