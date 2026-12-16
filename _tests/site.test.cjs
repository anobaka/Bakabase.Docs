const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const records = read("assets/releases.json");
const releases = JSON.parse(records);

function checkFile(name) {
  const file = path.resolve(root, name);
  assert.ok(file.startsWith(root + path.sep), name);
  const stat = fs.statSync(file);
  assert.ok(stat.isFile() && stat.size > 0, name);
}

test("release links are unique and every change has both translations", () => {
  assert.ok(Array.isArray(releases));
  assert.equal(new Set(releases.map((r) => r.version)).size, releases.length);
  assert.ok(releases.some((r) => r.channel === "stable"), "downloads need a stable release");
  for (const [index, r] of releases.entries()) {
    if (index) assert.ok(r.date <= releases[index - 1].date, "put new releases first");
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

test("both entry points load the site script without executable release data", () => {
  for (const file of ["index.html", "changelog/index.html"]) {
    const html = read(file);
    const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
      .map(([, ref]) => path.join(path.dirname(file), ref.split("?")[0]));
    for (const ref of refs) checkFile(ref);
    assert.ok(refs.includes(path.join("assets", "site.css")));
    assert.ok(refs.includes(path.join("assets", "stack.svg")));
    const scripts = refs.filter((ref) => ref.endsWith(".js")).map((ref) => path.basename(ref));
    assert.deepEqual(scripts, ["site.js"]);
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
async function render(page, lang, data = records, hash = "") {
  const base = new URL("https://example.com/project/");
  const location = new URL((page === "home" ? "" : "changelog/") + "?lang=" + lang + hash, base);
  const nodes = new Map();
  const get = (key) => {
    if (!nodes.has(key)) nodes.set(key, { dataset: {} });
    return nodes.get(key);
  };
  const document = {
    querySelector: get, querySelectorAll: () => [], documentElement: {},
    body: { dataset: { page } }, addEventListener() {},
  };
  const requested = [];
  const fetch = async (ref) => {
    requested.push(new URL(ref, location).href);
    return { ok: true, json: async () => JSON.parse(data) };
  };
  const context = vm.createContext({
    document, location, URL, URLSearchParams, AbortSignal, fetch, window: { addEventListener() {}, scrollTo() {} },
  });
  await vm.runInContext(read("assets/site.js"), context);
  assert.deepEqual(requested, [base.href + "assets/releases.json"]);
  return { base, location, context, nodes, get };
}

for (const lang of ["cn", "en"]) {
  test(lang + " home, feature images and release demos resolve within the site", async () => {
    const { base, location, context, nodes, get } = await render("home", lang);
    assert.equal(get(".news").href, "./changelog/" + (lang === "en" ? "?lang=en" : "") + "#" + releases[0].version);
    assert.equal(vm.runInContext("releaseList.length", context), releases.length);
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
  test(lang + " changelog selects deep links from the same JSON", async () => {
    const target = releases.at(-1);
    const { get, context } = await render("changelog", lang, records, "#" + target.version);
    assert.ok(get("article").innerHTML.includes("/tag/v" + target.version));
    assert.ok(context.document.title.startsWith(target.title[lang === "cn" ? 0 : 1]));
  });
}

test("new releases can omit demos and contain literal markup", async () => {
  const title = "<img src=x>";
  const data = JSON.stringify([{ ...releases.find((r) => r.channel === "stable"), demo: undefined,
    title: [title, title], changes: [[42, title, title, title, title]] }]);
  const { get } = await render("changelog", "cn", data);
  assert.doesNotMatch(get("article").innerHTML, /<img/);
  assert.match(get("article").innerHTML, /&lt;img src=x&gt;/);
});

test("missing or invalid release data leaves download links on both pages", async () => {
  for (const broken of ["", "null", "[]", JSON.stringify([{ version: null }])]) {
    const home = await render("home", "cn", broken);
    assert.match(home.get("main").innerHTML, /class="hero"/);
    assert.match(home.get("#recent").innerHTML, /github.com\/anobaka\/Bakabase\/releases/);
    const log = await render("changelog", "en", broken);
    assert.match(log.get("main").innerHTML, /github.com\/anobaka\/Bakabase\/releases/);
  }
});
