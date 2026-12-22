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

const staticPages = [
  "index.html",
  "en/index.html",
  "changelog/index.html",
  "en/changelog/index.html",
  "use-cases/acg/index.html",
  "en/use-cases/acg/index.html",
  "use-cases/creator-assets/index.html",
  "en/use-cases/creator-assets/index.html",
  "use-cases/fan-archive/index.html",
  "en/use-cases/fan-archive/index.html",
  "compare/jellyfin-emby/index.html",
  "en/compare/jellyfin-emby/index.html",
  "compare/eagle-billfish/index.html",
  "en/compare/eagle-billfish/index.html",
];

test("all static entry points load site assets cleanly with valid canonicals and JSON-LD", () => {
  for (const file of staticPages) {
    const html = read(file);
    const localRefs = [...html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g)]
      .map(([, ref]) => ref)
      .filter((ref) => !/^https?:\/\//.test(ref))
      .map((ref) => path.join(path.dirname(file), ref.split("?")[0]));
    for (const ref of localRefs) checkFile(ref);
    assert.ok(localRefs.includes(path.join("assets", "site.css")), file);
    assert.ok(localRefs.includes(path.join("assets", "stack.svg")), file);
    const scripts = localRefs.filter((ref) => ref.endsWith(".js")).map((ref) => path.basename(ref));
    assert.deepEqual(scripts, ["release-schema.js", "analytics.js", "site.js"], file);

    // Pre-rendered SEO/GEO essentials
    const mainMatch = html.match(/<main>([\s\S]*?)<\/main>/);
    assert.ok(mainMatch && mainMatch[1].trim().length > 200, "non-empty main: " + file);
    assert.match(mainMatch[1], /<h1[\s>]/, "h1 present: " + file);
    assert.match(html, /<link rel="canonical" href="https:\/\/www\.bakabase\.com\/[^"]*" \/>/, file);
    assert.match(
      html,
      /<link rel="alternate" hreflang="zh-CN" href="https:\/\/www\.bakabase\.com\/[^"]*" \/>/,
      file,
    );
    assert.match(
      html,
      /<link rel="alternate" hreflang="en" href="https:\/\/www\.bakabase\.com\/en\/[^"]*" \/>/,
      file,
    );

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, "JSON-LD present: " + file);
    const ld = JSON.parse(ldMatch[1]);
    assert.equal(ld["@context"], "https://schema.org", file);

    // Check every relative src / data-zoom / href in pre-rendered HTML resolves on disk
    const base = new URL("https://example.com/project/");
    const pageUrl = new URL(file, base);
    for (const [, ref] of html.matchAll(/(?:src|data-zoom|href)="([^"]+)"/g)) {
      if (ref.startsWith("#") || /^https?:\/\//.test(ref)) continue;
      const resolved = new URL(ref, pageUrl);
      assert.ok(resolved.href.startsWith(base.href), file + " -> " + ref);
      const rel = resolved.pathname.slice(base.pathname.length);
      checkFile(rel + (rel === "" || rel.endsWith("/") ? "index.html" : ""));
    }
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

  // robots.txt & sitemap.xml cover every canonical URL
  const robots = read("robots.txt");
  assert.match(robots, /Sitemap: https:\/\/www\.bakabase\.com\/sitemap\.xml/);
  const sitemap = read("sitemap.xml");
  for (const file of staticPages) {
    const loc = "https://www.bakabase.com/" + (file === "index.html" ? "" : file.replace(/index\.html$/, ""));
    assert.ok(sitemap.includes(`<loc>${loc}</loc>`), "missing from sitemap: " + loc);
  }
});

