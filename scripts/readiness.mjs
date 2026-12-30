import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import fs from "node:fs";
import { load, validate } from "./validate.mjs";
const { journeys } = validate(load());
const base = "http://127.0.0.1:4173/AgentAtlas/";
const browser = await chromium.launch({ channel: "chrome" });
const issues = new Set();
const reports = [];
async function context(options) {
  const ctx = await browser.newContext(options);
  ctx.on("request", (r) => {
    if (!r.url().startsWith(base) || r.method() !== "GET") issues.add(r.url());
  });
  ctx.on("page", (p) => {
    p.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("404"))
        issues.add(msg.text());
    });
    p.on("pageerror", (e) => issues.add(e.message));
  });
  return ctx;
}
try {
  const ctx = await context({ javaScriptEnabled: false });
  const p = await ctx.newPage();
  p.setDefaultTimeout(4000);
  for (const j of journeys) {
    await p.goto(base);
    await p.keyboard.press("Tab");
    assert(await p.locator(".skip:focus").count());
    await p.keyboard.press("Enter");
    await p.keyboard.press("Tab");
    assert(await p.locator("#studio noscript a:focus").count());
    await p.locator('a.card[href="journeys/' + j.id + '/"]').click();
    await p.locator("article a.row").first().click();
    for (const [i, s] of j.steps.entries()) {
      assert.equal(p.url(), base + "guides/" + s.guideId + "/");
      await p.reload();
      assert(await p.locator("h1").isVisible());
      await p
        .getByRole("link", {
          name: i === j.steps.length - 1 ? /Return to checklist/ : /^Next/,
        })
        .click();
    }
    assert.equal(p.url(), base + "journeys/" + j.id + "/#checklist");
  }
  await p.goto(base + "missing/nested/");
  await p.locator("article a").first().click();
  assert.equal(p.url(), base);
  await ctx.close();
  console.log("No-script paths, keyboard entry, refresh and 404 passed");
  const paths = JSON.parse(fs.readFileSync("dist/manifest.json"))
    .filter((x) => x.endsWith("index.html"))
    .map((x) => x.replace(/index.html$/, ""));
  for (const width of [375, 760, 1024]) {
    const ctx = await context({ viewport: { width, height: 812 } });
    const page = await ctx.newPage();
    for (const path of paths) {
      await page.goto(base + path);
      await page.evaluate(
        () => (document.documentElement.style.fontSize = "200%"),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " " + width,
      );
    }
    await ctx.close();
  }
  console.log("200% root text reflow checks passed");
  for (const path of paths) {
    const times = [],
      sizes = [];
    for (let run = 0; run < 3; run++) {
      const ctx = await context({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: 200000,
        uploadThroughput: 93750,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.addInitScript(() =>
        new PerformanceObserver((list) => {
          window.paint = list.getEntries().at(-1).startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true }),
      );
      await page.goto(base + path);
      await page.waitForFunction(() => window.paint > 0, null, {
        timeout: 5000,
      });
      await page.waitForTimeout(350);
      const [time, size] = await page.evaluate(() => [
        window.paint,
        performance.getEntriesByType("navigation")[0].transferSize +
          performance
            .getEntriesByType("resource")
            .reduce((n, r) => n + r.transferSize, 0),
      ]);
      times.push(time);
      sizes.push(size);
      await ctx.close();
    }
    const row = {
      path: path || "/",
      times,
      median: [...times].sort((a, b) => a - b)[1],
      bytes: Math.max(...sizes),
    };
    reports.push(row);
    console.log(row.path, row.median, row.bytes);
  }
  fs.mkdirSync("test-results", { recursive: true });
  fs.writeFileSync("test-results/perf.json", JSON.stringify(reports, null, 2));
  assert.deepEqual([...issues], []);
  assert(
    reports.every((r) => r.median <= 2500 && r.bytes > 0 && r.bytes <= 256000),
  );
} finally {
  await browser.close();
}
