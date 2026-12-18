const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { stage } = require("../_automation/compare.cjs");

test("a Pages comparison is a noindex copy of the public output with a real 404", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "bb-pages-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.join(root, "public");
  const target = path.join(root, "comparison");
  const files = ["index.html", "guide/index.html", "assets/releases.json", "assets/optimized/shot.webp"];
  for (const file of files.concat("CNAME", ".nojekyll")) {
    fs.mkdirSync(path.dirname(path.join(source, file)), { recursive: true });
    fs.writeFileSync(path.join(source, file), file);
  }
  assert.throws(() => stage(source, path.join(source, "copy")), /sibling/);
  assert.equal(stage(source, target), files.length + 2);
  for (const file of files) assert.equal(fs.readFileSync(path.join(target, file), "utf8"), file);
  assert(!fs.existsSync(path.join(target, "CNAME")));
  assert.match(fs.readFileSync(path.join(target, "_headers"), "utf8"), /X-Robots-Tag: noindex/);
  assert(fs.statSync(path.join(target, "404.html")).isFile());
  assert(!fs.existsSync(path.join(source, "_headers")));
  assert.throws(() => stage(source, target), /sibling/);
});
