import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

await mkdir('public/images', { recursive: true });

// Crop the calligraphic mark from the "coming soon" artwork and key out the dark wine background.
const crop = { left: 151, top: 92, width: 145, height: 164 };
const { data, info } = await sharp('public/images/coming-soon.png')
  .extract(crop)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const rgba = Buffer.alloc((data.length / 3) * 4);
for (let p = 0, i = 0; p < data.length; p += 3, i += 4) {
  const r = data[p];
  const g = data[p + 1];
  const b = data[p + 2];
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const alpha = Math.max(0, Math.min(1, (luminance - 42) / 138));
  const lift = alpha * 0.45;
  rgba[i] = Math.min(255, r + (245 - r) * lift);
  rgba[i + 1] = Math.min(255, g + (232 - g) * lift);
  rgba[i + 2] = Math.min(255, b + (214 - b) * lift);
  rgba[i + 3] = Math.round(alpha * 255);
}

const logo = await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } })
  .trim({ threshold: 8 })
  .png()
  .toFile('public/images/athar-mark.png');

console.log(`athar-mark.png ${logo.width}x${logo.height}`);

// Tab icon: the mark on a deep oxblood tile.
const iconSize = 128;
const mark = await sharp('public/images/athar-mark.png')
  .resize({ width: 86, height: 86, fit: 'inside' })
  .toBuffer();
await sharp({
  create: { width: iconSize, height: iconSize, channels: 4, background: '#21070a' },
})
  .composite([{ input: mark, gravity: 'centre' }])
  .png()
  .toFile('public/images/favicon.png');

console.log('favicon.png 128x128');
