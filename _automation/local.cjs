// Run on the publishing host with an audited copy of this code. The materials
// supplied on stdin are data. No private commit IDs or messages go to stdout.
const fs = require("node:fs");
const { compose, sameIssues, validate } = require("./compose.cjs");
const { collectRanges } = require("./ranges.cjs");

function assembleLocal(ranges, { stories, editions, published = {}, overrides = {} }) {
  validate(stories, editions);
  const materials = { ...stories, ...overrides.stories };
  validate(materials, overrides.editions ?? {});
  const result = [];
  for (const range of ranges) {
    const ids = [...new Set(range.issues)].filter((id) => Object.hasOwn(materials, id));
    if (!ids.length) continue;
    // Reuse editorial copy across different version numbers only for a unique
    // matching set. A partial range always gets its own generated introduction.
    const matches = Object.entries(editions).filter(
      ([version, entry]) =>
        version.split(".").slice(0, 2).join(".") === range.version.split(".").slice(0, 2).join(".") &&
        version.includes("-beta") === (range.channel === "beta") &&
        sameIssues(ids, entry.issues),
    );
    const edition = overrides.editions?.[range.version] ?? (matches.length === 1 ? matches[0][1] : undefined);
    const record = compose(range, materials, edition);
    // Public provenance only controls outbound links. It cannot select,
    // remove or add changes in a local release.
    const ref = Object.hasOwn(published, range.revision)
      ? range.revision
      : range.parents.length === 2
        ? range.parents[1]
        : null;
    const link = ref && published[ref];
    if (
      link &&
      link.channel === record.channel &&
      record.version.split(".").slice(0, 2).join(".") === link.version.split(".").slice(0, 2).join(".") &&
      sameIssues(ids, [...new Set(link.changes.map(([id]) => id))])
    ) {
      record.revision = ref;
      record.publicVersion = link.version;
    }
    result.push(record);
  }
  return result;
}

if (require.main === module) {
  const input = JSON.parse(fs.readFileSync(0, "utf8"));
  const links = { ...input.links, ...input.overrides?.links };
  const ranges = collectRanges(process.argv[2], input.catalog, input.index, links);
  const rows = assembleLocal(ranges, input);
  process.stdout.write(JSON.stringify({ rows, coverage: ranges.map((r) => r.version) }));
}

module.exports = { assembleLocal };
