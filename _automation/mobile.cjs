"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { qrPathData } = require("./qr.cjs");

const MOBILE_CDN_BASE = "https://cdn-public.anobaka.com/app/bakabase-mobile";
const SIDESTORE_SOURCE_URL = "https://raw.githubusercontent.com/anobaka/Bakabase/sidestore/source.json";
const ASSET_RE = /^bakabase-mobile-([0-9]+\.[0-9]+\.[0-9]+(?:-(?:alpha|beta|rc)(?:\.[0-9]+)?)?)-(android-[a-z0-9_-]+\.apk|ios-unsigned\.ipa)$/;

function platformOf(rest) {
  return rest === "ios-unsigned.ipa" ? "ios" : rest.replace(/\.apk$/, "");
}

function mobileAssetsOf(release) {
  if (!release || release.draft !== false || !Array.isArray(release.assets)) return [];
  const found = [];
  for (const asset of release.assets) {
    if (typeof asset?.name !== "string") continue;
    const match = ASSET_RE.exec(asset.name);
    if (!match) continue;
    const [, version, rest] = match;
    if (typeof asset.browser_download_url !== "string" || !asset.browser_download_url.startsWith("https://github.com/anobaka/Bakabase/releases/download/"))
      continue;
    found.push({
      version,
      name: asset.name,
      platform: platformOf(rest),
      size: Number.isSafeInteger(asset.size) && asset.size >= 0 ? asset.size : 0,
      cdnUrl: `${MOBILE_CDN_BASE}/archives/${version}/${asset.name}`,
      githubUrl: asset.browser_download_url,
    });
  }
  return found;
}

function buildMobileDownload(release, assets) {
  if (!assets.length) return null;
  const version = assets[0].version;
  const androidFiles = assets.filter((f) => f.platform.startsWith("android-"));
  const primaryAndroid =
    androidFiles.find((f) => f.platform === "android-arm64-v8a") || androidFiles[0] || null;
  const iosFile = assets.find((f) => f.platform === "ios") || null;
  const publishedAt = typeof release.published_at === "string" ? release.published_at : "";
  const time = Date.parse(publishedAt);
  const date = Number.isFinite(time) ? new Date(time + 8 * 3600_000).toISOString().slice(0, 10) : "2026-12-24";
  const releaseUrl =
    typeof release.html_url === "string" &&
    release.html_url.startsWith("https://github.com/anobaka/Bakabase/releases/tag/")
      ? release.html_url
      : `https://github.com/anobaka/Bakabase/releases/tag/${release.tag_name}`;

  return {
    version,
    channel: version.includes("-") ? "beta" : "stable",
    date,
    tag: String(release.tag_name || `mobile-v${version}`),
    releaseUrl,
    sidestoreSourceUrl: SIDESTORE_SOURCE_URL,
    android: primaryAndroid
      ? {
          abi: primaryAndroid.platform.replace(/^android-/, ""),
          name: primaryAndroid.name,
          size: primaryAndroid.size,
          cdnUrl: primaryAndroid.cdnUrl,
          githubUrl: primaryAndroid.githubUrl,
          qr: qrPathData(primaryAndroid.cdnUrl),
        }
      : null,
    androidFiles: androidFiles.map((f) => ({
      abi: f.platform.replace(/^android-/, ""),
      name: f.name,
      size: f.size,
      cdnUrl: f.cdnUrl,
      githubUrl: f.githubUrl,
    })),
    ios: iosFile
      ? {
          name: iosFile.name,
          size: iosFile.size,
          cdnUrl: iosFile.cdnUrl,
          githubUrl: iosFile.githubUrl,
        }
      : null,
  };
}

function mobileDownloadForRelease(release) {
  const assets = mobileAssetsOf(release);
  if (!assets.length) return null;
  return buildMobileDownload(release, assets);
}

function extractMobileRelease(releases) {
  if (!Array.isArray(releases)) return null;
  const candidates = [];
  for (const release of releases) {
    const assets = mobileAssetsOf(release);
    if (!assets.length) continue;
    const version = assets[0].version;
    const canonical = release.tag_name === `mobile-v${version}` ? 1 : 0;
    const time = Date.parse(release.published_at || release.created_at || "") || 0;
    candidates.push({ time, canonical, version, release, assets });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.time - a.time || b.canonical - a.canonical);
  const newestVersion = candidates[0].version;
  const preferred =
    candidates.find((c) => c.version === newestVersion && c.canonical === 1) || candidates[0];
  return buildMobileDownload(preferred.release, preferred.assets);
}

function loadFallbackMobile() {
  const file = path.resolve(__dirname, "../assets/mobile.json");
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

module.exports = {
  MOBILE_CDN_BASE,
  SIDESTORE_SOURCE_URL,
  mobileAssetsOf,
  mobileDownloadForRelease,
  extractMobileRelease,
  loadFallbackMobile,
};
