"use strict";

// Use a copy of the finished public bundle. No Cloudflare credentials, custom
// domain or second fetch of the release list are needed to stage a comparison.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

function stage(input, output) {
  assert(input && output, "Pass the published directory and a fresh comparison directory");
  const dir = fs.realpathSync(input);
  assert(!fs.existsSync(path.join(dir, ".git")), "Use the static artifact");
  for (const file of ["index.html", "guide/index.html", "assets/releases.json", "assets/optimized"]) {
    assert(fs.existsSync(path.join(dir, file)), "Missing build output " + file);
  }
  const dest = path.join(fs.realpathSync(path.dirname(output)), path.basename(output));
  assert(!dest.startsWith(dir + path.sep) && !fs.existsSync(dest), "Choose a new sibling directory");
  let count = 0;
  fs.cpSync(dir, dest, {
    recursive: true,
    filter(file) {
      const key = path.relative(dir, file);
      if (key === "CNAME" || key === ".nojekyll") return false;
      const stat = fs.lstatSync(file);
      assert(stat.isFile() || stat.isDirectory(), "Only static directories and files are supported");
      assert(!key.split(path.sep).some((p) => p.startsWith(".") || p === "node_modules"));
      if (stat.isFile()) {
        assert(stat.size <= 25 * 1024 * 1024, "Pages file exceeds 25 MiB");
        count++;
      }
      return true;
    },
  });
  fs.writeFileSync(path.join(dest, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n", { flag: "wx" });
  // Without a root 404 page, Pages treats an unknown asset as an SPA route.
  fs.writeFileSync(
    path.join(dest, "404.html"),
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>404 · Bakabase</title><h1>404</h1><a href="/">Bakabase</a></html>\n',
    { flag: "wx" },
  );
  return count + 2;
}

if (require.main === module) console.log("Staged comparison files:", stage(...process.argv.slice(2)));
module.exports = { stage };
