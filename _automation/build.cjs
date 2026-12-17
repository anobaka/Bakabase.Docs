// Build a static site from repository files and a complete, paginated public
// release snapshot. No unreviewed release text or URL enters the site.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { validRelease } = require("../assets/release-schema.js");
const { renderAll } = require("./render-site.cjs");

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

function checkImage([name]) {
  const file = path.join(root, "imgs/v25", name);
  const info = fs.lstatSync(file);
  assert(info.isFile() && info.size > 0 && info.size <= 4 * 1024 * 1024, name);
  const bytes = fs.readFileSync(file);
  const magic = { ".png": "89504e470d0a1a0a", ".jpg": "ffd8ff", ".webp": "52494646" };
  assert(bytes.toString("hex", 0, 8).startsWith(magic[path.extname(name)]), name);
  if (name.endsWith(".webp")) assert.equal(bytes.toString("ascii", 8, 12), "WEBP", name);
}

function validate(record) {
  assert(validRelease(record), "Invalid release " + record.version);
  record.gallery?.forEach(checkImage);
}

function assemble(base, stories, releases) {
  const result = [...base];
  const pinned = new Set(base.map((r) => r.version));
  assert.equal(base.length, pinned.size, "Duplicate pinned version");
  base.forEach(validate);
  for (const [key, entry] of Object.entries(stories)) {
    assert(/^[1-9]\d*$/.test(key) && entry.changes.some(([id]) => String(id) === key), key);
    assert(
      Object.keys(entry).every((k) =>
        ["short", "title", "intro", "announcement", "changes", "gallery", "demo"].includes(k),
      ),
    );
    validate({ ...entry, version: "1.0.0", channel: "stable", date: "2000-01-01" });
  }

  // Assign each issue to its first release per channel. A later release that
  // repeats an issue (including a manual override) cannot claim it again.
  const seen = new Set();
  const published = releases
    .filter(
      (item) =>
        item?.draft === false &&
        /^v\d+\.\d+\.\d+(?:-beta(?:\.\d+)?)?$/.test(item.tag_name) &&
        item.prerelease === item.tag_name.includes("-beta") &&
        /^[0-9a-f]{40}$/.test(item.target_commitish) &&
        typeof item.body === "string" &&
        typeof item.published_at === "string" &&
        Number.isFinite(Date.parse(item.published_at)),
    )
    .sort((a, b) => Date.parse(a.published_at) - Date.parse(b.published_at));

  for (const item of published) {
    const version = item.tag_name.slice(1);
    const channel = item.prerelease ? "beta" : "stable";
    const issues = new Set(
      Array.from(
        item.body.matchAll(/^- \[#([1-9]\d*)\]\(https:\/\/github\.com\/anobaka\/Bakabase\/issues\/\1\)/gm),
        (m) => m[1],
      ),
    );
    const matches = [];
    for (const key of issues) {
      const id = channel + "/" + key;
      if (!Object.hasOwn(stories, key) || seen.has(id)) continue;
      const entry = stories[key];
      // Multi-issue copy must not advertise a feature published separately.
      if (!entry.changes.every(([n]) => issues.has(String(n)))) continue;
      seen.add(id);
      matches.push(entry);
    }
    if (!matches.length || pinned.has(version)) continue;
    pinned.add(version);
    const gallery = matches.flatMap((s) => s.gallery ?? []).slice(0, 8);
    const record = {
      version,
      channel,
      revision: item.target_commitish,
      date: new Date(Date.parse(item.published_at) + 8 * 3600_000).toISOString().slice(0, 10),
      ...matches[0],
      changes: matches.flatMap((s) => s.changes),
      ...(gallery.length ? { gallery } : {}),
    };
    validate(record);
    result.unshift(record);
  }
  result.sort((a, b) => b.date.localeCompare(a.date));
  assert(Buffer.byteLength(JSON.stringify(result, null, 2) + "\n") <= 1024 * 1024);
  return result;
}

if (require.main === module) {
  const [releaseFile, output] = process.argv.slice(2);
  const base = require("../assets/releases.json");
  const releases = JSON.parse(fs.readFileSync(releaseFile, "utf8")).flat();
  assert(
    releases.some((r) => r.tag_name === "v2.5.0-beta.74" && !r.draft),
    "Incomplete release snapshot",
  );
  const entries = assemble(base, require("./stories.json"), releases);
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
  fs.writeFileSync(path.join(output, "assets/releases.json"), JSON.stringify(entries, null, 2) + "\n");
  renderAll(output, entries);
  console.log("Published versions with highlights:", entries.map((e) => e.version).join(", "));
}

module.exports = { assemble };
