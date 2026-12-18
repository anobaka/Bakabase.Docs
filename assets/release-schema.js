// Shared by the static website, publication scripts and repository checks.
// Use file names relative to imgs/v25/ only. Do not allow URLs or path components.
function translationPair(values) {
  return (
    Array.isArray(values) &&
    values.length === 2 &&
    values.every((s) => typeof s === "string" && s.trim() && s.length <= 4096)
  );
}

function validGallery(rows) {
  return (
    Array.isArray(rows) &&
    rows.length >= 1 &&
    rows.length <= 8 &&
    rows.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 3 &&
        typeof row[0] === "string" &&
        /^[a-z0-9][a-z0-9_-]{0,95}\.(png|jpg|webp)$/.test(row[0]) &&
        translationPair(row.slice(1)),
    )
  );
}

function validRelease(r) {
  return (
    typeof r?.version === "string" &&
    /^\d+\.\d+\.\d+(?:-beta(?:\.\d+)?)?$/.test(r.version) &&
    r.channel === (r.version.includes("-beta") ? "beta" : "stable") &&
    typeof r.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
    Number.isFinite(Date.parse(r.date)) &&
    new Date(r.date).toISOString().slice(0, 10) === r.date &&
    translationPair(r.title) &&
    translationPair(r.short) &&
    translationPair(r.intro) &&
    (r.announcement === undefined || translationPair(r.announcement)) &&
    (r.revision === undefined || (typeof r.revision === "string" && /^[0-9a-f]{40}$/.test(r.revision))) &&
    (r.demo === undefined || typeof r.demo === "string") &&
    (r.gallery === undefined || validGallery(r.gallery)) &&
    Array.isArray(r.changes) &&
    r.changes.length > 0 &&
    r.changes.every(
      (c) =>
        Array.isArray(c) &&
        Number.isSafeInteger(c[0]) &&
        c[0] > 0 &&
        c[0] <= 2147483647 &&
        translationPair(c.slice(1, 3)) &&
        translationPair(c.slice(3)),
    )
  );
}

// Older public tags use e.g. -beta10 or -rc3, and GitHub marked some
// numeric-only tags as prereleases. The website follows that channel flag.
function validCatalogVersion(version) {
  return typeof version === "string" && /^\d+\.\d+\.\d+(?:-(?:beta|rc|alpha)(?:\.?\d+)?)?$/.test(version);
}

function validCatalogEntry(r) {
  if (r?.markdown === undefined) return validRelease(r);
  return (
    validCatalogVersion(r.version) &&
    ["stable", "beta"].includes(r.channel) &&
    typeof r.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(r.date) &&
    Number.isFinite(Date.parse(r.date)) &&
    new Date(r.date).toISOString().slice(0, 10) === r.date &&
    translationPair(r.title) &&
    translationPair(r.short) &&
    translationPair(r.intro) &&
    Array.isArray(r.changes) &&
    r.changes.length === 0 &&
    (r.markdown === null || (typeof r.markdown === "string" && /^[a-f0-9]{64}$/.test(r.markdown))) &&
    Object.keys(r).every((k) =>
      ["version", "channel", "date", "title", "short", "intro", "changes", "markdown"].includes(k),
    )
  );
}

// Only HTTPS links to the project's docs, source and download hosts may
// become clickable. The original Markdown remains intact in the source view.
function validNoteLink(href) {
  if (typeof href !== "string" || !href.startsWith("https://")) return false;
  try {
    const url = new URL(href);
    return (
      !url.username &&
      !url.password &&
      !url.port &&
      [
        "github.com",
        "www.bakabase.com",
        "cdn-public.anobaka.com",
        "inside-world.anobaka.com",
        "bakabase.oss-cn-shanghai.aliyuncs.com",
      ].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

if (typeof module !== "undefined")
  module.exports = { validRelease, validGallery, validCatalogEntry, validCatalogVersion, validNoteLink };
