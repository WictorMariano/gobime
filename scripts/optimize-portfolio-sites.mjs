import { readdir } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

const SITES_DIR = join(process.cwd(), "public", "portfolio", "sites");
const MAX_WIDTH = 1068;
const WEBP_QUALITY = 82;

const files = await readdir(SITES_DIR);

for (const file of files) {
  if (!/\.png$/i.test(file)) continue;

  const inputPath = join(SITES_DIR, file);
  const webpPath = inputPath.replace(/\.png$/i, ".webp");

  await sharp(inputPath)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY, effort: 4 })
    .toFile(webpPath);

  console.log(`✓ ${file} → ${file.replace(/\.png$/i, ".webp")}`);
}

console.log("Portfolio WebP assets generated.");
