const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { verify } = require("../_automation/verify-pages.cjs");

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bb-verify-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const files = {
    "/": ["index.html", "text/html; charset=utf-8", "中文"],
    "/en/": ["en/index.html", "text/html", "English"],
    "/guide/": ["guide/index.html", "text/html", "指南"],
    "/en/guide/": ["en/guide/index.html", "text/html", "Guide"],
    "/changelog/": ["changelog/index.html", "text/html", "更新日志"],
    "/en/changelog/": ["en/changelog/index.html", "text/html", "Updates"],
    "/assets/catalog.json": [
      "assets/catalog.json",
      "application/json",
      JSON.stringify([{ version: "1.2.3", markdown: "a".repeat(64) }]),
    ],
    "/assets/latest.json": ["assets/latest.json", "application/json", '[{"version":"1.2.3"}]'],
    ["/assets/notes/" + "a".repeat(64) + ".json"]: [
      "assets/notes/" + "a".repeat(64) + ".json",
      "application/json",
      '{"markdown":"notes"}',
    ],
    "/assets/site-build.json": ["assets/site-build.json", "application/json", '{"revision":"current"}'],
    "/assets/releases.json": ["assets/releases.json", "application/json", '[{},{"gallery":[["new.jpg"]]}]'],
    "/imgs/v25/new.jpg": ["imgs/v25/new.jpg", "image/jpeg", Buffer.from([255, 216, 255, 4])],
    "/assets/optimized/f1.webp": ["assets/optimized/f1.webp", "image/webp", "RIFF"],
    "/imgs/missing-image.png": ["404.html", "text/html", "Missing", 404],
  };
  for (const [name, , data] of Object.values(files)) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
  }
  const calls = [];
  const delays = [];
  async function verifyWith(intercept) {
    return verify(dir, {
      pause: (ms) => delays.push(ms),
      request: async (url, options) => {
        const { origin, pathname } = new URL(url);
        assert.equal(origin, "https://bakabase-mirror.pages.dev");
        assert.equal(options.redirect, "manual");
        assert(options.signal instanceof AbortSignal);
        calls.push(pathname);
        const [, type, data, status = 200] = files[pathname];
        const headers = { "content-type": type, "x-robots-tag": "noindex, nofollow" };
        return intercept?.(pathname) ?? new Response(data, { status, headers });
      },
    });
  }
  return { dir, files, calls, delays, verifyWith };
}

test("both languages, current gallery, WebP, manifest and 404 match the deployed bundle", async (t) => {
  const { files, calls, delays, verifyWith } = fixture(t);
  assert.equal(await verifyWith(), 14);
  assert.deepEqual(calls.sort(), Object.keys(files).sort());
  assert.deepEqual(delays, []);
});

test("retries stale responses and transport errors without rechecking successful files", async (t) => {
  const { calls, delays, verifyWith } = fixture(t);
  await verifyWith((route) => {
    if (delays.length) return;
    if (route === "/") throw new Error("timeout");
    if (route === "/assets/releases.json") {
      return new Response("[]", {
        headers: { "content-type": "application/json", "x-robots-tag": "noindex" },
      });
    }
  });
  assert.deepEqual(delays, [15_000]);
  assert.deepEqual(calls.slice(14).sort(), ["/", "/assets/releases.json"]);
});

test("reports persistent redirects, missing noindex, incorrect MIME, stale images and SPA fallback", async (t) => {
  const { delays, verifyWith } = fixture(t);
  await assert.rejects(
    verifyWith((route) => {
      const headers = { "x-robots-tag": "NOINDEX", "content-type": "image/jpeg" };
      if (route === "/en/") return Response.redirect("https://www.bakabase.com/en/");
      if (route === "/guide/") return new Response("指南");
      if (route === "/assets/optimized/f1.webp") return new Response("RIFF", { headers });
      if (route === "/imgs/v25/new.jpg") return new Response(Buffer.from([255, 216, 255, 5]), { headers });
      if (route === "/imgs/missing-image.png") return new Response("中文");
    }),
    (error) => {
      for (const message of [
        "got 302",
        "missing X-Robots",
        "expected image/webp",
        "bytes differ",
        "expected HTTP 404",
      ])
        assert(error.message.includes(message), error.message);
      return true;
    },
  );
  assert.equal(delays.length, 5);
});

test("invalid local screenshot paths fail before issuing requests", async (t) => {
  const { dir, calls, verifyWith } = fixture(t);
  fs.writeFileSync(path.join(dir, "assets/releases.json"), '[{"gallery":[["../../private.png"]]}]');
  await assert.rejects(verifyWith(), /Invalid screenshot/);
  assert.deepEqual(calls, []);
});
