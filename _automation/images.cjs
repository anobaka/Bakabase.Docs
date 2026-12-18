"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const maxIllustration = 4 * 1024 * 1024;

// Prepare a new gallery image before committing. Never replace the source or
// re-encode a previously published illustration in place.
async function screenshot(source, stem) {
  assert(source && stem, "Usage: npm run screenshot -- input.png imgs/v25/my-shot-1234-cn");
  const target = path.resolve(stem);
  assert(
    /^[a-z0-9][a-z0-9_-]{0,95}$/.test(path.basename(target)),
    "Use a short lowercase filename without a suffix",
  );
  const image = sharp(source);
  const info = await image.metadata();
  assert(
    ["png", "jpeg", "webp"].includes(info.format) && (info.pages ?? 1) === 1,
    "Expected a still screenshot",
  );
  // Decoding strips EXIF and other metadata. Compare two lossless encodings of
  // the same pixels so that text and UI colors survive at full resolution.
  const pixels = image.autoOrient();
  const webp = await pixels.clone().webp({ lossless: true, effort: 5 }).toBuffer();
  const png = await pixels.clone().png({ compressionLevel: 9 }).toBuffer();
  const [suffix, data] = webp.length <= png.length ? [".webp", webp] : [".png", png];
  assert(data.length <= maxIllustration, "Over 4 MiB. Crop or retake the screenshot before publishing.");
  for (const ext of [".png", ".jpg", ".webp"]) assert(!fs.existsSync(target + ext), "Name already used");
  fs.writeFileSync(target + suffix, data, { flag: "wx" });
  return { file: target + suffix, bytes: data.length };
}

async function renditions(dir, name, widths, quality) {
  assert(/^(assets|imgs)\/[a-z0-9_/-]+\.(png|jpg|webp)$/i.test(name));
  const source = path.join(dir, name);
  const image = sharp(source);
  const { width } = await image.metadata();
  const original = fs.statSync(source).size;
  const list = [];
  for (const size of new Set(widths.map((n) => Math.min(n, width)))) {
    const bytes = await image
      .clone()
      .resize({ width: size })
      .webp({ quality, smartSubsample: true })
      .toBuffer();
    // Keep a PNG when even a downscaled variant would cost more.
    if (bytes.length >= original) continue;
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
    const src = "assets/optimized/" + hash + ".webp";
    fs.writeFileSync(path.join(dir, src), bytes);
    list.push({ src, width: size });
  }
  return list;
}

async function artwork(dir) {
  const css = [];
  for (const mode of ["day", "night"]) {
    const file = mode + ".png";
    const versions = await renditions(dir, "assets/" + file, [320, 960, 1440, 2048], 88);
    const url = (size) => {
      const match = versions.find((v) => v.width >= size) ?? versions.at(-1);
      if (!match) return `url("${file}")`;
      return `image-set(url("${match.src.slice(7)}") type("image/webp"), url("${file}") type("image/png"))`;
    };
    css.push(
      `:root { --scene-${mode}: ${url(1920)}; --tile-${mode}: ${url(320)}; }`,
      `@media (max-width: 1280px) and (max-resolution: 1.2dppx) { :root { --scene-${mode}: ${url(1440)}; } }`,
      `@media (max-width: 540px) and (max-resolution: 1.2dppx) { :root { --scene-${mode}: ${url(960)}; } }`,
    );
  }
  // Browsers without typed image-set keep the authored PNG fallbacks.
  fs.appendFileSync(
    path.join(dir, "assets/site.css"),
    '\n@supports (background-image: image-set(url("test.webp") type("image/webp"))) {\n' +
      css.join("\n") +
      "\n}\n",
  );
}

function sourceSet(versions, prefix) {
  return versions.map(({ src, width }) => prefix + src + " " + width + "w").join(", ");
}

async function guide(dir, lang) {
  const base = path.join(dir, lang === "en" ? "en/guide" : "guide");
  const landing = path.join(base, "index.html");
  const walkthrough = path.join(base, "walkthrough/index.html");
  const steps = fs.readFileSync(walkthrough, "utf8");
  const paths = [...steps.matchAll(/data-src="(?:\.\.\/)+(imgs\/[^"]+)"/g)].map((m) => m[1]);
  const variants = {};
  for (const src of new Set(paths)) {
    const versions = await renditions(dir, src, [480, 840, 1440], 90);
    if (versions.length) variants[src] = versions;
  }
  const map =
    '<script type="application/json" id="bb-image-variants">' + JSON.stringify(variants) + "</script>";
  const withSets = steps.replace(
    /<script defer src="((?:\.\.\/)+)assets\/walkthrough\.js/,
    (_, prefix) => map + '\n    <script defer src="' + prefix + 'assets/variants.js"></script>\n    ' + _,
  );
  assert(withSets !== steps && paths.length, "Missing walkthrough entry points");
  fs.writeFileSync(walkthrough, withSets);
  const cards = fs.readFileSync(landing, "utf8");
  const thumbs = cards.replace(/<img src="((?:\.\.\/)+)(imgs\/guide\/[^"]+)"[^>]*>/g, (img, prefix, name) => {
    const sizes = "(max-width: 580px) 30vw, (max-width: 820px) 34vw, 380px";
    if (!variants[name]) return img;
    return `<picture><source media="screen" type="image/webp" srcset="${sourceSet(variants[name], prefix)}" sizes="${sizes}">${img}</picture>`;
  });
  fs.writeFileSync(landing, thumbs);
}

async function build(output) {
  assert(output, "Provide the static output directory");
  const dir = fs.realpathSync(output);
  assert(dir !== root && !fs.existsSync(path.join(dir, ".git")), "Optimize only an isolated build");
  assert(fs.existsSync(path.join(dir, "assets/releases.json")), "Run build.cjs first");
  const optimized = path.join(dir, "assets/optimized");
  fs.mkdirSync(optimized);
  await artwork(dir);
  for (const lang of ["cn", "en"]) await guide(dir, lang);
  const files = fs.readdirSync(optimized);
  return {
    count: files.length,
    bytes: files.reduce((sum, f) => sum + fs.statSync(path.join(optimized, f)).size, 0),
  };
}

if (require.main === module) {
  const [command, ...args] = process.argv.slice(2);
  assert(["build", "screenshot"].includes(command), "Expected build or screenshot");
  (command === "build" ? build(...args) : screenshot(...args)).then(
    (result) => console.log(result),
    (error) => {
      console.error(error.message);
      process.exitCode = 1;
    },
  );
}
module.exports = { screenshot, build };
