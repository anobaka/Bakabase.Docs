const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const sharp = require("sharp");

const { build, screenshot } = require("../_automation/images.cjs");
const { validGallery } = require("../assets/release-schema.js");

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bb-images-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("a new screenshot preserves pixels and matches the existing gallery contract", async (t) => {
  const dir = temp(t);
  const original = path.resolve(__dirname, "../imgs/v25/help-center-1788-cn.png");
  const stem = path.join(dir, "example-1234-cn");
  const { file, bytes } = await screenshot(original, stem);
  assert.equal(path.extname(file), ".webp");
  assert(bytes < fs.statSync(original).size);
  assert(validGallery([[path.basename(file), "示例", "Example"]]));
  assert.deepEqual(
    await sharp(file).raw().ensureAlpha().toBuffer(),
    await sharp(original).raw().ensureAlpha().toBuffer(),
  );
  await assert.rejects(screenshot(original, stem), /already used/);
  await assert.rejects(screenshot(original, stem + ".png"), /filename/);
  await assert.rejects(screenshot(original, path.join(dir, "x".repeat(97))), /filename/);
});

test("image publication preserves release assets and generates real localized previews", async (t) => {
  const dir = temp(t);
  const copy = (file) => {
    const dest = path.join(dir, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.resolve(__dirname, "..", file), dest);
  };
  const files = [
    "assets/releases.json",
    "assets/day.png",
    "assets/night.png",
    "assets/site.css",
    "assets/variants.js",
  ];
  for (const prefix of ["", "en/"]) {
    files.push(prefix + "guide/index.html", prefix + "guide/walkthrough/index.html");
    const html = fs.readFileSync(
      path.resolve(__dirname, "..", prefix + "guide/walkthrough/index.html"),
      "utf8",
    );
    for (const [, file] of html.matchAll(/data-src="(?:\.\.\/)+(imgs\/[^"]+)"/g)) files.push(file);
  }
  for (const name of new Set(files)) copy(name);
  const result = await build(dir);
  assert(result.count > 0);
  for (const name of new Set(files)) {
    if (name.endsWith(".html") || name.endsWith(".css")) continue;
    assert.equal(
      fs.readFileSync(path.join(dir, name)).compare(fs.readFileSync(path.resolve(__dirname, "..", name))),
      0,
      name,
    );
  }
  const css = fs.readFileSync(path.join(dir, "assets/site.css"), "utf8");
  for (const [, ref] of css.matchAll(/url\("(optimized\/\w+\.webp)"\)/g))
    assert(fs.existsSync(path.join(dir, "assets", ref)));
  for (const prefix of ["", "en/"]) {
    const folder = path.join(dir, prefix, "guide");
    const guide = fs.readFileSync(path.join(folder, "index.html"), "utf8");
    assert.equal((guide.match(/<picture><source media="screen" type="image\/webp"/g) || []).length, 3);
    for (const [, ref] of guide.matchAll(/((?:\.\.\/)+assets\/optimized\/\w+\.webp) \d+w/g))
      assert(fs.existsSync(path.join(folder, ref)));
    const walk = fs.readFileSync(path.join(folder, "walkthrough/index.html"), "utf8");
    assert(walk.indexOf("assets/variants.js") < walk.indexOf("assets/walkthrough.js"));
    const variants = JSON.parse(walk.match(/id="bb-image-variants">([^<]+)<\/script>/)[1]);
    const lang = prefix ? "en" : "cn";
    assert(variants["imgs/guide/browser-" + lang + ".png"].length >= 2);
    for (const [name, versions] of Object.entries(variants)) {
      let previous = 0;
      for (const v of versions) {
        const file = path.join(dir, v.src);
        const info = await sharp(file).metadata();
        assert.equal(info.format, "webp");
        assert.equal(info.width, v.width);
        assert(v.width > previous);
        assert(fs.statSync(file).size < fs.statSync(path.join(dir, name)).size);
        previous = v.width;
      }
    }
  }
});

test("the build step never writes into the source checkout", async () => {
  await assert.rejects(build(path.resolve(__dirname, "..")), /isolated build/);
});
