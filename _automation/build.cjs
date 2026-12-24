// Build a static site from repository files and a complete, paginated public
// release snapshot. The app manifest contains only reviewed stories.
// Separate website JSON files provide the complete Markdown archive.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { compose, validate } = require("./compose.cjs");
const { catalog } = require("./catalog.cjs");
const { extractMobileRelease, loadFallbackMobile } = require("./mobile.cjs");
const { renderAll } = require("./render-site.cjs");
const { validGallery, validMobileDownload, validRelease } = require("../assets/release-schema.js");

const root = path.resolve(__dirname, "..");
const paths = [
  ".nojekyll",
  "CNAME",
  "_navbar.md",
  "index.html",
  "robots.txt",
  "sitemap.xml",
  "assets",
  "changelog",
  "compare",
  "use-cases",
  "cn",
  "en",
  "docs",
  "imgs",
  "previews",
];

const demoImages = {
  collection: [
    "assets/library.png",
    "assets/by-file.png",
    "assets/by-folder.png",
    "imgs/v25/resource-detail-hero-cn.png",
  ],
  copy: [],
  marks: ["assets/mark-preview.png", "assets/file-groups.png"],
  devices: [
    "imgs/v24/multi-device-map-cn.jpg",
    "imgs/v24/multi-device-map-en.jpg",
    "imgs/v24/download-center.webp",
    "imgs/v24/resource-folder-naming.png",
  ],
  changelog: ["assets/changelog.png"],
};

function checkImage(name) {
  const file = path.join(root, name);
  const info = fs.lstatSync(file);
  assert(
    info.isFile() && info.size > 0 && info.size <= 4 * 1024 * 1024 && fs.realpathSync(file) === file,
    name,
  );
  const bytes = fs.readFileSync(file);
  const magic = { ".png": "89504e470d0a1a0a", ".jpg": "ffd8ff", ".webp": "52494646" };
  assert(bytes.toString("hex", 0, 8).startsWith(magic[path.extname(name)]), name);
  if (name.endsWith(".webp")) assert.equal(bytes.toString("ascii", 8, 12), "WEBP", name);
}

function checkMedia({ gallery, demo }, files) {
  if (gallery !== undefined) {
    assert(
      validGallery(gallery) && new Set(gallery.map(([name]) => name)).size === gallery.length,
      "Invalid gallery",
    );
    for (const [name] of gallery) files.add("imgs/v25/" + name);
  }
  if (demo !== undefined) {
    assert(Object.hasOwn(demoImages, demo), "Unknown demonstration");
    for (const name of demoImages[demo]) files.add(name);
  }
}

function source(item) {
  if (
    item?.draft !== false ||
    typeof item.tag_name !== "string" ||
    !/^v\d+\.\d+\.\d+(?:-beta(?:\.\d+)?)?$/.test(item.tag_name) ||
    item.prerelease !== item.tag_name.includes("-beta") ||
    typeof item.target_commitish !== "string" ||
    !/^[0-9a-f]{40}$/.test(item.target_commitish) ||
    typeof item.body !== "string" ||
    (item.html_url !== undefined &&
      item.html_url !== "https://github.com/anobaka/Bakabase/releases/tag/" + item.tag_name) ||
    typeof item.published_at !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(item.published_at)
  )
    return null;
  const time = Date.parse(item.published_at);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 19) !== item.published_at.slice(0, 19))
    return null;

  // Bakabase's _release.yml computes previous_tag..release_sha and enriches
  // commits with linked PRs. Its Markdown repeats an issue under each label.
  const issue = /^- \[#([1-9]\d*)\]\(https:\/\/github\.com\/anobaka\/Bakabase\/issues\/\1\)(?=\s|$)/gm;
  const ids = new Set(Array.from(item.body.matchAll(issue), (m) => Number(m[1])));
  return {
    version: item.tag_name.slice(1),
    revision: item.target_commitish,
    channel: item.prerelease ? "beta" : "stable",
    time,
    date: new Date(time + 8 * 3600_000).toISOString().slice(0, 10),
    issues: [...ids].sort((a, b) => a - b),
  };
}

