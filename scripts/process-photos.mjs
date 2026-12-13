// Скачивает демо-фото с Pexels и приводит их к единому светлому «чистому» грейду.
// Реальные фото мастера: положите в photos-src/<key>.jpg и запустите `npm run photos -- --local`.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'public/media';
const SRC = 'photos-src';
const local = process.argv.includes('--local');

/** key → Pexels id (демо-материалы, лицензия Pexels, не работы мастерской) */
const PHOTOS = {
  'spray-bumper': 30250199, 'spray-body': 40649187, livery: 18136808,
  'paint-booth': 17992463, 'paint-gun': 6870314, 'body-bumper': 41358035, 'body-restore': 4489702,
  'crash-bmw': 6442699, 'clean-bmw': 16551632, 'crash-fiesta': 11985980, 'clean-fiesta': 12765619,
  'kit-wing': 9827715, 'kit-wide': 12565882,
};
const WIDTHS = [640, 1280, 2000];

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(SRC, { recursive: true });

for (const [key, id] of Object.entries(PHOTOS)) {
  const src = path.join(SRC, `${key}.jpg`);
  if (!local && !fs.existsSync(src)) {
    const res = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2400`);
    if (!res.ok) { console.error('fail', key, res.status); continue; }
    fs.writeFileSync(src, Buffer.from(await res.arrayBuffer()));
  }
  if (!fs.existsSync(src)) continue;
  const meta = await sharp(src).metadata();
  for (const w of WIDTHS) {
    if (meta.width && w > meta.width && w !== WIDTHS[0]) continue;
    // Единый грейд: чуть холоднее и светлее, мягкий контраст — под светло-голубую палитру
    const base = sharp(src).rotate().resize({ width: w, withoutEnlargement: true })
      .modulate({ saturation: 0.92, brightness: 1.03 })
      .linear(0.97, 6)
      .recomb([[0.98, 0.01, 0.01], [0, 1.0, 0.01], [0.01, 0.02, 1.04]]);
    await base.clone().avif({ quality: 52 }).toFile(path.join(OUT, `${key}-${w}.avif`));
    await base.clone().webp({ quality: 74 }).toFile(path.join(OUT, `${key}-${w}.webp`));
  }
  console.log(key, `${meta.width}x${meta.height}`);
}
