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
// Website catalogs may also list standalone mobile-v* releases as `mobile-<version>`.
function validCatalogVersion(version) {
  return typeof version === "string" && /^(?:mobile-)?\d+\.\d+\.\d+(?:-(?:beta|rc|alpha)(?:\.?\d+)?)?$/.test(version);
}

function validMobileAssetUrl(href) {
  if (typeof href !== "string" || !href.startsWith("https://")) return false;
  try {
    const url = new URL(href);
    return (
      !url.username &&
      !url.password &&
      !url.port &&
      ["cdn-public.anobaka.com", "github.com", "raw.githubusercontent.com"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

function validQrData(qr) {
  return (
    Boolean(qr) &&
    Number.isSafeInteger(qr.size) &&
    qr.size >= 21 &&
    qr.size <= 100 &&
    typeof qr.path === "string" &&
    qr.path.length > 0 &&
    qr.path.length <= 32768 &&
    /^[Mhvz0-9 -]+$/.test(qr.path)
  );
}

function validMobileFile(file) {
  return (
    Boolean(file) &&
    typeof file.name === "string" &&
    /^[a-zA-Z0-9._-]{1,128}$/.test(file.name) &&
    Number.isSafeInteger(file.size) &&
    file.size >= 0 &&
    validMobileAssetUrl(file.cdnUrl) &&
    validMobileAssetUrl(file.githubUrl)
  );
}

function validMobileDownload(m) {
  if (!m || typeof m !== "object") return false;
  if (
    typeof m.version !== "string" ||
    !/^\d+\.\d+\.\d+(?:-(?:alpha|beta|rc)(?:\.\d+)?)?$/.test(m.version) ||
    !["stable", "beta"].includes(m.channel) ||
    typeof m.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(m.date) ||
    typeof m.tag !== "string" ||
    !/^(?:v|mobile-v)[0-9][0-9A-Za-z.-]{0,60}$/.test(m.tag) ||
    !validMobileAssetUrl(m.releaseUrl) ||
    !validMobileAssetUrl(m.sidestoreSourceUrl)
  )
    return false;
  if (m.android !== null) {
    if (
      !validMobileFile(m.android) ||
      typeof m.android.abi !== "string" ||
      !/^[a-z0-9_-]{1,32}$/.test(m.android.abi) ||
      !validQrData(m.android.qr)
    )
      return false;
  }
  if (
    !Array.isArray(m.androidFiles) ||
    m.androidFiles.length > 8 ||
    !m.androidFiles.every(
      (f) => validMobileFile(f) && typeof f.abi === "string" && /^[a-z0-9_-]{1,32}$/.test(f.abi),
    )
  )
    return false;
  if (m.ios !== null && !validMobileFile(m.ios)) return false;
  return Boolean(m.android || m.ios);
}

function validCatalogEntry(r) {
  if (r?.markdown === undefined) return validRelease(r);
  return (
    validCatalogVersion(r.version) &&
    ["stable", "beta", "mobile"].includes(r.channel) &&
    (r.channel === "mobile" ? r.version.startsWith("mobile-") : !r.version.startsWith("mobile-")) &&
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
    (r.mobile === undefined || validMobileDownload(r.mobile)) &&
    Object.keys(r).every((k) =>
      ["version", "channel", "date", "title", "short", "intro", "changes", "markdown", "mobile"].includes(k),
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
        "raw.githubusercontent.com",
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
  module.exports = {
    validRelease,
    validGallery,
    validCatalogEntry,
    validCatalogVersion,
    validNoteLink,
    validQrData,
    validMobileDownload,
  };
