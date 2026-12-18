// Advisory only. The repository estimate includes Git history and may lag the
// push. Count tracked files and the generated website independently.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const MB = 1_000_000;
const image = /\.(?:apng|avif|bmp|gif|ico|jpe?g|png|svgz?|webp)$/i;
const size = (bytes) => `${(bytes / MB).toFixed(2)} MB (${bytes.toLocaleString("en-US")} B)`;
const sum = (files) => files.reduce((total, file) => total + file.size, 0);

function command(program, args) {
  const result = spawnSync(program, args, {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
    timeout: 30000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" },
  });
  return result.status === 0 ? result.stdout : undefined;
}

function gitFiles(ref) {
  const tree = command("git", ["ls-tree", "--full-tree", "-rlz", ref]);
  if (tree === undefined) return;
  const files = [];
  for (const row of tree.split("\0")) {
    if (!row) continue;
    const tab = row.indexOf("\t");
    const [, type, sha, bytes] = row.slice(0, tab).split(/ +/);
    if (type !== "blob") continue;
    // Partial clones can report "BAD" instead of a size for missing objects.
    if (!/^\d+$/.test(bytes)) return;
    files.push({ path: row.slice(tab + 1), sha, size: Number(bytes) });
  }
  return files;
}

function remoteFiles(tree) {
  // A truncated reference would mislabel existing screenshots as additions.
  if (!tree || tree.truncated !== false || !Array.isArray(tree.tree)) return;
  const files = tree.tree.filter((file) => file.type === "blob");
  if (files.every((file) => Number.isSafeInteger(file.size) && file.size >= 0 && file.sha && file.path))
    return files;
}

function siteFiles(root) {
  const files = [];
  function visit(dir) {
    for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) visit(file);
      else if (item.isFile()) files.push({ path: path.relative(root, file), size: fs.statSync(file).size });
      else throw new Error("Unexpected entry in the static website");
    }
  }
  if (!fs.lstatSync(root).isDirectory()) throw new Error("Expected a static website directory");
  visit(root);
  return files;
}

function imageChanges(before, after) {
  const old = new Map(before.filter((file) => image.test(file.path)).map((file) => [file.path, file]));
  const added = [];
  const replaced = [];
  let delta = 0;
  for (const file of after) {
    if (!image.test(file.path)) continue;
    const previous = old.get(file.path);
    if (!previous) added.push(file);
    else if (file.sha !== previous.sha) replaced.push(file);
    delta += file.size - (previous?.size ?? 0);
    old.delete(file.path);
  }
  const removed = [...old.values()];
  return { added, replaced, removed, delta: delta - sum(removed) };
}

