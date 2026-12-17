const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../assets/analytics.js"), "utf8");
const production = "https://www.bakabase.com";
const consent = "bakabase.site.analytics.v1";

function site(page, options = {}) {
  const {
    origin = production,
    token = "phc_test",
    allow,
    blocked = false,
    storage = new Map(),
    tab = new Map(),
    rejectWrites = false,
    rejectRemoval = false,
  } = options;
  const requests = [];
  const events = {};
  if (allow) storage.set(consent, allow);
  const storageApi = (map) => ({
    getItem(key) {
      if (blocked) throw Error("Storage unavailable");
      return map.get(key) || null;
    },
    setItem(key, value) {
      if (blocked || (map === storage && rejectWrites)) throw Error("Storage unavailable");
      map.set(key, value);
    },
    removeItem(key) {
      if (blocked || (map === storage && rejectRemoval)) throw Error("Cannot remove");
      map.delete(key);
    },
  });
  const controls = {};
  const anchor = {
    append(node) {
      controls.button = node;
      node.parentNode = anchor;
    },
  };
  const document = {
    documentElement: { lang: "en" },
    body: {
      dataset: { page },
      append(node) {
        controls.prompt = node;
      },
    },
    querySelector: () => anchor,
    createElement: () => ({ setAttribute() {}, focus() {}, querySelector: () => ({ focus() {} }) }),
    addEventListener: (name, cb) => {
      events[name] = cb;
    },
  };
  const window = {
    addEventListener: (name, cb) => {
      events[name] = cb;
    },
  };
  vm.runInNewContext(
    source.replace(/const PROJECT_TOKEN = "[^"]*";/, 'const PROJECT_TOKEN = "' + token + '";'),
    {
      window,
      document,
      location: { origin, search: "?email=test@example.com", hash: "#secret" },
      crypto: { randomUUID },
      localStorage: storageApi(storage),
      sessionStorage: storageApi(tab),
      AbortController,
      fetch: (url, init) => {
        requests.push({ url, init, body: JSON.parse(init.body) });
        return Promise.reject(Error("offline"));
      },
    },
  );
  const api = window.bakabaseStats;
  if (page !== "docs") api?.start();
  const choose = (value) => controls.prompt.onclick({ target: { dataset: { choice: value } } });
  const click = (dataset, href, disabled = false) => {
    const node = {
      dataset,
      href,
      matches: () => disabled,
      hasAttribute: (key) => key === "data-download" && "download" in dataset,
      closest: () => null,
    };
    events.click({ type: "click", target: { closest: () => node } });
  };
  return { api, requests, controls, storage, tab, choose, click, events };
}

test("local previews, copied sites, HTTP and missing public configuration never start analytics", () => {
  for (const config of [
    { origin: "https://bakabase.com" },
    { origin: "https://www.bakabase.com.example.com" },
    { origin: "http://www.bakabase.com" },
    { origin: "http://127.0.0.1:8090" },
    { origin: "null" },
    { token: "" },
    { token: "phx_not_a_project_key" },
  ]) {
    const s = site("home", { ...config, allow: "yes" });
    assert.equal(s.api, undefined);
    assert.equal(s.requests.length, 0);
  }
});

test("sends nothing until explicit consent, forgets the visit on opt-out and tolerates blocked storage", () => {
  const s = site("home");
  assert.equal(s.controls.prompt.hidden, false);
  s.click({ download: "" });
  assert.equal(s.requests.length, 0);
  assert.equal(s.tab.size, 0);
  s.choose("no");
  assert.equal(s.storage.get(consent), "no");
  assert.equal(s.controls.prompt.hidden, true);
  s.click({ tab: "1" });
  assert.equal(s.requests.length, 0);
  s.controls.button.onclick();
  s.choose("yes");
  assert.equal(s.requests.length, 1);
  const first = s.requests[0];
  assert.equal(first.body.event, "site_page_view");
  assert.equal(first.body.properties.$process_person_profile, false);
  assert.equal(first.body.properties.$geoip_disable, true);
  assert.equal(first.body.properties.surface, "website");
  assert.equal(first.init.credentials, "omit");
  assert.equal(first.init.referrerPolicy, "no-referrer");
  assert.equal(first.init.redirect, "error");
  assert.equal(first.url, "https://eu.i.posthog.com/i/v0/e/");
  s.click({ story: "collection" });
  assert.equal(s.requests[1].body.distinct_id, first.body.distinct_id);
  s.choose("no");
  assert.equal(first.init.signal.aborted, true);
  assert.equal(s.tab.size, 0);
  s.click({ download: "" });
  assert.equal(s.requests.length, 2);
  s.choose("yes");
  assert.notEqual(s.requests.at(-1).body.distinct_id, first.body.distinct_id);
  const unavailable = site("home", { blocked: true });
  unavailable.choose("yes");
  unavailable.click({ zoom: "a" });
  assert.equal(unavailable.requests.length, 0);
});

