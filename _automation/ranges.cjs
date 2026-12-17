// Local publisher only. Treat Git history as private input. Only issue numbers
// may be used to select published copy. Never include commits in a public feed.
const { spawnSync } = require("node:child_process");

const revision = /^[a-f0-9]{40}$/;
const issueId = (n) => Number.isInteger(n) && n > 0 && n <= 2147483647;

function git(repo, ...args) {
  const result = spawnSync("git", ["--no-replace-objects", "-C", repo, ...args], {
    env: {
      PATH: process.env.PATH,
      LC_ALL: "C",
      GIT_OPTIONAL_LOCKS: "0",
      GIT_NO_LAZY_FETCH: "1",
      GIT_ALLOW_PROTOCOL: "",
      GIT_TERMINAL_PROMPT: "0",
    },
    encoding: "utf8",
    timeout: 15000,
    maxBuffer: 16 * 1024 * 1024,
  });
  // Git can include the checkout path or a private message in its errors.
  return result.status === 0 ? result.stdout : null;
}

function collectIssues(body, ids) {
  // Start only at closing keywords. Merge pull request numbers and ordinary
  // references do not describe changes shipped by this commit.
  const keyword = /\b(?:fix(?:es|ed)?|close[sd]?|resolve[sd]?)\b[:\s]+/gi;
  const reference =
    /(?:(?:anobaka\/Bakabase)?#|https:\/\/github\.com\/anobaka\/Bakabase\/issues\/)([1-9]\d*)\b/iy;
  const separator = /(?:\s*[,，、]\s*(?:and\s+)?|\s+(?:and\s+)?)/iy;
  for (const match of body.matchAll(keyword)) {
    reference.lastIndex = match.index + match[0].length;
    let item;
    while ((item = reference.exec(body))) {
      const number = Number(item[1]);
      if (issueId(number)) ids.add(number);
      separator.lastIndex = reference.lastIndex;
      if (!separator.test(body)) break;
      reference.lastIndex = separator.lastIndex;
    }
  }
}

// The LAN feed can list release candidates. Keep them as boundaries even
// though the site's current display format supports only stable and beta.
function key(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-(beta|rc)(?:\.(\d+))?)?$/.exec(version);
  if (typeof version !== "string" || !match) throw new Error("Unsupported version in the local archive");
  const [, major, minor, patch, kind, number] = match;
  const parts = [major, minor, patch, number ?? "0"];
  if (parts.some((n) => !Number.isSafeInteger(Number(n)) || String(Number(n)) !== n))
    throw new Error("Invalid version number in the local archive");
  return [+major, +minor, +patch, kind === "beta" ? 0 : kind === "rc" ? 1 : 2, number ? +number : -1];
}

function compare(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

function releases(catalog, index) {
  const seen = new Set();
  return index.releases
    .map(({ version, publishedAt, prerelease }) => {
      const rank = key(version);
      const stable = rank[3] === 2;
      const time = Date.parse(publishedAt);
      if (
        seen.has(version) ||
        prerelease !== !stable ||
        typeof publishedAt !== "string" ||
        !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?$/.test(publishedAt) ||
        !Number.isFinite(time) ||
        new Date(time).toISOString().slice(0, 10) !== publishedAt.slice(0, 10)
      )
        throw new Error("Inconsistent local release index");
      seen.add(version);
      const build = Object.hasOwn(catalog, version) ? catalog[version] : undefined;
      if (
        build &&
        (build.version !== version ||
          build.channel !== (stable ? "win" : "beta") ||
          (build.publishedAt !== undefined && build.publishedAt !== publishedAt) ||
          typeof build.revision !== "string" ||
          !revision.test(build.revision))
      )
        throw new Error("Local release does not match the build catalog");
      return {
        version,
        date: publishedAt.slice(0, 10),
        channel: stable ? "stable" : "beta",
        revision: build?.revision,
        rank,
        time,
      };
    })
    .sort((a, b) => b.time - a.time || compare(b.rank, a.rank));
}

function readRange(repo, from, to, links) {
  if (!from || !to || from === to || git(repo, "merge-base", "--is-ancestor", from, to) === null) return null;
  // Include merged branches. NUL framing preserves multiline commit messages.
  const log = git(
    repo,
    "log",
    "--no-show-signature",
    "--no-notes",
    "--no-decorate",
    "-z",
    "--format=%H%x00%P%x00%B",
    from + ".." + to,
    "--",
  );
  if (!log) return null;
  const fields = log.split("\0");
  if (fields.pop() !== "" || fields.length % 3 !== 0 || fields[0] !== to) return null;
  const ids = new Set();
  for (let i = 0; i < fields.length; i += 3) {
    const sha = fields[i];
    if (!revision.test(sha)) return null;
    collectIssues(fields[i + 2], ids);
    if (!Object.hasOwn(links, sha)) continue;
    if (!Array.isArray(links[sha]) || !links[sha].every(issueId))
      throw new Error("Invalid issue association");
    for (const id of links[sha]) ids.add(id);
  }
  return { parents: fields[1].split(" ").filter(Boolean), issues: [...ids].sort((a, b) => a - b) };
}

function collectRanges(repo, catalog, index, links = {}) {
  const history = releases(catalog, index);
  const ranges = [];
  let unavailable = 0;
  for (const [i, target] of history.entries()) {
    if (target.rank[3] === 1) continue;
    // Match the public release workflow's SemVer rule, considering only builds
    // already published when this version shipped. Do not bridge a missing build.
    let previous;
    for (let j = i + 1; j < history.length; j++) {
      const row = history[j];
      if (target.channel === "stable" && row.channel !== "stable") continue;
      if (compare(row.rank, target.rank) < 0 && (!previous || compare(row.rank, previous.rank) > 0))
        previous = row;
    }
    if (!previous) continue;
    const { version, date, channel, revision } = target;
    const range = readRange(repo, previous.revision, revision, links);
    if (range) ranges.push({ version, date, channel, revision, ...range });
    else unavailable++;
  }
  if (unavailable) console.warn("Skipped unavailable local commit ranges:", unavailable);
  return ranges;
}

module.exports = { collectRanges };
