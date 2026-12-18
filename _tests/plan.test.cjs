const test = require("node:test");
const assert = require("node:assert/strict");
const { plan, versions } = require("../_automation/plan.cjs");

const current = versions("source", [{ version: "2.5.0" }], "comparison");
const live =
  (overrides = {}) =>
  async (url, options) => {
    assert.equal(options.redirect, "error");
    const key = {
      "https://www.bakabase.com/assets/site-build.json": "github",
      "https://bakabase-mirror.pages.dev/assets/site-build.json": "cloudflare",
    }[url];
    assert(key);
    return overrides[key] ?? Response.json({ revision: current[key] });
  };

test("skip an unchanged site on both hosts, including a manual comparison", async () => {
  const unchanged = { github: false, cloudflare: false, build: false };
  assert.deepEqual(await plan(current, { request: live(), scheduled: true }), unchanged);
  assert.deepEqual(await plan(current, { request: live() }), unchanged);
});

test("only a changed site or illustrated release needs a fresh deployment to both hosts", async () => {
  for (const expected of [
    versions("new source", [{ version: "2.5.0" }], "comparison"),
    versions("source", [{ version: "2.5.1" }], "comparison"),
  ]) {
    assert.deepEqual(await plan(expected, { request: live() }), {
      github: true,
      cloudflare: true,
      build: true,
    });
  }
});

test("repair either stale destination or change only mirror staging without publishing the other", async () => {
  for (const key of ["github", "cloudflare"]) {
    const request = live({ [key]: new Response("", { status: 404 }) });
    assert.deepEqual(await plan(current, { request, scheduled: true }), {
      github: key === "github",
      cloudflare: key === "cloudflare",
      build: true,
    });
  }
  const changed = versions("source", [{ version: "2.5.0" }], "new comparison headers");
  assert.deepEqual(await plan(changed, { request: live() }), {
    github: false,
    cloudflare: true,
    build: true,
  });
});

test("an unreachable host cannot suppress the other job or cause repeated scheduled uploads", async () => {
  const warnings = [];
  const warn = (message) => warnings.push(message);
  const request = async (url) => {
    if (url.includes("pages.dev")) throw Error("DNS");
    return new Response("", { status: 404 });
  };
  assert.deepEqual(await plan(current, { request, warn, scheduled: true }), {
    github: true,
    cloudflare: false,
    build: true,
  });
  assert.deepEqual(await plan(current, { request, warn }), { github: true, cloudflare: true, build: true });
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /cloudflare.*Retry/);
  assert.match(warnings[1], /cloudflare.*Scheduling/);
});

test("manual recovery targets only the requested production site", async () => {
  const request = async () => {
    assert.fail("Forced publish should not depend on the old deployment");
  };
  assert.deepEqual(await plan(current, { request, target: "github" }), {
    github: true,
    cloudflare: false,
    build: true,
  });
  assert.deepEqual(await plan(current, { request, target: "cloudflare" }), {
    github: false,
    cloudflare: true,
    build: true,
  });
  assert.deepEqual(await plan(current, { request, target: "both" }), {
    github: true,
    cloudflare: true,
    build: true,
  });
  await assert.rejects(plan(current, { request, target: "other" }), /destination/);
});

test("a paused backup skips even its network check and cannot start a build", async () => {
  const calls = [];
  const request = async (url, options) => {
    calls.push(url);
    return live()(url, options);
  };
  const options = { mirrorEnabled: false, request };
  assert.deepEqual(await plan(current, options), { github: false, cloudflare: false, build: false });
  assert.deepEqual(calls, ["https://www.bakabase.com/assets/site-build.json"]);
  await assert.rejects(plan(current, { ...options, target: "cloudflare" }), /PAGES_MIRROR_ENABLED/);
});

test("new plain releases and edits to their Markdown update both hosts without a story", () => {
  const { catalog } = require("../_automation/catalog.cjs");
  const version = (body) => {
    const item = {
      tag_name: "v2.4.0",
      published_at: "2026-12-18T00:00:00Z",
      draft: false,
      prerelease: false,
      body,
    };
    const { entries } = catalog(body ? [item] : [], [], { render: false });
    return versions("source", entries, "staging");
  };
  const initial = version(null);
  const release = version("Published");
  const edited = version("Corrected");
  for (const host of ["github", "cloudflare"]) {
    assert.notEqual(release[host], initial[host]);
    assert.notEqual(edited[host], release[host]);
  }
});
