import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
const school = JSON.parse(readFileSync('src/data/school.json', 'utf8'));
const inventory = JSON.parse(readFileSync('docs/asset-inventory.json', 'utf8'));
mkdirSync('public/images/hero', { recursive: true });
for (const source of school.hero) {
  const stem = source
    .split('/')
    .at(-1)
    .replace(/\.[^.]+$/, '');
  const variants = [];
  for (const width of [750, 1600])
    for (const format of ['avif', 'webp']) {
      const local = '/images/hero/' + stem + '-' + width + '.' + format;
      const input = sharp('public' + source)
        .rotate()
        .resize({ width, withoutEnlargement: true });
      await (
        format === 'avif' ? input.avif({ quality: 48, effort: 5 }) : input.webp({ quality: 77 })
      ).toFile('public' + local);
      variants.push({ local, width, format });
    }
  const original = inventory.find((a) => a.local === source);
  if (original) original.optimizedVariants = variants;
}
writeFileSync('docs/asset-inventory.json', JSON.stringify(inventory, null, 2) + '\n');
console.log('Prepared responsive AVIF/WebP variants for all seven original hero photographs.');
