const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const { encodeQr, qrPathData, renderQrSvg } = require("../_automation/qr.cjs");
const { extractMobileRelease, loadFallbackMobile } = require("../_automation/mobile.cjs");
const { catalog } = require("../_automation/catalog.cjs");
const { renderChangelogPage } = require("../_automation/render-site.cjs");
const { validCatalogEntry, validMobileDownload, validQrData } = require("../assets/release-schema.js");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");

const sampleMobileRelease = {
  tag_name: "mobile-v2.0.0",
  draft: false,
  prerelease: false,
  published_at: "2026-12-24T07:44:59Z",
  html_url: "https://github.com/anobaka/Bakabase/releases/tag/mobile-v2.0.0",
  body: "## Bakabase Mobile 2.0.0\n\n- [arm64](https://cdn-public.anobaka.com/app/bakabase-mobile/archives/2.0.0/bakabase-mobile-2.0.0-android-arm64-v8a.apk)",
  assets: [
    {
      name: "bakabase-mobile-2.0.0-android-arm64-v8a.apk",
      size: 43400469,
      browser_download_url:
        "https://github.com/anobaka/Bakabase/releases/download/mobile-v2.0.0/bakabase-mobile-2.0.0-android-arm64-v8a.apk",
    },
    {
      name: "bakabase-mobile-2.0.0-android-arm64-qr.png",
      size: 1620,
      browser_download_url:
        "https://github.com/anobaka/Bakabase/releases/download/mobile-v2.0.0/bakabase-mobile-2.0.0-android-arm64-qr.png",
    },
    {
      name: "bakabase-mobile-2.0.0-ios-unsigned.ipa",
      size: 18523044,
      browser_download_url:
        "https://github.com/anobaka/Bakabase/releases/download/mobile-v2.0.0/bakabase-mobile-2.0.0-ios-unsigned.ipa",
    },
  ],
};

test("QR generator encodes V1..V10 payloads including V7+ timing-row alignments into safe SVG paths", () => {
  const url =
    "https://cdn-public.anobaka.com/app/bakabase-mobile/archives/2.0.0/bakabase-mobile-2.0.0-android-arm64-v8a.apk";
  const matrix = encodeQr(url);
  assert.equal(matrix.length, 45, "109-byte URL fits Version 7 (45x45)");
  // Alignment centers on row 6 and col 6 must be placed at coordinate 22 for V7.
  assert.equal(matrix[6][22], 1);
  assert.equal(matrix[22][6], 1);
  assert.equal(matrix[5][22], 0);
  assert.equal(matrix[4][22], 1);

  const qr = qrPathData(url);
  assert.equal(qr.size, 53);
  assert.ok(validQrData(qr));
  const svg = renderQrSvg(qr, { label: 'Scan "APK"' });
  assert.match(svg, /^<svg class="qr-svg" viewBox="0 0 53 53"/);
  assert.ok(svg.includes('aria-label="Scan &quot;APK&quot;"'));
  assert.throws(() => encodeQr("x".repeat(400)), /Payload too large/);
});

test("extractMobileRelease prefers canonical mobile-v* tags, ignores QR PNGs and validates strictly", () => {
  const desktopMirror = {
    ...sampleMobileRelease,
    tag_name: "v2.5.0-beta.145",
    prerelease: true,
    published_at: "2026-12-24T09:00:00Z",
    html_url: "https://github.com/anobaka/Bakabase/releases/tag/v2.5.0-beta.145",
    assets: sampleMobileRelease.assets.map((a) => ({
      ...a,
      browser_download_url: a.browser_download_url.replace("mobile-v2.0.0", "v2.5.0-beta.145"),
    })),
  };
  const mobile = extractMobileRelease([desktopMirror, sampleMobileRelease]);
  assert.ok(validMobileDownload(mobile));
  assert.equal(mobile.version, "2.0.0");
  assert.equal(mobile.tag, "mobile-v2.0.0");
  assert.equal(mobile.androidFiles.length, 1);
  assert.equal(
    mobile.android.cdnUrl,
    "https://cdn-public.anobaka.com/app/bakabase-mobile/archives/2.0.0/bakabase-mobile-2.0.0-android-arm64-v8a.apk",
  );
  assert.equal(
    mobile.android.githubUrl,
    "https://github.com/anobaka/Bakabase/releases/download/mobile-v2.0.0/bakabase-mobile-2.0.0-android-arm64-v8a.apk",
  );
  assert.ok(validMobileDownload(loadFallbackMobile()));

  assert.equal(validQrData({ size: 53, path: 'M0 0"><script>' }), false);
  assert.equal(
    validMobileDownload({ ...mobile, releaseUrl: "https://evil.example.com/mobile-v2.0.0" }),
    false,
  );
});

