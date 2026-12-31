import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const home = "https://paulsylo25.github.io/AgentAtlas/";
  const api = "https://counterapi.com/api/paulsylo25.github.io/view/agentatlas";
  const calls = [];
  let value = 1234;
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = req.url();
    if (req.isNavigationRequest())
      return route.fulfill({
        contentType: "text/html",
        body: fs.readFileSync(
          url.startsWith(home + "v2/")
            ? "dist/v2/index.html"
            : "dist/index.html",
        ),
      });
    if (url.startsWith(api)) {
      calls.push([url, req.headers().referer, req.headers().cookie]);
      return route.fulfill({
        headers: { "access-control-allow-origin": "*" },
        json: { value },
      });
    }
    return route.abort();
  });
  for (const url of [home, home + "v2/#design", home + "v2/", home]) {
    await page.goto(url);
    await page
      .locator("#visitTotal strong", { hasText: "1,234" })
      .waitFor({ timeout: 3000 });
  }
  assert.deepEqual(
    calls,
    [api, ...Array(3).fill(api + "?readOnly=true")].map((url) => [
      url,
      undefined,
      undefined,
    ]),
  );
  value = "<img src=x>";
  await page.reload();
  await page.waitForLoadState("networkidle");
  assert.equal(await page.innerText("#visitTotal strong"), "Unavailable");
  await page.goto("https://example.org/AgentAtlas/");
  assert.equal(await page.locator("#visitTotal").isVisible(), false);
  assert.equal(calls.length, 5);
  console.log(
    "Shared visit count, repeat reads, privacy, invalid response and fork isolation passed",
  );
} finally {
  await browser.close();
}
