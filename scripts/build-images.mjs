#!/usr/bin/env node
// Generates responsive AVIF and WebP derivatives for the restaurant photos.
// Never upscales: every candidate width is <= the source image width.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = path.join(root, "site/assets/images");
const contentDir = path.join(root, "content");
const outDir = path.join(imagesDir, "responsive");

const candidates = [320, 500, 640, 1000];

function imageSize(file) {
  const out = execFileSync("identify", ["-format", "%w %h", file], { encoding: "utf8" }).trim();
  const [w, h] = out.split(/\s+/).map(Number);
  return { w, h };
}

mkdirSync(outDir, { recursive: true });
const data = JSON.parse(readFileSync(path.join(contentDir, "restaurants.json"), "utf8"));
let generated = 0;

for (const restaurant of data.restaurants) {
  if (!restaurant.image?.src) continue;
  const source = path.join(root, "site/assets", restaurant.image.src);
  if (!existsSync(source)) {
    console.warn(`skip missing source: ${source}`);
    continue;
  }
  const { w, h } = imageSize(source);
  const widths = [...new Set([...candidates.filter((c) => c < w), w])].sort((a, b) => a - b);
  for (const width of widths) {
    const height = Math.round((h * width) / w);
    const avif = path.join(outDir, `${restaurant.id}-${width}.avif`);
    const webp = path.join(outDir, `${restaurant.id}-${width}.webp`);
    execFileSync("convert", [
      source,
      "-resize", `${width}x${height}`,
      "-strip",
      "-quality", "60",
      avif,
    ]);
    execFileSync("cwebp", [
      "-quiet",
      "-q", "82",
      "-metadata", "none",
      "-resize", String(width), String(height),
      source,
      "-o", webp,
    ]);
    generated += 2;
  }
  console.log(`${restaurant.id}: ${widths.join(", ")} (source ${w}x${h})`);
}

console.log(`generated ${generated} files in ${path.relative(root, outDir)}`);
console.log(`files: ${readdirSync(outDir).length}`);
