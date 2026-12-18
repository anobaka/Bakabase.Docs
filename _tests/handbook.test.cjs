const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const { routes, searchIndex } = require("../_automation/handbook/index.cjs");
const exercises = require("../_automation/handbook/exercises.cjs");
const root = path.resolve(__dirname, "..");
const file = (name) => fs.readFileSync(path.join(root, name), "utf8");
const base = new URL("https://example.test/project/");

test("guide pages are static, bilingual and included in sitemap and deployment", () => {
  const sitemap = file("sitemap.xml");
  const practices = routes.filter((r) => r.group);
  assert.equal(practices.length, 17);
  assert.equal(new Set(routes.map((r) => r.path)).size, routes.length);
  assert.equal(new Set(practices.map((r) => r.art)).size, practices.length);
  for (const entry of routes) {
    const anchors = [];
    for (const [i, prefix] of ["", "en/"].entries()) {
      const route = prefix + entry.path;
      const html = file(route + "index.html");
      const address = "https://www.bakabase.com/" + route;
      assert.ok(sitemap.includes("<loc>" + address + "</loc>"), route);
      assert.ok(html.includes('rel="canonical" href="' + address + '"'), route);
      assert.ok(html.includes('hreflang="en" href="https://www.bakabase.com/en/' + entry.path + '"'), route);
      assert.ok(html.includes('hreflang="zh-CN" href="https://www.bakabase.com/' + entry.path + '"'), route);
      const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.equal(ld.url, address);
      assert.equal(ld.name, entry.title[i]);
      assert.equal((html.match(/<h1[ >]/g) || []).length, 1, route);
      assert.doesNotMatch(
        html,
        /\{\{(?:lang|root)\}\}|\/Volumes\/(?!Media<)|\/Users\/|fixture\.wav|localhost:|:603[45]\b|\/preview\//,
        route,
      );
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, "duplicate id " + route);
      anchors.push([...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]));
      if (entry.body) {
        assert.match(html, /class="kb-prose"/);
        assert.ok(html.includes(entry.summary[i].split(/[<>&"]/)[0]), route);
      }
      if (entry.group)
        assert.ok(html.includes("imgs/guide/practices/" + entry.art + (i ? ".en" : ".zh") + ".svg"), route);
      const current = new URL(route, base);
      for (const [, ref] of html.matchAll(/\s(?:data-src|data-mobile|src|href)="([^"]+)"/g)) {
        const url = new URL(ref.replaceAll("&amp;", "&"), current);
        if (url.origin !== base.origin) {
          assert.equal(url.protocol, "https:", ref);
          continue;
        }
        assert.ok(url.href.startsWith(base.href), route + " " + ref);
        const target =
          decodeURIComponent(url.pathname.slice(base.pathname.length)) +
          (url.pathname.endsWith("/") ? "index.html" : "");
        assert.ok(fs.statSync(path.join(root, target)).isFile(), route + " → " + ref);
        if (url.hash && !url.hash.startsWith("#/") && target.endsWith(".html")) {
          const hash = decodeURIComponent(url.hash.slice(1));
          assert.ok(file(target).includes('id="' + hash + '"'), route + " → " + ref);
        }
      }
    }
    assert.deepEqual(anchors[0], anchors[1], entry.path);
  }
});

test("local search index and interactive guides point to real localized articles and steps", () => {
  for (const lang of ["cn", "en"]) {
    const data = JSON.parse(file("assets/handbook-index." + lang + ".json"));
    assert.deepEqual(data, searchIndex(lang));
    const prefix = lang === "en" ? "en/" : "";
    const guide = file(prefix + "guide/walkthrough/index.html");
    assert.equal((guide.match(/class="wt-lesson"/g) || []).length, 5);
    assert.equal((guide.match(/class="wt-item"/g) || []).length, 16);
    for (const [route, title, category, summary] of data) {
      assert.ok([route, title, category, summary].every(Boolean), route);
      const [page, hash] = route.split("#");
      const doc = file(prefix + page + "index.html");
      if (hash) assert.ok(doc.includes('id="' + hash + '"'), hash);
      else assert.ok(doc.includes("kb-article"), route);
    }
    assert.equal(data.length, routes.filter((r) => r.body).length + 5);
    assert.equal(new Set(data.map((r) => r[0])).size, data.length);
    for (const [key, sample] of Object.entries(exercises)) {
      const html = file(prefix + "best-practices/" + key + "/index.html");
      assert.equal((html.match(/data-choice=/g) || []).length, sample.options.length, key);
      assert.equal((html.match(/class="kb-preview"/g) || []).length, sample.options.length, key);
    }
  }
});

test("walkthroughs expose steps without fetching a different chapter before reading the hash", () => {
  for (const prefix of ["", "en/"]) {
    const landing = file(prefix + "guide/index.html");
    const cards = [...landing.matchAll(/<div class="kb-shot">([\s\S]*?)<\/div>/g)];
    assert.equal(cards.length, 3);
    assert.doesNotMatch(cards[0][1], /loading="lazy"/);
    for (const [, card] of cards.slice(1)) assert.match(card, /loading="lazy"/);

    const route = prefix + "guide/walkthrough/";
    const html = file(route + "index.html");
    const interactive = html.replace(/<noscript>[\s\S]*?<\/noscript>/g, "");
    assert.doesNotMatch(interactive, /<(?:img|source)\b[^>]*\ssrc(?:set)?="[^"]*imgs\//);
    const lessons = html.split(/<section id="\w+" class="wt-lesson"/).slice(1);
    assert.equal(lessons.length, 5);
    for (const lesson of lessons) {
      const fallback = lesson.match(/<noscript><img class="wt-image" src="([^"]+)"/)[1];
      assert.equal(fallback, lesson.match(/data-src="([^"]+)"/)[1]);
      const captures = [...lesson.matchAll(/data-(?:src|mobile)="([^"]+)" data-(?:phone-)?size="(\d+,\d+)"/g)];
      assert.equal(captures.length, lesson.match(/data-(src|mobile)=/g).length);
      for (const [, src, dimensions] of captures) {
        const png = fs.readFileSync(path.resolve(root, route, src));
        assert.equal([png.readUInt32BE(16), png.readUInt32BE(20)].join(","), dimensions, src);
      }
    }
  }
});
