import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { load, validate } from "../scripts/validate.mjs";
import { render } from "../scripts/render/pages.mjs";
test("demo stays separate", () => {
  const d = load("tests/fixture");
  validate(d, true);
  assert.throws(() => validate(d));
});
for (const [name, change] of Object.entries({
  missing: (d) => d.guides.pop(),
  empty: (d) => (d.guides[0].summary = " "),
  duplicate: (d) => d.guides.push(d.guides[0]),
  badUrl: (d) => (d.guides[0].sources[0].url = "javascript:void(0)"),
  brokenLink: (d) => (d.guides[0].related[0].guideId = "missing"),
  badSource: (d) => (d.guides[0].sections[0].sourceIds = ["unknown"]),
  extra: (d) => (d.guides[0].unknown = true),
  duplicateStep: (d) => d.journeys[0].steps.push(d.journeys[0].steps[0]),
  invalidDate: (d) => (d.guides[0].reviewedOn = "2026-02-31"),
}))
  test("reject " + name, () => {
    const data = load();
    change(data);
    assert.throws(() => validate(data));
  });
test("malformed JSON identifies file", () => {
  const dir = fs.mkdtempSync("test-data-");
  try {
    fs.mkdirSync(dir + "/cases");
    fs.writeFileSync(dir + "/cases/broken.json", "{");
    assert.throws(() => load(dir), /broken.json/);
  } finally {
    fs.unlinkSync(dir + "/cases/broken.json");
    fs.rmdirSync(dir + "/cases");
    fs.rmdirSync(dir);
  }
});
test("text fields cannot inject HTML", () => {
  const d = load();
  d.guides[0].title = "<script>";
  assert.match(render(validate(d), "/")["index.html"], /&lt;script&gt;/);
});
test("cost and zero-success outcomes", () => {
  const d = validate(load());
  const [cost, count] = d.cases[0].observations.map((o) => o.value);
  const result = (n) =>
    n ? "$" + (cost / n).toFixed(2) : "No successful tasks";
  const page = render(d, "/")["guides/finops/index.html"];
  for (const n of [count, 0]) assert(page.includes(result(n)));
});
test("all anchors resolve and links stay in the project", () => {
  const pages = render(validate(load()), "/AgentAtlas/");
  for (const [path, html] of Object.entries(pages)) {
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith("https:")) continue;
      const u = new URL(href, "https://example.org/AgentAtlas/" + path);
      assert(u.pathname.startsWith("/AgentAtlas/"));
      const target = u.pathname
        .slice("/AgentAtlas/".length)
        .replace(/\/$/, "/");
      if (target.endsWith(".css")) continue;
      const body =
        pages[target.endsWith("/") || !target ? target + "index.html" : target];
      assert(body, href);
      if (u.hash) assert(body.includes('id="' + u.hash.slice(1) + '"'));
    }
  }
});
