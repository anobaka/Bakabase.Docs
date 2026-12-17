const { test } = require("node:test");
const assert = require("node:assert/strict");
const { assembleLocal } = require("../_automation/local.cjs");
const { compose, validate } = require("../_automation/compose.cjs");
const stories = require("../_automation/stories.json");
const editions = require("../_automation/editions.json");
const links = require("../_automation/links.json");
const base = { stories, editions };
const sha = "e".repeat(40);
const local = {
  version: "2.5.0-beta.80",
  date: "2026-12-17",
  channel: "beta",
  revision: "f".repeat(40),
  parents: ["a".repeat(40), sha],
  issues: [1769, 1764, 1765, 1768],
};
const publicVersion = "2.5.0-beta.79";
const original = compose({ ...local, version: publicVersion }, stories, editions[publicVersion]);
const published = { [sha]: original };

test("independent build before public release uses its own version and the same reviewed stories", () => {
  const [row] = assembleLocal([local], base);
  assert.deepEqual(row, { ...original, version: local.version });
  for (const privateValue of [sha, local.revision, local.parents[0], publicVersion])
    assert(!JSON.stringify(row).includes(privateValue));
  const [linked] = assembleLocal([local], { ...base, published });
  assert.deepEqual(linked, { ...row, publicVersion, revision: sha });
});

test("a local release may split, combine or skip public issues, without inheriting the wrong links or intro", () => {
  const inputs = [
    { ...local, issues: [1765, 1765], version: "2.5.0-beta.1" },
    { ...local, issues: [1768, 1764, 1769, 1745], version: "2.5.0-beta.2" },
    { ...local, issues: [123456] },
  ];
  const result = assembleLocal(inputs, { ...base, published });
  assert.equal(result.length, 2);
  assert.deepEqual(result[0].changes, stories[1765].changes);
  assert.equal(result[0].gallery.length, 3);
  assert.deepEqual([...new Set(result[1].changes.map(([id]) => id))], [1764, 1745, 1768, 1769]);
  assert.deepEqual(result[1].gallery, stories[1745].gallery);
  for (const row of result) {
    assert.equal(row.publicVersion, undefined);
    assert.equal(row.revision, undefined);
    assert.notDeepEqual(row.intro, original.intro);
  }
});

test("local-only stories and edition overrides never mutate the public catalog", () => {
  const row = { ...local, issues: [8675309] };
  const overrides = {
    stories: { 8675309: { changes: [[8675309, "本地功能", "Local feature", "本地说明", "Local copy"]] } },
    editions: {
      [row.version]: {
        issues: row.issues,
        title: ["专属说明", "Custom release"],
        announcement: ["请先备份", "Back up first"],
      },
    },
  };
  const [result] = assembleLocal([row], { ...base, overrides });
  assert.deepEqual(result.title, overrides.editions[row.version].title);
  assert.deepEqual(result.announcement, overrides.editions[row.version].announcement);
  assert.deepEqual(assembleLocal([row], base), []);
  assert.equal(stories[8675309], undefined);
});

test("links require reviewed identities on the right version line, channel and verified parent", () => {
  for (const [range, proof] of [
    [{ ...local, parents: [sha] }, published],
    [{ ...local, parents: [sha, "a".repeat(40)] }, published],
    [local, { [sha]: null }],
    [local, { [sha]: { ...original, version: "2.6.0-beta.79" } }],
    [local, { [sha]: { ...original, channel: "stable", version: "2.5.0" } }],
  ]) {
    const [record] = assembleLocal([range], { ...base, published: proof });
    assert.equal(record.publicVersion, undefined);
  }
  for (const [key, ids] of Object.entries(links)) {
    assert.match(key, /^[a-f0-9]{40}$/);
    assert.ok(ids.length && ids.every((id) => Number.isSafeInteger(id) && id > 0));
  }
});

test("pick one supported visual by priority and keep text for all issues", () => {
  const row = compose({ ...local, issues: [1765, 1762] }, stories);
  assert.equal(row.demo, "changelog");
  assert.equal(row.gallery, undefined);
  assert.equal(row.changes.length, stories[1765].changes.length + stories[1762].changes.length);
  const gallery = compose({ ...local, issues: [1733, 1734, 1738, 1739, 1765, 1745] }, stories);
  assert.equal(gallery.gallery.length, 8);
  assert.deepEqual(gallery.gallery[0], stories[1765].gallery[0]);
});

test("reject other issues' copy, unsupported navigation and invalid metadata", () => {
  for (const patch of [
    { changes: [] },
    { changes: stories[1764].changes },
    { demo: "https://other.example", gallery: undefined },
    { priority: -1 },
    { priority: 1000 },
    { gallery: [] },
    { announcement: ["测试", ""] },
    { htmlUrl: "https://other.example" },
  ])
    assert.throws(() => validate({ 1765: { ...stories[1765], ...patch } }, {}));
  assert.throws(() =>
    validate(stories, { [publicVersion]: { issues: [1765], galleryOrder: ["unknown.png"] } }),
  );
});
