import { removeBackground } from '@imgly/background-removal-node';
import sharp from 'sharp';
import fs from 'node:fs';
const [src, out, ...names] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
for (const n of names) {
  const png = await sharp(`${src}/${n}.webp`).png().toBuffer();
  const blob = await removeBackground(new Blob([png], { type: 'image/png' }), { model: 'medium', output: { format: 'image/png' } });
  fs.writeFileSync(`${out}/${n}.png`, Buffer.from(await blob.arrayBuffer()));
  console.log('cut', n);
}
