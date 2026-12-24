"use strict";

// Keep the website's complete timeline separate from the reviewed, size-bounded
// highlights feed consumed by installed clients and the local release publisher.
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { validCatalogEntry, validCatalogVersion, validNoteLink } = require("../assets/release-schema.js");
const { mobileDownloadForRelease } = require("./mobile.cjs");

const releases = "https://github.com/anobaka/Bakabase/releases/tag/";
const issue = /^- \[#([1-9]\d*)\]\(https:\/\/github\.com\/anobaka\/Bakabase\/issues\/\1\)[ \t]+([^\n\r]+)/m;

function fallback(version, channel, release, time, hash) {
  const heading = release.body?.match(issue)?.[2]?.trim();
  const isMobile = channel === "mobile";
  const bareVersion = isMobile ? version.replace(/^mobile-/, "") : version;
  const title = isMobile
    ? [`Bakabase 移动端 v${bareVersion}`, `Bakabase Mobile v${bareVersion}`]
    : [`v${version} 更新说明`, `v${version} release notes`];
  const short = isMobile ? ["移动端发布", "Mobile release"] : ["更新说明", "Release notes"];
  // Titles stay plain text. Use a verified issue label only for its own language.
  if (heading && heading.length <= 160 && !/[<>\x00-\x1f]/.test(heading)) {
    const lang = /\p{Script=Han}/u.test(heading) ? 0 : 1;
    title[lang] = heading;
    const chars = Array.from(heading);
    short[lang] = chars.length > 30 ? chars.slice(0, 29).join("") + "…" : heading;
  }
  return {
    version,
    channel,
    date: new Date(time + 8 * 3600_000).toISOString().slice(0, 10),
    title,
    short,
    intro: hash
      ? isMobile
        ? ["扫码或通过下方链接下载本版移动客户端，也可查看完整发布说明。", "Scan the QR code or use the links below to install this mobile release."]
        : ["以下是这个版本在 GitHub 上发布的原始说明。", "Original release notes from GitHub."]
      : [
          "这个版本未提供文字说明，可在 GitHub 上查看发布文件。",
          "No release notes were provided. View the files on GitHub.",
        ],
    markdown: hash,
    changes: [],
  };
}

function markdownRenderer() {
  // No dependency install is needed to compare source fingerprints on a poll.
  const md = require("markdown-it")({ html: false, linkify: false, breaks: true });
  md.validateLink = validNoteLink;
  const escape = md.utils.escapeHtml;
  // Never load media from the release body, carry through arbitrary title/style
  // attributes, or use a code fence's language string as a class.
  md.renderer.rules.image = (tokens, i) => escape(tokens[i].content);
  md.renderer.rules.fence = (tokens, i) => `<pre><code>${escape(tokens[i].content)}</code></pre>\n`;
  const sanitize = (tokens) => {
    for (const token of tokens) {
      if (token.children) sanitize(token.children);
      if (token.type === "link_open") {
        const href = token.attrGet("href");
        assert(validNoteLink(href));
        token.attrs = [
          ["href", href],
          ["target", "_blank"],
          ["rel", "noopener noreferrer"],
        ];
      } else if (token.type !== "ordered_list_open") token.attrs = null;
      if (token.tag === "h1" || token.tag === "h2") token.tag = "h3";
    }
  };
  return (source) => {
    const env = {};
    const tokens = md.parse(source, env);
    sanitize(tokens);
    const render = (block) => md.renderer.render(block, md.options, env);
    const headings = tokens.flatMap((t, i) => (t.level === 0 && t.type === "heading_open" ? [i] : []));
    // Keep the repeated bilingual upgrade notice available above the changes.
    const [first, second, changes] = headings;
    if (
      first === 0 &&
      changes !== undefined &&
      tokens[first + 1].content === "升级与数据备份" &&
      tokens[second + 1].content === "Upgrading and backing up"
    ) {
      return (
        "<details><summary>升级与数据备份 / Upgrading and backing up</summary>" +
        render(tokens.slice(0, changes)) +
        "</details>\n" +
        render(tokens.slice(changes))
      );
    }
    return render(tokens);
  };
}

function parsePublicRelease(release) {
  if (
    release?.draft !== false ||
    typeof release.prerelease !== "boolean" ||
    typeof release.tag_name !== "string" ||
    (release.html_url !== undefined && release.html_url !== releases + release.tag_name) ||
    (release.body != null && typeof release.body !== "string") ||
    typeof release.published_at !== "string" ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/.test(release.published_at)
  )
    return null;

  let version;
  let channel;
  if (release.tag_name.startsWith("mobile-v")) {
    const bare = release.tag_name.slice("mobile-v".length);
    if (!bare || bare.startsWith("mobile-") || !validCatalogVersion(bare)) return null;
    version = "mobile-" + bare;
    channel = "mobile";
  } else if (release.tag_name.startsWith("v")) {
    const bare = release.tag_name.slice(1);
    if (!bare || bare.startsWith("mobile-") || !validCatalogVersion(bare)) return null;
    version = bare;
    channel = release.prerelease ? "beta" : "stable";
  } else {
    return null;
  }

  const time = Date.parse(release.published_at);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 19) !== release.published_at.slice(0, 19))
    return null;
  return { time, version, channel };
}

function catalog(snapshot, highlights, { render = true } = {}) {
  const reviewed = new Map(highlights.map((entry) => [entry.version, entry]));
  const timeline = new Map();
  const notes = new Map();
  let renderMarkdown;
  for (const release of snapshot) {
    const parsed = parsePublicRelease(release);
    if (parsed === null) continue;
    const { time, version, channel } = parsed;
    let entry = channel === "mobile" ? undefined : reviewed.get(version);
    if (!entry) {
      let hash = null;
      const markdown = release.body;
      if (markdown?.trim()) {
        // The planner hashes only the input. Published references instead bind
        // the exact rendered JSON bytes to the release, including the source.
        let bytes = markdown;
        if (render) {
          renderMarkdown ??= markdownRenderer();
          bytes = JSON.stringify({ markdown, html: renderMarkdown(markdown) });
        }
        hash = createHash("sha256").update(bytes).digest("hex");
        if (render) notes.set(hash, bytes);
      }
      entry = fallback(version, channel, release, time, hash);
      const mobile = mobileDownloadForRelease(release);
      if (mobile) entry.mobile = mobile;
    }
    assert(validCatalogEntry(entry), "Invalid website release");
    const row = { time, entry };
    if (timeline.has(version)) assert.deepEqual(timeline.get(version), row, "Conflicting public releases");
    timeline.set(version, row);
  }
  const entries = [...timeline.values()]
    .sort((a, b) => b.time - a.time || a.entry.version.localeCompare(b.entry.version))
    .map(({ entry }) => entry);
  const stable = entries.find((r) => r.channel === "stable");
  const beta = entries.find((r) => r.channel === "beta");
  const extra = entries.find((r) => r !== stable && r !== beta);
  const latest = entries.filter((r) => r === stable || r === beta || r === extra);
  return { entries, latest, notes, highlights };
}

module.exports = { catalog };