// Capture rendered markup without a browser. Use a subpath to catch broken project Pages URLs.
async function render(page, lang, data = records, hash = "", fallback = false) {
  const base = new URL("https://example.com/project/");
  const location = new URL((page === "home" ? "" : "changelog/") + "?lang=" + lang + hash, base);
  const nodes = new Map();
  const get = (key) => {
    if (!nodes.has(key))
      nodes.set(key, {
        dataset: {},
        blur() {},
        setAttribute(k, v) {
          this[k] = v;
        },
      });
    return nodes.get(key);
  };
  const document = {
    querySelector: get,
    querySelectorAll: () => [],
    documentElement: { dataset: { theme: "dark" } },
    body: { dataset: { page } },
    addEventListener() {},
  };
  const requested = [];
  const fetch = async (ref) => {
    requested.push(new URL(ref, location).href);
    if (fallback && requested.length === 1) return { ok: false, status: 404 };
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
  const expected = [base.href + "assets/" + (page === "changelog" ? "catalog.json" : "latest.json")];
  if (fallback) expected.push(base.href + "assets/releases.json");
  assert.deepEqual(requested, expected);
  return { base, location, context, nodes, get };
}

test("a checkout without generated indexes retains the original release archive", async () => {
  const { get } = await render("changelog", "cn", records, "", true);
  assert.match(get("article").innerHTML, new RegExp(releases[0].version));
});

const plainRelease = {
  version: "2.5.0-beta.112",
  channel: "beta",
  date: "2026-12-18",
  title: ["新版发布", "New release"],
  short: ["发布", "New"],
  intro: ["更新说明", "Release notes"],
  changes: [],
  markdown: null,
};

test("latest news, stable downloads and the beta link follow releases without illustrated stories", async () => {
  const stable = { ...plainRelease, version: "3.0.0", channel: "stable" };
  const data = JSON.stringify([plainRelease, stable, ...releases]);
  for (const lang of ["cn", "en"]) {
    const { context, get } = await render("home", lang, data);
    assert.ok(get(".news").href.endsWith("#" + plainRelease.version));
    assert.ok(get("#recent").innerHTML.includes("#3.0.0"));
    const dialog = get("dialog");
    dialog.showModal = () => {};
    context.downloads();
    assert.ok(dialog.innerHTML.includes("archives/3.0.0/win-x64/Bakabase-3.0.0-win-x64-Setup.exe"));
    assert.ok(dialog.innerHTML.includes("/releases/tag/v" + plainRelease.version));
  }
});

test("a historical prerelease can be selected, found and navigated without a note body", async () => {
  const legacy = { ...plainRelease, version: "1.9.0-beta10" };
  const { context, get } = await render("changelog", "en", JSON.stringify([...releases, legacy]), "#v" + legacy.version);
  assert.ok(get("article").innerHTML.includes("/tag/v" + legacy.version));
  assert.doesNotMatch(get("article").innerHTML, /class="changes"/);
  const search = get(".version-search");
  search.value = "V1.9.0-beta10";
  search.oninput();
  assert.equal(get(".versions").innerHTML.match(/<a href=/g).length, 1);
  search.onkeydown({ key: "Enter" });
  assert.equal(context.location.hash, "#" + legacy.version);
  search.value = "no-match";
  search.oninput();
  assert.match(get(".versions").innerHTML, /No matching version/);
});

test("a complete version match takes precedence over a longer version with the same prefix", async () => {
  const exact = { ...plainRelease, version: "2.5.0-beta.1" };
  const data = JSON.stringify([plainRelease, ...releases, exact]);
  const { context, get } = await render("changelog", "cn", data);
  const search = get(".version-search");
  search.value = exact.version;
  search.oninput();
  search.onkeydown({ key: "Enter", isComposing: true });
  assert.equal(context.location.hash, "");
  search.onkeydown({ key: "Enter" });
  assert.equal(context.location.hash, "#" + exact.version);
});

test("the static changelog includes formatted release notes and safely escaped Markdown source", () => {
  const { renderChangelogPage } = require("../_automation/render-site.cjs");
  const latest = { ...plainRelease, markdown: "b".repeat(64) };
  const note = { html: "<h3>Features</h3>", markdown: "### Features\n</pre><script>malicious()</script>" };
  for (const lang of ["cn", "en"]) {
    const html = renderChangelogPage(lang, [latest, ...releases], note);
    assert.ok(html.includes('data-note="' + latest.markdown + '"'));
    assert.match(html, /<h3>Features<\/h3>/);
    assert.ok(html.includes("&lt;script&gt;malicious()&lt;/script&gt;"));
    assert.doesNotMatch(html, /<script>malicious/);
    assert.ok(html.includes("/releases/tag/v" + latest.version));
  }
});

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

test("homepage JSON-LD includes SoftwareApplication and FAQPage in both languages", () => {
  for (const [file, expectedLang] of [
    ["index.html", "zh-CN"],
    ["en/index.html", "en"],
  ]) {
    const html = read(file);
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const types = ld["@graph"].map((n) => n["@type"]);
    assert.deepEqual(types, ["SoftwareApplication", "FAQPage"], file);
    assert.equal(ld["@graph"][0].inLanguage, expectedLang, file);
    assert.equal(ld["@graph"][0].license, "https://www.gnu.org/licenses/gpl-3.0.html", file);
    assert.ok(ld["@graph"][1].mainEntity.length >= 6, file);
  }
});

test("desktop downloads use the stable version and platform in the CDN archive path", async () => {
  const version = "12.34.56";
  const beta = releases.find((r) => r.channel === "beta");
  const stable = { ...releases.find((r) => r.channel === "stable"), version };
  const data = JSON.stringify([beta, stable, ...releases]);
  const base = `https://cdn-public.anobaka.com/app/bakabase/archives/${version}`;
  for (const lang of ["cn", "en"]) {
    const { context, get } = await render("home", lang, data);
    const dialog = get("dialog");
    dialog.showModal = () => {};
    context.downloads();
    const links = Object.fromEntries(
      Array.from(dialog.innerHTML.matchAll(/data-download-option="([^"]+)" href="([^"]+)"/g), (m) => [m[1], m[2]]),
    );
    assert.equal(links.windows_installer, `${base}/win-x64/Bakabase-${version}-win-x64-Setup.exe`);
    assert.equal(links.windows_portable, `${base}/win-x64/Bakabase-${version}-win-x64-Portable.zip`);
    assert.equal(links.mac_apple, `${base}/osx-arm64/Bakabase-${version}-osx-arm64-Setup.pkg`);
    assert.equal(links.mac_intel, `${base}/osx-x64/Bakabase-${version}-osx-x64-Setup.pkg`);
    assert.equal(links.beta, `https://github.com/anobaka/Bakabase/releases/tag/v${beta.version}`);
  }
});

test("download dialog links locale-appropriate Docker guide and first-library guide", async () => {
  for (const lang of ["cn","en"]) {
    const { context, get } = await render("home", lang);
    const dialog = get("dialog");
    dialog.showModal = () => {};
    context.downloads();
    assert.ok(dialog.innerHTML.includes((lang === "en" ? "/en" : "") + "/guide/docker/"), lang);
    assert.ok(dialog.innerHTML.includes("/best-practices/movies/"), lang);
  }
});

test("rendered public HTML never exposes internal strategy or review terminology", () => {
  const forbidden =
    /第一梯队|第二梯队|Second Tier|Documented Workflow|Configurable Setup|官方示例|官方最佳实践支撑|通用配置场景|产品事实|能力边界|边界说明|is claimed|unverified|不虚构|不贬低|额外承诺/;
  for (const file of staticPages) {
    assert.doesNotMatch(read(file), forbidden, "internal term leaked in " + file);
  }
});

test("all page types include the arcade wordmark, theme control and their own assets", () => {
  for (const file of staticPages) {
    const html = read(file);
    assert.match(html, /data-theme="dark"/);
    assert.match(html, /data-theme-toggle/);
    assert.match(html, /assets\/wordmark-light\.svg/);
    assert.match(html, /assets\/wordmark\.svg/);
    assert.ok(html.includes(file.includes("changelog/") ? "assets/journal.css" : "assets/guide.css"));
    assert.ok(!html.includes("preview-data.js"));
  }
  for (const p of ["assets/night.png", "assets/day.png"]) checkPhoto(p);
  for (const file of ["index.html", "en/index.html"]) {
    const html = read(file);
    assert.match(html, /assets\/night\.png/);
    assert.doesNotMatch(html, /<img[^>]+src="[^"]*\/(day|night)\.png"/);
    const css = read("assets/site.css");
    assert.match(css, /--scene-day: url\("day\.png"\)/);
    assert.match(css, /--scene-night: url\("night\.png"\)/);
    assert.match(css, /\[data-theme="light"\] \.scene\s*\{\s*background-image: var\(--scene-day\)/);
    assert.equal((html.match(/data-tab="/g) || []).length, 4);
    assert.equal((html.match(/data-story="/g) || []).length, 3);
    for (const id of ["features", "stories", "audiences", "how-it-works", "beta", "faq"])
      assert.ok(html.includes('id="' + id + '"'));
  }
  for (const css of ["assets/guide.css", "assets/journal.css"]) {
    for (const [, ref] of read(css).matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      checkFile(path.join("assets", ref));
    }
  }
});

test("theme changes work even when the browser refuses to save settings", async () => {
  const { context, get } = await render("home", "cn");
  const button = get("[data-theme-toggle]");
  assert.equal(context.document.documentElement.dataset.theme, "dark");
  button.onclick();
  assert.equal(context.document.documentElement.dataset.theme, "light");
  assert.match(button.title, /夜晚/);
  button.onclick();
  assert.equal(context.document.documentElement.dataset.theme, "dark");
});

test("Lil’ Baka opens the localized library walkthrough on static and client-rendered home pages", async () => {
  for (const lang of ["cn", "en"]) {
    const en = lang === "en";
    const { base, get } = await render("home", lang);
    const page = new URL(en ? "en/" : "./", base);
    for (const [html, url] of [
      [read(en ? "en/index.html" : "index.html"), page],
      [get("main").innerHTML, base],
    ]) {
      const links = [...html.matchAll(/<a class="lil-baka" href="([^"]+)" aria-label="([^"]+)">\s*<img src="([^"]+)" alt=""/g)];
      assert.equal(links.length, 1);
      const [, link, label, image] = links[0];
      assert.equal(new URL(link, url).href, new URL("guide/walkthrough/#library", page).href);
      assert.match(label, en ? /first folder with Lil’ Baka/ : /小 Baka.*收录/);
      assert.equal(new URL(image, url).href, new URL("assets/pixel/lil-baka.svg", base).href);
    }
    assert.match(read((en ? "en/" : "") + "guide/walkthrough/index.html"), /id="library"/);
  }
});
