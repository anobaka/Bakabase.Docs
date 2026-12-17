const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const { validRelease, validGallery } = require("../assets/release-schema.js");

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

function checkPhoto(ref) {
  checkFile(ref);
  const bytes = fs.readFileSync(path.join(root, ref));
  assert.ok(bytes.length <= 4 * 1024 * 1024, ref);
  const expected = { ".png": "89504e470d0a1a0a", ".jpg": "ffd8ff", ".webp": "52494646" }[path.extname(ref)];
  assert.ok(expected && bytes.subarray(0, 8).toString("hex").startsWith(expected), ref);
  if (ref.endsWith(".webp")) assert.equal(bytes.toString("ascii", 8, 12), "WEBP", ref);
}

test("release links are unique and every change has both translations", () => {
  assert.ok(Array.isArray(releases));
  assert.ok(Buffer.byteLength(records) <= 1024 * 1024);
  assert.equal(new Set(releases.map((r) => r.version)).size, releases.length);
  assert.ok(
    releases.some((r) => r.channel === "stable"),
    "downloads need a stable release",
  );
  for (const [index, r] of releases.entries()) {
    if (index) assert.ok(r.date <= releases[index - 1].date, "put new releases first");
    assert.ok(validRelease(r), r.version);
    for (const [name] of r.gallery ?? []) checkPhoto("imgs/v25/" + name);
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
      assert.ok(
        pair.every((s) => typeof s === "string" && s.trim()),
        r.version,
      );
    }
  }
});

test("both entry points load the site script without executable release data", () => {
  for (const file of ["index.html", "changelog/index.html"]) {
    const html = read(file);
    const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map(([, ref]) =>
      path.join(path.dirname(file), ref.split("?")[0]),
    );
    for (const ref of refs) checkFile(ref);
    assert.ok(refs.includes(path.join("assets", "site.css")));
    assert.ok(refs.includes(path.join("assets", "stack.svg")));
    const scripts = refs.filter((ref) => ref.endsWith(".js")).map((ref) => path.basename(ref));
    assert.deepEqual(scripts, ["release-schema.js", "analytics.js", "site.js"]);
  }
  for (const [, ref] of read("assets/site.css").matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    checkFile(path.join("assets", ref));
  }
  assert.match(read("docs/index.html"), /docsify/i);
  assert.match(read("docs/index.html"), /assets\/analytics\.js/);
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
    querySelector: get,
    querySelectorAll: () => [],
    documentElement: {},
    body: { dataset: { page } },
    addEventListener() {},
  };
  const requested = [];
  const fetch = async (ref) => {
    requested.push(new URL(ref, location).href);
    return { ok: true, json: async () => JSON.parse(data) };
  };
  const context = vm.createContext({
    document,
    location,
    URL,
    URLSearchParams,
    AbortSignal,
    fetch,
    window: { addEventListener() {}, scrollTo() {} },
  });
  vm.runInContext(read("assets/release-schema.js"), context);
  await vm.runInContext(read("assets/site.js"), context);
  assert.deepEqual(requested, [base.href + "assets/releases.json"]);
  return { base, location, context, nodes, get };
}

for (const lang of ["cn", "en"]) {
  test(lang + " home, feature images and release demos resolve within the site", async () => {
    const { base, location, context, nodes, get } = await render("home", lang);
    assert.equal(
      get(".news").href,
      "./changelog/" + (lang === "en" ? "?lang=en" : "") + "#" + releases[0].version,
    );
    assert.equal(vm.runInContext("releaseList.length", context), releases.length);
    const { features, demos, stories } = vm.runInContext("({ features, demos,stories })", context);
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
    stories.forEach(({ gallery }, i) => {
      gallery.forEach(([name]) => checkPhoto("imgs/v24/" + name));
      context.showStory(i);
      markup.push(get("#case-study").innerHTML, get(".gallery-stage").innerHTML);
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
  const data = JSON.stringify([
    {
      ...releases.find((r) => r.channel === "stable"),
      demo: undefined,
      title: [title, title],
      changes: [[42, title, title, title, title]],
    },
  ]);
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

test("gallery file names and public revisions cannot supply URLs, paths or executable markup", () => {
  const valid = ["release-photo_1.png", "简图", "Image"];
  const example = { ...releases[0], gallery: [valid] };
  assert.ok(validGallery(example.gallery));
  assert.ok(validRelease(example));
  for (const name of [
    "../test.png",
    "a/b.png",
    "https://example.com/a.png",
    "1.png?query",
    "%2f.png",
    "a.svg",
    'a.png"',
    "_x.png",
    "a".repeat(97) + ".png",
    "pic.jpg\n",
  ]) {
    assert.equal(validRelease({ ...example, gallery: [[name, "图", "Image"]] }), false, name);
  }
  for (const rows of [
    null,
    "x",
    [],
    [null],
    [["test.png", "图", ""]],
    [valid.slice(0, 2)],
    Array(9).fill(valid),
  ]) {
    assert.equal(validGallery(rows), false);
  }
  for (const revision of [null, 1, "head", "g".repeat(40), "a".repeat(41)]) {
    assert.equal(validRelease({ ...example, revision }), false);
  }
});

test("historical screenshots have bilingual labels and a project-relative zoom target", async () => {
  const release = releases.find((r) => r.version === "2.5.0-beta.36");
  assert.equal(release.gallery.length, 4);
  const first = [...release.gallery[0]];
  first[2] = '<svg onload="bad()">';
  const data = JSON.stringify([
    { ...release, gallery: [first] },
    releases.find((r) => r.channel === "stable"),
  ]);
  const { get } = await render("changelog", "en", data, "#" + release.version);
  assert.match(get("article").innerHTML, /class="gallery"/);
  assert.doesNotMatch(get(".gallery").innerHTML, /<svg onload/);
  assert.match(get(".gallery-stage").innerHTML, /&lt;svg onload=&quot;bad\(\)&quot;&gt;/);
  assert.equal(get(".gallery .see").dataset.zoom, "../imgs/v25/" + first[0]);
});