// Keep repository-controlled filenames inside a single code span in the summary.
function label(name) {
  return "`" + name.replace(/[\x00-\x1f\x7f\u2028\u2029|`]/g, "?").slice(0, 160) + "`";
}

function report({ tracked, site, base, ref, repoBytes }) {
  const lines = [
    "## Website storage",
    "",
    "| Scope | Files | Total size | Images | Image size |",
    "| --- | ---: | ---: | ---: | ---: |",
  ];
  const warnings = [];

  function capacity(scope, bytes) {
    if (bytes >= 800 * MB)
      warnings.push(`${scope} reached ${size(bytes)}. Review capacity before adding more assets.`);
    else if (bytes >= 500 * MB)
      warnings.push(`${scope} reached ${size(bytes)}. Plan a review of image storage.`);
  }

  function inventory(scope, files) {
    if (!files) {
      lines.push(`| ${scope} | — | Unavailable | — | — |`);
      return [];
    }
    const total = sum(files);
    const images = files.filter((file) => image.test(file.path));
    lines.push(`| ${scope} | ${files.length} | ${size(total)} | ${images.length} | ${size(sum(images))} |`);
    capacity(scope, total);
    return images;
  }

  const sources = inventory("Tracked files at HEAD", tracked);
  const published = inventory("Generated site (uncompressed)", site);
  lines.push(
    "",
    repoBytes === undefined
      ? "The GitHub repository size estimate is unavailable."
      : `GitHub reports ${size(repoBytes)} for the repository including history. This may lag the latest push.`,
  );
  capacity("GitHub repository estimate", repoBytes);

  function largest(title, files) {
    if (!files.length) return;
    lines.push("", "### " + title, "");
    for (const file of files.toSorted((a, b) => b.size - a.size).slice(0, 5))
      lines.push(`- ${size(file.size)} · ${label(file.path)}`);
  }

  if (ref) {
    lines.push("", "### Image changes since " + label(ref.slice(0, 12)), "");
    if (!base) {
      lines.push("Comparison unavailable. The base tree could not be read in full.");
    } else {
      const { added, replaced, removed, delta } = imageChanges(base, tracked);
      lines.push(
        "| Change | Images | Size |",
        "| --- | ---: | ---: |",
        `| Added | ${added.length} | ${size(sum(added))} |`,
        `| Replaced (new versions) | ${replaced.length} | ${size(sum(replaced))} |`,
        `| Removed | ${removed.length} | ${size(sum(removed))} |`,
        `| Net change | ${added.length - removed.length} | ${delta > 0 ? "+" : ""}${size(delta)} |`,
      );
      const changed = [...added, ...replaced];
      const large = changed.filter((file) => file.size >= MB);
      if (large.length)
        warnings.push(
          `${large.length} new or replaced ${large.length === 1 ? "image is" : "images are"} at least 1 MB. Consider WebP or smaller previews.`,
        );
      if (sum(changed) >= 10 * MB)
        warnings.push(
          `New and replaced images total ${size(sum(changed))}, reaching the 10 MB review threshold.`,
        );
      largest("Largest new or replaced images", changed);
    }
  }

  lines.push("", "### Images by format", "", "| Format | Tracked | Generated |", "| --- | ---: | ---: |");
  const format = (f) => path.extname(f.path).toLowerCase();
  for (const ext of [...new Set([...sources, ...published].map(format))].sort()) {
    const subtotal = (files) => size(sum(files.filter((f) => format(f) === ext)));
    lines.push(`| ${label(ext)} | ${subtotal(sources)} | ${site ? subtotal(published) : "—"} |`);
  }
  largest("Largest tracked images", sources);
  largest("Largest generated images", published);
  if (warnings.length) lines.push("", "### Review", "", ...warnings.map((text) => "- " + text));
  return { summary: lines.join("\n") + "\n", warnings };
}

if (require.main === module) {
  const [output, ref] = process.argv.slice(2);
  const tracked = gitFiles("HEAD");
  if (!tracked) throw new Error("Cannot measure the current Git tree");
  const repository = process.env.GITHUB_REPOSITORY;
  const api = (suffix) => {
    if (!repository || !process.env.GH_TOKEN) return;
    const json = command("gh", ["api", `repos/${repository}${suffix}`]);
    if (!json) return;
    try {
      return JSON.parse(json);
    } catch {
      return undefined;
    }
  };

  let base;
  if (ref) {
    if (!/^[0-9a-f]{40}$/i.test(ref)) throw new Error("Pass a full Git commit SHA as the comparison base");
    // Push events can span several commits. A one-commit checkout needs only
    // the previous tree metadata, never a full clone of historical images.
    base = /^0+$/.test(ref) ? [] : (gitFiles(ref) ?? remoteFiles(api(`/git/trees/${ref}?recursive=1`)));
  }
  const kib = process.env.REPOSITORY_KIB ? Number(process.env.REPOSITORY_KIB) : api("")?.size;
  const { summary, warnings } = report({
    tracked,
    base,
    ref,
    site: output && fs.existsSync(output) ? siteFiles(output) : undefined,
    repoBytes: Number.isSafeInteger(kib) && kib >= 0 ? kib * 1024 : undefined,
  });
  process.stdout.write(summary);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  if (process.env.GITHUB_ACTIONS) {
    for (const message of warnings) console.log("::warning title=Website storage::" + message);
  }
}

module.exports = { remoteFiles, siteFiles, imageChanges, report };
