const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const test = require("node:test");

const { catalog } = require("../_automation/catalog.cjs");
const { validRelease, validCatalogEntry, validNoteLink } = require("../assets/release-schema.js");

const base = {
  tag_name: "v2.5.0-beta.112",
  draft: false,
  prerelease: true,
  target_commitish: "main",
  published_at: "2026-12-18T09:59:19Z",
  body: "- [#1790](https://github.com/anobaka/Bakabase/issues/1790) 自动同步备用官网",
};

test("all public versions use their actual publication order and channel, independently of highlights", () => {
  const illustrated = require("../assets/releases.json")[0];
  const release = { ...base, tag_name: "v" + illustrated.version, published_at: "2026-12-18T09:07:03Z" };
  const stable = {
    ...base,
    tag_name: "v2.0.5",
    prerelease: false,
    published_at: "2024-01-01T17:30:00Z",
    body: "Release notes",
  };
  const previous = { ...stable, tag_name: "v2.1.7", published_at: "2024-01-01T16:30:00Z" };
  const legacy = { ...base, tag_name: "v1.9.0-beta10", published_at: "2022-02-01T10:07:01Z" };
  const rc = { ...base, tag_name: "v1.9.0-rc3", published_at: "2022-03-01T10:07:01Z" };
  const first = { ...base, tag_name: "v1.0.0", published_at: "2021-10-01T00:00:00Z", body: null };
  const fixture = [stable, previous, base, release, legacy, first, rc, stable];
  const { entries, latest, notes, highlights } = catalog(fixture, [illustrated]);
  assert.deepEqual(
    entries.map((r) => r.version),
    ["2.5.0-beta.112", illustrated.version, "2.0.5", "2.1.7", "1.9.0-rc3", "1.9.0-beta10", "1.0.0"],
  );
  assert.deepEqual(entries, catalog(fixture.toReversed(), [illustrated]).entries);
  assert.deepEqual(latest, entries.slice(0, 3));
  assert.deepEqual(highlights, [illustrated]);
  assert.equal(entries[1], illustrated);
  assert.equal(entries[2].date, "2024-01-02");
  assert.equal(entries[0].title[0], "自动同步备用官网");
  assert(entries.every(validCatalogEntry));
  assert.deepEqual(entries.filter(validRelease), [illustrated]);
  assert.equal(entries.at(-1).channel, "beta");
  assert.equal(entries.at(-1).markdown, null);
  assert.equal(notes.size, 2, "Two distinct bodies need only two payloads");
  assert.throws(() => catalog([base, { ...base, body: "Contradiction" }], []), /Conflicting/);
});

test("the scheduler can detect edits to a raw note without generating HTML", () => {
  const plan = (release) => catalog([release], [], { render: false });
  const initial = plan(base);
  const edited = plan({ ...base, body: base.body + "\nNew details" });
  assert.equal(initial.notes.size, 0);
  assert.notEqual(initial.entries[0].markdown, edited.entries[0].markdown);
  assert.deepEqual(initial, plan({ ...base, download_count: 9000 }));
});

test("Markdown is preserved exactly and rendered without passive media or arbitrary HTML", () => {
  const body = [
    "### 升级与数据备份",
    "备份文件。",
    "### Upgrading and backing up",
    "Back up your files.",
    "### 更新内容 / Changes",
    "- **Text** and `code`",
    "| 平台 | Platform |\n| --- | ---: |\n| 跨平台 | Portable |",
    '<script>throw 0</script><img src="https://tracker.example/">',
    "![tracker](https://github.com/anobaka/pixel.png)",
    "[malicious](javascript:alert(1))",
    "[spoof](https://github.com@tracker.example/)",
    '[download](https://cdn-public.anobaka.com/app/test.zip "tooltip")',
    '~~~inject\\" onclick="bad"\n<script>untrusted</script>\n~~~',
  ].join("\r\n\r\n");
  const {
    entries: [entry],
    notes,
  } = catalog([{ ...base, body }], []);
  const json = notes.get(entry.markdown);
  assert.equal(createHash("sha256").update(json).digest("hex"), entry.markdown);
  const { markdown, html } = JSON.parse(json);
  assert.equal(markdown, body);
  assert.match(html, /^<details><summary>升级与数据备份 \/ Upgrading and backing up<\/summary>/);
  assert.match(html, /<\/details>\s*<h3>更新内容 \/ Changes<\/h3>/);
  assert.match(html, /<strong>Text<\/strong> and <code>code<\/code>/);
  assert.match(html, /<table>[\s\S]*<td>Portable<\/td>/);
  assert.match(
    html,
    /<a href="https:\/\/cdn-public\.anobaka\.com\/app\/test\.zip" target="_blank" rel="noopener noreferrer">/,
  );
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(
    html,
    /<(?:script|img|style|iframe)|<[^>]*\s(style|class|onclick|title)=|href="(?:javascript:|https:\/\/github\.com@)/i,
  );
  assert.equal(html.match(/<a /g).length, 1);
});

test("unsafe release records, note references and URLs are rejected", () => {
  for (const override of [
    { draft: true },
    { tag_name: "v../x" },
    { tag_name: "v1.2.3?query" },
    { tag_name: "v1.2.3/../../test" },
    { prerelease: "true" },
    { published_at: "2026-02-29T09:00:00Z" },
    { published_at: null },
    { body: {} },
    { html_url: "https://example.org/releases/tag/v2.5.0-beta.112" },
  ])
    assert.equal(catalog([{ ...base, ...override }], []).entries.length, 0);
  const [entry] = catalog([base], []).entries;
  for (const override of [
    { markdown: "../../foreign" },
    { markdown: "f".repeat(63) },
    { version: "x#/bad" },
    { html: "<script>" },
    { gallery: [] },
    { changes: [[1, "x", "x", "a", "a"]] },
    { channel: "unknown" },
  ])
    assert(!validCatalogEntry({ ...entry, ...override }));
  for (const bad of [
    "//github.com",
    "http://github.com",
    "https://github.com.evil.org/",
    "https://github.com:8080/",
    "mailto:person@example.org",
    "javascript:alert(1)",
    "data:text/html;base64,WA==",
  ])
    assert(!validNoteLink(bad));
  assert(validNoteLink("https://github.com/anobaka/Bakabase/issues/1790"));
});
