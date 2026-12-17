import sharp from "sharp";
import { stat } from "node:fs/promises";
import path from "node:path";

const names = [
  "agencia-machado.png",
  "brio-food.png",
  "caminho-soberano.png",
  "caminho-soberano-workshop-pne.png",
  "catarina-residuos.png",
  "congresso-sofba.png",
  "fabio-etica.png",
  "limpsete-mockup.png",
  "max-frame.png",
  "nubes-smart.png",
];

const originals = path.resolve("site/portfolio-originals");
const publicImages = path.resolve("public/portfolio/sites");

for (const name of names) {
  const input = path.join(originals, name);
  const output = path.join(publicImages, name.replace(/\.png$/i, ".webp"));
  const started = Date.now();
  const info = await sharp(input, { limitInputPixels: false })
    .resize({ width: 1280, height: 14000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 72, effort: 4 })
    .toFile(output);
  const src = await stat(input);
  console.log(
    `${name} ${Math.round(src.size / 1024)}kb -> ${Math.round(info.size / 1024)}kb ${info.width}x${info.height} ${Date.now() - started}ms`
  );

}
