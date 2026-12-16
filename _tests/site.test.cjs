const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const records = read("assets/releases.js");
const releases = vm.runInNewContext(records + "\nreleases");

function checkFile(name) {
  const file = path.resolve(root, name);
  assert.ok(file.startsWith(root + path.sep), name);
  const stat = fs.statSync(file);
  assert.ok(stat.isFile() && stat.size > 0, name);
}

test("release links are unique and every change has both translations", () => {
  assert.equal(new Set(releases.map((r) => r.version)).size, releases.length);
  assert.ok(releases.some((r) => r.channel === "stable"), "downloads need a stable release");
  for (const r of releases) {
    assert.match(r.version, /^\d+\.\d+\.\d+(?:-beta(?:\.\d+)?)?$/);
    assert.equal(r.channel, r.version.includes("-beta") ? "beta" : "stable");
    assert.equal(new Date(r.date).toISOString().slice(0, 10), r.date);
    assert.ok(r.changes.length);
    const pairs = [r.title, r.short, r.intro];
    if (r.announcement !== undefined) pairs.push(r.announcement);
    for (const [issue, ...copy] of r.changes) {
      assert.ok(Number.isInteger(issue) && issue > 0);
      pairs.push(copy.slice(0, 2), copy.slice(2));
    }
    for (const pair of pairs) {
      assert.ok(Array.isArray(pair) && pair.length === 2, r.version);
      assert.ok(pair.every((s) => typeof s === "string" && s.trim()), r.version);
    }
  }
});

test("entry points load their styles, icons, data and scripts in order", () => {
  for (const file of ["index.html", "changelog/index.html"]) {
    const html = read(file);
    const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
      .map(([, ref]) => path.join(path.dirname(file), ref));
    for (const ref of refs) checkFile(ref);
    assert.ok(refs.includes(path.join("assets", "site.css")));
    assert.ok(refs.includes(path.join("assets", "stack.svg")));
    const scripts = refs.filter((ref) => ref.endsWith(".js")).map((ref) => path.basename(ref));
    assert.ok(scripts.includes("releases.js") && scripts.indexOf("site.js") > scripts.indexOf("releases.js"));
  }
  for (const [, ref] of read("assets/site.css").matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    checkFile(path.join("assets", ref));
  }
  assert.match(read("docs/index.html"), /docsify/i);
  for (const lang of ["cn", "en"]) {
    checkFile(lang + "/README.md");
    checkFile(lang + "/_sidebar.md");
  }
});

// Capture rendered markup without a browser. Use a subpath to catch broken project Pages URLs.
for (const lang of ["cn", "en"]) {
  test(lang + " home, feature images and release demos resolve within the site", () => {
    const base = new URL("https://example.com/project/");
    const location = new URL("?lang=" + lang, base);
    const nodes = new Map();
    const get = (key) => {
      if (!nodes.has(key)) nodes.set(key, { dataset: {} });
      return nodes.get(key);
    };
    const document = {
      querySelector: get, querySelectorAll: () => [], documentElement: {},
      body: { dataset: { page: "home" } }, addEventListener() {},
    };
    const context = vm.createContext({ document, location, URL, URLSearchParams, window: { addEventListener() {} } });
    vm.runInContext(records + "\n" + read("assets/site.js"), context);
    const { features, demos } = vm.runInContext("({ features, demos })", context);
    const checkURL = (ref) => {
      const url = new URL(ref, location);
      assert.ok(url.href.startsWith(base.href), ref);
      checkFile(url.pathname.slice(base.pathname.length) + (url.pathname.endsWith("/") ? "index.html" : ""));
    };
    const markup = [...nodes.values()].map((node) => node.innerHTML);
    features.forEach((_, index) => {
      context.showFeature(index);
      markup.push(get("#feature-view").innerHTML);
    });
    for (const r of releases) {
      if (r.demo) markup.push(demos[r.demo]());
    }
    for (const [, ref] of markup.join("\n").matchAll(/(?:src|data-zoom|href)="([^"]+)"/g)) {
      if (new URL(ref, location).origin === base.origin) checkURL(ref);
    }
    if (!releases.some((r) => r.demo === "collection")) return;
    for (const group of [false, true]) {
      context.collectionResult(group);
      checkURL(get(".demo [data-zoom]").dataset.zoom);
    }
  });
}
