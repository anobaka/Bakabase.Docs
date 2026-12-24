"use strict";

const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { paths, siteCatalog } = require("./build.cjs");

const hosts = {
  github: "https://www.bakabase.com",
  cloudflare: "https://bakabase-mirror.pages.dev",
};

function digest(...parts) {
  const hash = createHash("sha256");
  for (const value of parts) hash.update(value);
  return hash.digest("hex");
}

function versions(tree, entries, staging) {
  const github = digest(tree, JSON.stringify(entries));
  return { github, cloudflare: digest(github, staging) };
}

// Use blob IDs, not commit IDs. Editing tests, workflow permissions or an
// unpublished story should not redeploy an unchanged site on the next poll.
function inputs(file) {
  const tree = execFileSync("git", [
    "ls-tree",
    "-rz",
    "HEAD",
    "--",
    ...paths,
    "guide",
    "best-practices",
    "package.json",
    "package-lock.json",
    "_automation/handbook",
    "_automation/render-site.cjs",
    "_automation/content.cjs",
    "_automation/build.cjs",
    "_automation/catalog.cjs",
    "_automation/mobile.cjs",
    "_automation/qr.cjs",
    "_automation/images.cjs",
  ]);
  // Use the raw notes digest so Markdown-only releases and edits can
  // trigger both sites without installing the renderer on a quiet poll.
  const { entries, highlights, mobile } = siteCatalog(file, { render: false });
  return versions(tree, { entries, highlights, mobile }, fs.readFileSync(path.join(__dirname, "compare.cjs")));
}

async function plan(
  expected,
  { target = "changed", scheduled = false, mirrorEnabled = true, request = fetch, warn = console.warn } = {},
) {
  if (!["changed", "both", ...Object.keys(hosts)].includes(target)) throw new Error("Unknown destination");
  if (!mirrorEnabled && ["cloudflare", "both"].includes(target)) {
    throw new Error("Enable PAGES_MIRROR_ENABLED after configuring the cloudflare-pages environment");
  }
  const decisions = await Promise.all(
    Object.entries(hosts).map(async ([key, host]) => {
      if (key === "cloudflare" && !mirrorEnabled) return [key, false];
      if (target !== "changed") return [key, target === "both" || target === key];
      try {
        const response = await request(host + "/assets/site-build.json", {
          headers: { "cache-control": "no-cache" },
          redirect: "error",
          signal: AbortSignal.timeout(12_000),
        });
        if (response.status === 404) return [key, true];
        if (response.status !== 200) throw new Error("unreachable");
        const revision = (await response.json()).revision;
        if (typeof revision !== "string" || !/^[a-f0-9]{64}$/.test(revision))
          throw new Error("invalid marker");
        return [key, revision !== expected[key]];
      } catch {
        // A network outage during a poll should not trigger repeated uploads.
        // On an explicit push, allow deployment even when the old host is down.
        warn(
          "::warning::Could not check " +
            key +
            (scheduled ? ". Retry on the next poll." : ". Scheduling a deployment."),
        );
        return [key, !scheduled];
      }
    }),
  );
  const { github, cloudflare } = Object.fromEntries(decisions);
  return { github, cloudflare, build: github || cloudflare };
}

if (require.main === module) {
  const expected = inputs(process.argv[2]);
  const { GITHUB_OUTPUT, GITHUB_EVENT_NAME, TARGET, MIRROR_ENABLED } = process.env;
  plan(expected, {
    target: TARGET || "changed",
    scheduled: GITHUB_EVENT_NAME === "schedule",
    mirrorEnabled: MIRROR_ENABLED === "true",
  }).then((decisions) => {
    const output = { ...decisions, site_version: expected.github, mirror_version: expected.cloudflare };
    console.log(decisions);
    if (GITHUB_OUTPUT)
      fs.appendFileSync(
        GITHUB_OUTPUT,
        Object.entries(output)
          .map(([k, v]) => k + "=" + v + "\n")
          .join(""),
      );
  });
}

module.exports = { plan, versions };
