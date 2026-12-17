const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { execFileSync } = require("node:child_process");
const { collectRanges } = require("../_automation/ranges.cjs");

function history(t) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "lan-ranges-"));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync(
      "git",
      [
        "-C",
        repo,
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=test@example.org",
        "-c",
        "commit.gpgSign=false",
        ...args,
      ],
      { encoding: "utf8", input: "" },
    ).trim();
  git("init", "--quiet", "--bare");
  const tree = git("mktree");
  const commit = (message, ...parents) =>
    git("commit-tree", tree, ...parents.flatMap((p) => ["-p", p]), "-m", message);
  const index = { releases: [] },
    catalog = {};
  function publish(version, revision) {
    const prerelease = version.includes("-");
    const publishedAt = "2026-12-17T00:00:0" + index.releases.length + ".000001Z";
    index.releases.unshift({ version, prerelease, publishedAt });
    catalog[version] = { version, channel: prerelease ? "beta" : "win", revision, publishedAt };
    return revision;
  }
  const ranges = (links) => collectRanges(repo, catalog, index, links);
  return { repo, commit, publish, index, catalog, ranges };
}

test("a single local integration includes multiple public branches and private fixes once", (t) => {
  const { publish, commit, ranges } = history(t);
  const base = publish("2.5.0-beta.9", commit("Closes #1"));
  const first = commit("Fixes #2, #3 and #4\nResolves: anobaka/Bakabase#5", base);
  const second = commit("Close #4\nfixed https://github.com/anobaka/Bakabase/issues/6", first);
  const local = commit("private text\n\nResolve\n#7\nRefs #8\nCloses another/project#9\nFixes PR #10", base);
  const merge = publish(
    "2.5.0-beta.11",
    commit("Merge pull request #11\n\nCloses #2147483648", local, second),
  );
  const associations = { [base]: [12], [second]: [2, 13], [merge]: [13], ["a".repeat(40)]: [14] };
  assert.deepEqual(ranges(associations), [
    {
      version: "2.5.0-beta.11",
      channel: "beta",
      revision: merge,
      date: "2026-12-17",
      parents: [local, second],
      issues: [2, 3, 4, 5, 6, 7, 13],
    },
  ]);
  assert.throws(() => ranges({ [first]: ["secret"] }), /^Error: Invalid issue association$/);
});

test("stable releases cover all intervening betas and can become a beta baseline", (t) => {
  const { publish, commit, ranges, index } = history(t);
  const base = publish("2.4.0", commit("Closes #1"));
  const early = publish("2.5.0-beta", commit("Closes #2", base));
  const next = publish("2.5.0-beta.10", commit("Close: #3", early));
  const stable = publish("2.5.0", commit("Fixed #4", next));
  publish("2.6.0-beta.2", commit("No linked issues", stable));
  index.releases.reverse(); // Display and installation order can differ.
  assert.deepEqual(
    ranges().map((r) => [r.version, r.issues]),
    [
      ["2.6.0-beta.2", []],
      ["2.5.0", [2, 3, 4]],
      ["2.5.0-beta.10", [3]],
      ["2.5.0-beta", [2]],
    ],
  );
});

test("a later backport does not change an earlier range or steal a newer release's baseline", (t) => {
  const { publish, commit, ranges } = history(t);
  const base = publish("2.4.0", commit("Closes #1"));
  const newer = publish("2.5.0-beta.2", commit("Closes #2", base));
  publish("2.4.1", commit("Closes #3", base));
  publish("2.5.0-beta.10", commit("Closes #4", newer));
  assert.deepEqual(
    ranges().map((r) => r.issues),
    [[4], [3], [2]],
  );
});

test("do not widen absent, identical, unreachable or non-ancestral bounds", (t) => {
  const { publish, commit, ranges, catalog } = history(t);
  const base = publish("2.5.0-beta.1", commit("Closes #1"));
  publish("2.5.0-beta.2", base);
  const next = publish("2.5.0-beta.3", commit("Close #2", base));
  delete catalog["2.5.0-beta.3"];
  const after = publish("2.5.0-beta.4", commit("Close #3", next));
  publish("2.5.0-beta.5", "f".repeat(40));
  publish("2.5.0-beta.6", commit("Close #4", after));
  const fork = publish("2.5.0-beta.7", commit("Close #5", base));
  publish("2.5.0-beta.8", commit("Close #6", fork));
  const warnings = t.mock.method(console, "warn", () => {});
  assert.deepEqual(
    ranges().map((r) => r.issues),
    [[6]],
  );
  assert.deepEqual(warnings.mock.calls[0].arguments, ["Skipped unavailable local commit ranges:", 6]);
});

test("reject inconsistent inputs without disclosing input fields", (t) => {
  const { publish, commit, ranges, index, catalog } = history(t);
  publish("2.4.0", commit("Initial"));
  const row = index.releases[0],
    build = catalog["2.4.0"];
  index.releases.push(row);
  assert.throws(() => ranges(), /Inconsistent local release index/);
  index.releases.pop();
  for (const [object, key, value] of [
    [row, "prerelease", true],
    [row, "version", "2.4.0-preview.1"],
    [row, "publishedAt", "2026-02-30T00:00:00Z"],
    [build, "revision", "HEAD"],
    [build, "version", "2.4.1"],
    [build, "channel", "beta"],
  ]) {
    const previous = object[key];
    object[key] = value;
    assert.throws(
      () => ranges(),
      /^(Error: (Inconsistent local release index|Unsupported version in the local archive|Local release does not match the build catalog))$/,
    );
    object[key] = previous;
  }
});

test("tie-break equal timestamps numerically and preserve unsupported RC boundaries", (t) => {
  const { publish, commit, ranges, catalog, index } = history(t);
  const early = publish("2.4.0-beta.2", commit("Closes #1"));
  const next = publish("2.4.0-beta.10", commit("Closes #2", early));
  const rc = publish("2.4.0-rc.1", commit("Closes #3", next));
  publish("2.5.0-beta.1", commit("Closes #4", rc));
  for (const item of index.releases.reverse())
    item.publishedAt = catalog[item.version].publishedAt = "2026-12-17T12:00:00Z";
  assert.deepEqual(
    ranges().map((r) => r.issues),
    [[4], [2]],
  );
});
