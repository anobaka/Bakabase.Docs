"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { setTimeout: sleep } = require("node:timers/promises");

const origin = "https://bakabase-mirror.pages.dev";
const attempts = 6;

// Read the expected bytes from the deployment itself. The main site's DNS,
// caches and availability should not affect the backup's verification.
function samples(dir) {
  assert(dir, "Usage: node _automation/verify-pages.cjs <comparison-directory>");
  const read = (name) => fs.readFileSync(path.join(dir, name));
  const catalog = read("assets/catalog.json");
  const latest = read("assets/latest.json");
  const rows = JSON.parse(catalog);
  assert(rows.length && rows[0].version === JSON.parse(latest)[0].version, "Catalog and downloads disagree");
  const hash = rows.find((r) => r.markdown)?.markdown;
  if (hash) assert(/^[0-9a-f]{64}$/.test(hash), "Invalid Markdown reference");
  const manifest = read("assets/releases.json");
  const releases = JSON.parse(manifest);
  const shot = releases.find((r) => r.gallery?.length)?.gallery[0][0];
  if (shot !== undefined) {
    assert(
      typeof shot === "string" && /^[a-z0-9][a-z0-9_-]{0,95}\.(png|jpg|webp)$/.test(shot),
      "Invalid screenshot filename",
    );
  }
  const preview = fs.readdirSync(path.join(dir, "assets/optimized")).find((f) => /^[a-f0-9]+\.webp$/.test(f));
  assert(preview, "No optimized WebP preview in the Pages artifact");
  const image = shot ? "imgs/v25/" + shot : "assets/library.png";
  return [
    ...["/", "/en/", "/guide/", "/en/guide/", "/changelog/", "/en/changelog/"].map((route) => ({
      route,
      bytes: read(route.slice(1) + "index.html"),
    })),
    { route: "/assets/site-build.json", bytes: read("assets/site-build.json") },
    { route: "/assets/releases.json", bytes: manifest },
    { route: "/assets/catalog.json", bytes: catalog },
    { route: "/assets/latest.json", bytes: latest },
    ...(hash
      ? [{ route: "/assets/notes/" + hash + ".json", bytes: read("assets/notes/" + hash + ".json") }]
      : []),
    { route: "/" + image, bytes: read(image) },
    { route: "/assets/optimized/" + preview, bytes: read("assets/optimized/" + preview) },
    { route: "/imgs/missing-image.png", status: 404, bytes: read("404.html") },
  ];
}

async function check({ route, bytes, status = 200 }, request) {
  const response = await request(origin + route, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  const actual = Buffer.from(await response.arrayBuffer());
  assert(response.status === status, `expected HTTP ${status}, got ${response.status}`);
  const robots = response.headers.get("x-robots-tag") ?? "";
  assert(
    robots
      .toLowerCase()
      .split(/[,\s]+/)
      .includes("noindex"),
    "missing X-Robots-Tag noindex",
  );
  const types = {
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
  };
  const type = status === 404 ? "text/html" : (types[path.extname(route)] ?? "text/html");
  assert(
    response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === type,
    `expected ${type}`,
  );
  assert(actual.equals(bytes), "bytes differ from the staged artifact");
}

async function verify(dir, { request = fetch, pause = sleep } = {}) {
  let pending = samples(dir);
  const total = pending.length;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const results = await Promise.allSettled(pending.map((file) => check(file, request)));
    const errors = [];
    pending = pending.filter(({ route }, i) => {
      if (results[i].status === "fulfilled") return false;
      const { reason } = results[i];
      errors.push(`${route} (${reason.cause?.code ?? reason.message})`);
      return true;
    });
    if (!pending.length) return total;
    if (attempt === attempts)
      throw new Error(`Pages verification failed after ${attempts} attempts: ${errors.join(", ")}`);
    await pause(15_000);
  }
}

if (require.main === module) {
  verify(process.argv[2]).then(
    (count) => console.log(`Verified ${count} responses on ${origin}`),
    (error) => {
      console.error(error.message);
      process.exitCode = 1;
    },
  );
}
module.exports = { verify };
