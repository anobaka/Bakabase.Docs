const test = require("node:test");
const assert = require("node:assert/strict");
const { assemble } = require("../_automation/build.cjs");
const base = require("../assets/releases.json");
const stories = require("../_automation/stories.json");
const story = stories["1764"];
const source = { 1764: story };

function fixture(options = {}) {
  return {
    tag_name: "v9.0.0-beta.1",
    draft: false,
    prerelease: true,
    target_commitish: "b".repeat(40),
    published_at: "2030-02-03T17:00:00Z",
    body: story.changes
      .map(([id]) => "- [#" + id + "](https://github.com/anobaka/Bakabase/issues/" + id + ")")
      .join("\r\n"),
    ...options,
  };
}

test("checked-in stories are publishable and the source archive remains untouched", () => {
  assert.deepEqual(assemble(base, stories, []), base);
  const [first, ...rest] = assemble(base, source, [fixture()]);
  assert.deepEqual(rest, base);
  assert.deepEqual(first, {
    ...story,
    date: "2030-02-04",
    version: "9.0.0-beta.1",
    channel: "beta",
    revision: "b".repeat(40),
  });
  assert.ok(!JSON.stringify(first).includes("https://github.com"));
});

test("skip drafts, unverified targets, partial stories and unrelated release text", () => {
  const body = fixture().body;
  for (const overrides of [
    { draft: true },
    { prerelease: false },
    { target_commitish: "main" },
    { published_at: null },
    { tag_name: "release" },
    { body: null },
    { body: body.replaceAll("/anobaka/", "/another/") },
    { body: body.replace("/1764)", "/17640)") },
    { body: body.replace("[#1764]", "[#9]") },
    { body: body.split("\r\n")[0] },
  ])
    assert.deepEqual(assemble(base, source, [fixture(overrides)]), base);
});

test("merge concurrent stories, keep one entry per channel, respect editorial versions and rebuild deterministically", () => {
  const split = Object.fromEntries(
    story.changes.map((row) => [row[0], { ...story, gallery: story.gallery.slice(0, 1), changes: [row] }]),
  );
  const releases = [
    fixture({ tag_name: "v9.0.0", prerelease: false, published_at: "2030-02-08T00:00:00Z" }),
    fixture({ tag_name: "v9.0.0-beta.2", published_at: "2030-02-07T00:00:00Z" }),
    fixture(),
    fixture(),
  ];
  const result = assemble(base, split, releases);
  assert.deepEqual(result.slice(2), base);
  assert.deepEqual(
    result.slice(0, 2).map((r) => r.version),
    ["9.0.0", "9.0.0-beta.1"],
  );
  assert.deepEqual(result[1].changes, story.changes);
  assert.deepEqual(assemble(base, split, [...releases].reverse()), result);
  const pinned = { ...result[1], short: ["手动编辑", "Editorial"] };
  assert.deepEqual(assemble([pinned], split, releases), [result[0], pinned]);
});

test("reject missing screenshots, path traversal, content without translations and injected metadata", () => {
  for (const overrides of [
    { gallery: [["missing-shot.png", "图", "Image"]] },
    { gallery: [["../a.png", "图", "Image"]] },
    { title: ["中文", ""] },
    { revision: "a".repeat(40) },
  ])
    assert.throws(() => assemble(base, { 1764: { ...story, ...overrides } }, []));
});
