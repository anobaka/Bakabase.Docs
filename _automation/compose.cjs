// Shared by Pages and the offline LAN publisher. Only reviewed fields are
// projected into the existing application manifest, never Git messages.
const assert = require("node:assert/strict");
const { validRelease, validGallery } = require("../assets/release-schema.js");

const demos = ["collection", "marks", "copy", "devices", "changelog"];
const labels = ["short", "title", "intro", "announcement"];
const issue = (n) => Number.isSafeInteger(n) && n > 0 && n <= 2147483647;
const pair = (p) =>
  Array.isArray(p) && p.length === 2 && p.every((s) => typeof s === "string" && s.trim() && s.length <= 4096);

function checkCopy(entry, fields) {
  assert(
    Object.keys(entry).every((name) => [...labels, "demo", ...fields].includes(name)),
    "Unexpected editorial field",
  );
  for (const k of labels) if (k in entry) assert(pair(entry[k]), "Missing translation for " + k);
  if ("demo" in entry) assert(demos.includes(entry.demo), "Unsupported demo");
}

function validate(stories, editions) {
  for (const [key, entry] of Object.entries(stories)) {
    assert(issue(+key) && String(+key) === key, "Invalid issue key");
    checkCopy(entry, ["priority", "gallery", "changes"]);
    const priority = entry.priority ?? 0;
    assert(Number.isInteger(priority) && priority >= 0 && priority <= 100, "Invalid priority");
    assert(!(entry.gallery && entry.demo), "Choose a gallery or a demo");
    if ("gallery" in entry) assert(validGallery(entry.gallery), "Invalid issue gallery");
    assert(
      Array.isArray(entry.changes) && entry.changes.length && entry.changes.every(([n]) => n === +key),
      "Each story must only describe its own issue",
    );
    assert(
      compose({ version: "1.0.0", channel: "stable", date: "2000-01-01", issues: [+key] }, stories),
      "Empty issue",
    );
  }
  for (const [version, edition] of Object.entries(editions)) {
    checkCopy(edition, ["issues", "galleryOrder"]);
    if ("galleryOrder" in edition) assert(Array.isArray(edition.galleryOrder) && !edition.demo);
    const ids = edition.issues;
    assert(
      Array.isArray(ids) &&
        ids.length &&
        new Set(ids).size === ids.length &&
        ids.every((id) => issue(id) && Object.hasOwn(stories, id)),
      "Invalid edition issues",
    );
    compose(
      { version, channel: version.includes("-beta") ? "beta" : "stable", date: "2000-01-01", issues: ids },
      stories,
      edition,
    );
  }
}

function sameIssues(a, b) {
  return a.length === b.length && b.every((id) => a.includes(id));
}

function compose({ version, channel, date, issues }, stories, edition) {
  const ids = [...new Set(issues)].filter((id) => issue(id) && Object.hasOwn(stories, id));
  if (!ids.length) return null;
  // A hand-written introduction is safe only for the exact set it describes.
  const editor = edition && sameIssues(ids, edition.issues) ? edition : {};
  ids.sort((a, b) => (stories[b].priority ?? 0) - (stories[a].priority ?? 0) || a - b);
  const lead = stories[ids[0]];
  const first = lead.changes[0];
  const heading = lead.title ?? first.slice(1, 3);
  const body = lead.intro ?? first.slice(3);
  const summary =
    ids.length === 1
      ? heading
      : [
          heading[0] + "等 " + ids.length + " 项更新",
          heading[1] + " and " + (ids.length - 1) + (ids.length === 2 ? " more update" : " more updates"),
        ];
  const entries = (editor.issues ?? ids).map((id) => stories[id]);
  const record = {
    version,
    channel,
    date,
    title: editor.title ?? summary,
    short: editor.short ?? lead.short ?? heading,
    intro: editor.intro ?? body,
    changes: entries.flatMap((s) => s.changes),
  };
  const announcement = editor.announcement ?? lead.announcement;
  if (announcement) record.announcement = announcement;
  // Both readers support one demo or one gallery. Keep all written changes.
  const visual = ids.map((id) => stories[id]).find((s) => s.demo || s.gallery);
  if (editor.demo || visual?.demo) record.demo = editor.demo ?? visual.demo;
  else if (visual?.gallery) {
    const shots = new Map();
    for (const entry of entries)
      for (const shot of entry.gallery ?? []) if (!shots.has(shot[0])) shots.set(shot[0], shot);
    const order = editor.galleryOrder ?? [...shots.keys()];
    assert(
      order.length === shots.size &&
        new Set(order).size === shots.size &&
        order.every((name) => shots.has(name)),
      "Invalid gallery order",
    );
    record.gallery = order.slice(0, 8).map((name) => shots.get(name));
  }
  if (editor.galleryOrder) assert(record.gallery, "No gallery to order");
  assert(validRelease(record), "Invalid composed release");
  return record;
}

module.exports = { compose, sameIssues, validate };
