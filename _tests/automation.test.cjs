const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { assemble } = require("../_automation/build.cjs");
const base = require("../assets/releases.json");
const stories = require("../_automation/stories.json");
const editions = require("../_automation/editions.json");

function fixture(ids, options = {}) {
  return {
    tag_name: "v9.0.0-beta.1",
    draft: false,
    prerelease: true,
    target_commitish: "b".repeat(40),
    published_at: "2030-02-03T17:00:00Z",
    body: ids
      .map(
        (id) => "- [#" + id + "](https://github.com/anobaka/Bakabase/issues/" + id + ") Unreviewed <script>",
      )
      .join("\r\n"),
    ...options,
  };
}

test("publish an independent issue without its old anchor, including only reviewed text", () => {
  const [record, ...rest] = assemble(base, stories, [fixture([1765, 1765, 123456])], editions);
  assert.deepEqual(rest, base);
  assert.equal(record.date, "2030-02-04");
  assert.equal(record.version, "9.0.0-beta.1");
  assert.equal(record.revision, "b".repeat(40));
  assert.deepEqual(record.title, stories[1765].title);
  assert.deepEqual(record.gallery, stories[1765].gallery);
  assert.deepEqual(record.changes, stories[1765].changes);
  assert.doesNotMatch(JSON.stringify(record), /Unreviewed|<script>|https:\/\/github.com/);
});

test("use edition copy only for the exact version and set of reviewed issues", () => {
  const tag_name = "v2.5.0-beta.79";
  const edition = editions[tag_name.slice(1)];
  const all = [1769, 1767, 1768, 1764, 1765, 1764];
  const [full] = assemble([], stories, [fixture(all, { tag_name })], editions);
  assert.deepEqual(
    full.changes.map(([id]) => id),
    edition.issues,
  );
  assert.deepEqual(full.intro, edition.intro);
  assert.deepEqual(full.gallery, stories[1765].gallery);
  for (const release of [
    fixture([1764], { tag_name }),
    fixture(all),
    fixture([...all, 1762], { tag_name }),
  ]) {
    const [row] = assemble([], stories, [release], editions);
    assert.notDeepEqual(row.intro, edition.intro);
  }
});

test("an issue can appear in later beta and stable ranges, deduplicated within each release", () => {
  const latest = fixture([1765], {
    tag_name: "v9.0.0",
    prerelease: false,
    published_at: "2030-02-03T19:00:00Z",
    target_commitish: "d".repeat(40),
  });
  const later = fixture([1765], {
    tag_name: "v9.0.0-beta.2",
    published_at: "2030-02-03T18:00:00Z",
    target_commitish: "c".repeat(40),
  });
  const first = fixture([1765, 1765]);
  const rows = [first, latest, later, first];
  const result = assemble([], stories, rows);
  assert.deepEqual(
    result.map((r) => r.version),
    ["9.0.0", "9.0.0-beta.2", "9.0.0-beta.1"],
  );
  for (const r of result) assert.deepEqual(r.changes, stories[1765].changes);
  assert.deepEqual(assemble([], stories, rows.toReversed()), result);
});

test("the archive remains a fallback and live copy wins only for verified matching revisions", () => {
  const row = base.find((r) => r.version === "2.5.0-beta.74");
  const current = fixture([1762], {
    tag_name: "v" + row.version,
    target_commitish: row.revision,
    published_at: "2026-12-16T16:03:44Z",
  });
  const fresh = {
    ...stories,
    1762: { ...stories[1762], changes: [[1762, "更新", "New", "新说明", "Fresh copy"]] },
  };
  assert.deepEqual(assemble(base, stories, [], editions), base);
  assert.deepEqual(assemble(base, fresh, [{ ...current, body: "" }], editions), base);
  const result = assemble(base, fresh, [current], editions);
  assert.equal(result.length, base.length);
  assert.deepEqual(result.find((r) => r.version === row.version).changes, fresh[1762].changes);
  assert.notDeepEqual(row.changes, fresh[1762].changes);
  const conflict = { ...current, target_commitish: "f".repeat(40) };
  assert.throws(() => assemble(base, stories, [conflict]), /Archived revision changed/);
  assert.throws(() => assemble([], stories, [current, conflict]), /Conflicting releases/);
  assert.throws(() => assemble([row, row], stories, []), /Duplicate archived version/);
});

test("ignore drafts, invalid dates, foreign sources and malformed issue links", () => {
  const { body } = fixture([1764]);
  const entries = [
    { draft: true },
    { prerelease: false },
    { target_commitish: "main" },
    { published_at: null },
    { published_at: "2030-02-30T00:00:00Z" },
    { published_at: "2030-02-03T24:00:00Z" },
    { tag_name: "release" },
    { body: null },
    { html_url: "https://github.com/another/project/releases/tag/v9.0.0-beta.1" },
    { body: body.replace("/anobaka/", "/another/") },
    { body: body.replace("/issues/", "/pull/") },
    { body: body.replace("/1764)", "/17640)") },
    { body: body.replace("[#1764]", "[#9]") },
    { body: "Unrelated reference " + body },
    { body: "Closes #1764" },
  ].map((options) => fixture([1764], options));
  assert.deepEqual(assemble([], stories, entries), []);
});

test("validate all archived, unpublished and generated galleries before staging", (t) => {
  for (const override of [
    { gallery: [["missing-shot.png", "图", "Image"]] },
    { gallery: [["../a.png", "图", "Image"]] },
    { gallery: [...stories[1765].gallery, ...stories[1765].gallery] },
    { title: ["中文", ""] },
    { revision: "a".repeat(40) },
    { changes: stories[1764].changes },
  ])
    assert.throws(() => assemble([], { 1765: { ...stories[1765], ...override } }, []));
  const record = base.find((r) => r.gallery);
  assert.throws(() => assemble([{ ...record, gallery: [["missing-shot.png", "图", "Image"]] }], {}, []));
  const read = fs.readFileSync;
  t.mock.method(fs, "readFileSync", (file, ...opts) =>
    file.endsWith("changelog-light.png") ? Buffer.from("invalid") : read(file, ...opts),
  );
  assert.throws(() => assemble([], stories, []), /changelog-light\.png/);
});