test("catalog includes mobile-v* entries with QR downloads without hijacking desktop stable downloads", async () => {
  const desktopStable = {
    tag_name: "v2.4.0",
    draft: false,
    prerelease: false,
    published_at: "2026-12-10T00:00:00Z",
    html_url: "https://github.com/anobaka/Bakabase/releases/tag/v2.4.0",
    body: "Stable release",
  };
  const desktopBeta = {
    tag_name: "v2.5.0-beta.144",
    draft: false,
    prerelease: true,
    published_at: "2026-12-23T00:00:00Z",
    html_url: "https://github.com/anobaka/Bakabase/releases/tag/v2.5.0-beta.144",
    body: "Beta release",
  };
  const { entries, latest } = catalog([desktopStable, desktopBeta, sampleMobileRelease], []);
  assert.equal(entries[0].version, "mobile-2.0.0");
  assert.equal(entries[0].channel, "mobile");
  assert.ok(entries.every(validCatalogEntry));
  assert.ok(entries[0].mobile?.android?.qr);
  assert.equal(latest.length, 3);

  // Static changelog pre-render uses mobile-v2.0.0 tag and embeds QR SVG
  for (const lang of ["cn", "en"]) {
    const html = renderChangelogPage(lang, entries, undefined, entries[0].mobile);
    assert.ok(html.includes('href="https://github.com/anobaka/Bakabase/releases/tag/mobile-v2.0.0"'));
    assert.ok(html.includes('class="qr-svg"'));
    assert.ok(html.includes('data-filter="mobile"'));
  }

  // Client-side site.js keeps desktop downloads on v2.4.0 while adding Mobile 2.0.0 QR card
  const mobileJson = JSON.stringify(loadFallbackMobile());
  for (const lang of ["cn", "en"]) {
    const base = new URL("https://example.com/");
    const location = new URL("?lang=" + lang, base);
    const nodes = new Map();
    const get = (key) => {
      if (key === "#site-mobile-data") return { textContent: mobileJson };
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
    const context = vm.createContext({
      document: {
        querySelector: get,
        querySelectorAll: () => [],
        documentElement: { dataset: { theme: "dark" } },
        body: { dataset: { page: "home" } },
        addEventListener() {},
      },
      location,
      URL,
      URLSearchParams,
      AbortSignal,
      fetch: async () => ({ ok: true, json: async () => latest }),
      window: { addEventListener() {}, scrollTo() {} },
    });
    vm.runInContext(read("assets/release-schema.js"), context);
    await vm.runInContext(read("assets/site.js"), context);
    const dialog = get("dialog");
    dialog.showModal = () => {};
    context.downloads();
    assert.ok(dialog.innerHTML.includes("archives/2.4.0/win-x64/Bakabase-2.4.0-win-x64-Setup.exe"));
    assert.ok(dialog.innerHTML.includes("bakabase-mobile-2.0.0-android-arm64-v8a.apk"));
    assert.ok(dialog.innerHTML.includes('class="qr-svg"'));
    assert.ok(dialog.innerHTML.includes('data-download-option="mobile_android_apk"'));
    assert.ok(dialog.innerHTML.includes('data-download-option="mobile_ios_sidestore"'));
  }
});

test("static homepage and deployment/upgrade guides embed mobile QR codes in both languages", () => {
  for (const file of [
    "index.html",
    "en/index.html",
    "guide/upgrade/index.html",
    "en/guide/upgrade/index.html",
    "guide/deployment/index.html",
    "en/guide/deployment/index.html",
  ]) {
    const html = read(file);
    assert.ok(html.includes('id="site-mobile-data"'), "missing embedded mobile data in " + file);
    if (file.includes("guide/")) {
      assert.ok(html.includes('class="qr-svg"'), "missing inline QR SVG in " + file);
      assert.ok(html.includes("bakabase-mobile-2.0.0-android-arm64-v8a.apk"), "missing APK URL in " + file);
    }
  }
});