test("opt-out survives failed preference writes even if an old yes cannot be removed", () => {
  for (const rejectRemoval of [false, true]) {
    const s = site("home", { allow: "yes", rejectWrites: true, rejectRemoval });
    const { storage, tab } = s;
    s.controls.button.onclick();
    s.choose("no");
    assert.equal(s.requests[0].init.signal.aborted, true);
    assert.equal(storage.get(consent), rejectRemoval ? "yes" : undefined);
    assert.match(s.controls.prompt.innerHTML, /couldn't save/);
    s.choose("close");
    assert.equal(s.controls.prompt.hidden, true);
    s.click({ download: "" });
    assert.equal(s.requests.length, 1);
    const next = site("changelog", { storage, tab });
    next.api.release("2.4.0");
    assert.equal(next.requests.length, 0);
    next.controls.button.onclick();
    next.choose("yes");
    assert.notEqual(next.requests[0].body.distinct_id, s.requests[0].body.distinct_id);
    assert.equal(site("home", { storage, tab }).requests.length, 1);
  }
});

test("restored pages refresh consent and cannot reuse the visit from before an opt-out", () => {
  const home = site("home");
  const { tab, storage } = home;
  home.events.pageshow({ persisted: false });
  assert.equal(home.requests.length, 0);
  home.choose("yes");
  const old = home.requests[0];
  const next = site("changelog", { storage, tab });
  assert.equal(next.requests[0].body.distinct_id, old.body.distinct_id);
  next.choose("no");
  next.choose("yes");
  const renewedId = next.requests.at(-1).body.distinct_id;
  assert.notEqual(renewedId, old.body.distinct_id);
  home.events.pageshow({ persisted: true });
  home.click({ download: "" });
  assert.equal(old.init.signal.aborted, true);
  assert.equal(home.requests.at(-1).body.distinct_id, renewedId);
  next.choose("no");
  const count = home.requests.length;
  home.events.pageshow({ persisted: true });
  home.click({ download: "" });
  assert.equal(home.requests.length, count);
  assert.equal(tab.size, 0);
  storage.clear();
  home.events.pageshow({ persisted: true });
  assert.equal(home.controls.prompt.hidden, false);
});

test("collects only deliberate choices and never sends links, captions or free-form fields", () => {
  const s = site("home", { allow: "yes" });
  s.click({ tab: "0" }, null, true);
  s.click({ tab: "99", story: "unknown", mode: "unknown", secret: "secret" });
  s.click({ tab: "1" });
  s.click({ story: "organize" });
  s.click({ zoom: "secret.png", caption: "private" });
  s.click({ download: "" });
  s.click({ downloadOption: "secret" }, "https://example.com/secret-win-x64-Setup.exe");
  s.click({ downloadOption: "windows_installer" }, "https://example.com/secret");
  assert.deepEqual(
    s.requests.map((r) => r.body.event),
    [
      "site_page_view",
      "site_feature_select",
      "site_story_select",
      "site_image_open",
      "site_download_open",
      "site_download_click",
    ],
  );
  assert.equal(s.requests.at(-1).body.properties.option, "windows_installer");
  assert.doesNotMatch(JSON.stringify(s.requests), /secret|private|example\.com/);
  s.storage.delete(consent);
  s.events.storage({ key: null });
  assert.equal(s.tab.size, 0);
  assert.equal(s.controls.prompt.hidden, false);
  s.click({ tab: "2" });
  assert.equal(s.requests.length, 6);
});

test("release tracking ignores duplicate renders and validates the selected published version", () => {
  const s = site("changelog");
  s.api.release("2.5.0-beta.71");
  s.choose("yes");
  s.api.release("2.5.0-beta.71");
  s.api.release("2.4.0?token=private");
  s.api.release("2.4.0");
  s.click({ mode: "folder" });
  assert.deepEqual(
    s.requests.map((r) => r.body.event),
    ["site_page_view", "site_release_view", "site_release_view", "site_example_switch"],
  );
  assert.equal(s.requests[1].body.properties.channel, "beta");
  assert.equal(s.requests[2].body.properties.channel, "stable");
  assert.doesNotMatch(JSON.stringify(s.requests), /private/);
});

test("Docsify routes have a separate topic allowlist and never send arbitrary route text", () => {
  const s = site("docs", { allow: "yes" });
  s.api.docs("/cn/unknown-private");
  assert.equal(s.requests.length, 0);
  s.api.docs("/cn/");
  s.api.docs("/cn/README.md");
  s.api.docs("/en/features/tools");
  s.api.docs("/en/features/tools?id=secret");
  assert.deepEqual(
    s.requests.map((r) => r.body.event),
    ["site_page_view", "site_docs_view", "site_docs_view"],
  );
  assert.equal(s.requests[1].body.properties.topic, "overview");
  assert.equal(s.requests[2].body.properties.topic, "features/tools");
  assert.equal(s.requests[2].body.properties.lang, "en");
  assert.doesNotMatch(JSON.stringify(s.requests), /secret|private/);
});


test("use-case and compare pages send only allowlisted topic slugs", () => {
  const send = (page, slug) => {
    const requests = [];
    const anchor = { append() {} };
    const document = {
      documentElement: { lang: "zh-CN" },
      body: { dataset: { page, slug }, append() {} },
      querySelector: () => anchor,
      createElement: () => ({ setAttribute() {}, focus() {}, querySelector: () => ({ focus() {} }) }),
      addEventListener() {},
    };
    const window = { addEventListener() {} };
    vm.runInNewContext(source.replace(/const PROJECT_TOKEN = "[^"]*";/, 'const PROJECT_TOKEN = "phc_test";'), {
      window,
      document,
      location: { origin: production, search: "", hash: "" },
      crypto: { randomUUID },
      localStorage: { getItem: () => "yes", setItem() {}, removeItem() {} },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      AbortController,
      fetch: (url, init) => {
        requests.push(JSON.parse(init.body));
        return Promise.reject(Error("offline"));
      },
    });
    window.bakabaseStats.start();
    return requests;
  };
  const ok = send("use-case", "acg");
  assert.equal(ok.length, 1);
  assert.equal(ok[0].properties.page, "use-case");
  assert.equal(ok[0].properties.topic, "acg");

  const bad = send("compare", "secret/../../path");
  assert.equal(bad.length, 1);
  assert.equal(bad[0].properties.topic, undefined);
  assert.doesNotMatch(JSON.stringify(bad), /secret/);
});


test("aligned feature tabs, guide click options and PostHog dashboard catalog stay consistent", () => {
  const s = site("home", { allow: "yes" });
  s.click({ tab: "0" });
  s.click({ tab: "2" });
  s.click({ downloadOption: "first_library_guide" });
  s.click({ downloadOption: "best_practices" });
  assert.equal(s.requests[1].body.properties.feature, "metadata");
  assert.equal(s.requests[2].body.properties.feature, "details");
  assert.equal(s.requests[3].body.properties.option, "first_library_guide");
  assert.equal(s.requests[4].body.properties.option, "best_practices");

  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, "../_automation/posthog-dashboards.json"), "utf8"));
  assert.equal(catalog.surface, "website");
  assert.ok(catalog.dashboards.length >= 1);
  for (const dashboard of catalog.dashboards) {
    for (const insight of dashboard.insights) {
      const q = insight.query.source;
      assert.ok(
        q.properties.some((p) => p.key === "surface" && p.value === "website"),
        dashboard.key + "." + insight.key,
      );
      assert.ok(q.dateRange?.date_from, dashboard.key + "." + insight.key);
    }
  }
});