function assemble(base, stories, releases, editions = {}) {
  const result = new Map(base.map((r) => [r.version, r]));
  assert.equal(result.size, base.length, "Duplicate archived version");
  const files = new Set();
  for (const row of base) {
    assert(validRelease(row), "Invalid archived release");
    checkMedia(row, files);
  }
  validate(stories, editions);
  for (const entry of [...Object.values(stories), ...Object.values(editions)]) checkMedia(entry, files);
  for (const file of files) checkImage(file);

  // Recompose every published range independently, including stable rollups
  // and later fixes for an issue previously shipped in a beta.
  const published = new Map();
  for (const item of releases) {
    const range = source(item);
    if (!range) continue;
    const { version, revision } = range;
    if (published.has(version)) {
      assert.deepEqual(range, published.get(version), "Conflicting releases for " + version);
      continue;
    }
    published.set(version, range);
    if (result.has(version))
      assert.equal(result.get(version).revision, revision, "Archived revision changed for " + version);
    const record = compose(range, stories, editions[version]);
    if (record) result.set(version, { ...record, revision });
  }
  const entries = [...result.values()].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (published.get(b.version)?.time ?? 0) - (published.get(a.version)?.time ?? 0),
  );
  assert(Buffer.byteLength(JSON.stringify(entries, null, 2) + "\n") <= 1024 * 1024);
  return entries;
}

function snapshot(releaseFile) {
  const releases = JSON.parse(fs.readFileSync(releaseFile, "utf8")).flat();
  assert(
    releases.some((r) => source(r)?.version === "2.5.0-beta.74"),
    "Incomplete release snapshot",
  );
  return releases;
}

function highlightsFor(releases) {
  return assemble(
    require("../assets/releases.json"),
    require("./stories.json"),
    releases,
    require("./editions.json"),
  );
}

function releaseEntries(releaseFile) {
  return highlightsFor(snapshot(releaseFile));
}

function siteCatalog(releaseFile, options) {
  const releases = snapshot(releaseFile);
  const mobile = extractMobileRelease(releases) || loadFallbackMobile();
  if (mobile) assert(validMobileDownload(mobile), "Invalid mobile download metadata");
  return { ...catalog(releases, highlightsFor(releases), options), mobile };
}

if (require.main === module) {
  const [releaseFile, output] = process.argv.slice(2);
  const { entries, latest, notes, highlights, mobile } = siteCatalog(releaseFile);
  fs.mkdirSync(output);
  for (const item of paths) {
    fs.cpSync(path.join(root, item), path.join(output, item), {
      recursive: true,
      filter(file) {
        assert(!fs.lstatSync(file).isSymbolicLink(), file);
        return !["node_modules", ".DS_Store", ".git", ".gitignore"].includes(path.basename(file));
      },
    });
  }
  const assets = path.join(output, "assets");
  fs.writeFileSync(path.join(assets, "releases.json"), JSON.stringify(highlights, null, 2) + "\n");
  fs.writeFileSync(path.join(assets, "catalog.json"), JSON.stringify(entries) + "\n");
  fs.writeFileSync(path.join(assets, "latest.json"), JSON.stringify(latest) + "\n");
  if (mobile) fs.writeFileSync(path.join(assets, "mobile.json"), JSON.stringify(mobile, null, 2) + "\n");
  fs.mkdirSync(path.join(assets, "notes"));
  for (const [hash, bytes] of notes) {
    fs.writeFileSync(path.join(assets, "notes", hash + ".json"), bytes);
  }
  const lastNote = notes.get(entries[0]?.markdown);
  renderAll(output, entries, lastNote ? JSON.parse(lastNote) : undefined, mobile);
  console.log(
    "Public releases:",
    entries.length,
    "with highlights:",
    highlights.length,
    "mobile:",
    mobile?.version || "none",
  );
}

module.exports = { assemble, paths, releaseEntries, siteCatalog };
