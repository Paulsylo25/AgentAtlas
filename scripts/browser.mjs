import { chromium, firefox, webkit } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
const engine = process.argv[2] || "chrome";
assert(["chrome", "firefox", "webkit", "msedge"].includes(engine));
const browser =
  engine === "firefox"
    ? await firefox.launch()
    : engine === "webkit"
      ? await webkit.launch()
      : await chromium.launch({ channel: engine });
const base = "http://127.0.0.1:4173/AgentAtlas/";
try {
  for (const width of [320, 1366]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base);
    await page.locator(".welcomeCelebration canvas").waitFor();
    await page
      .locator(".welcomeCelebration")
      .waitFor({ state: "detached", timeout: 5000 });
    await page.reload();
    assert.equal(await page.locator(".welcomeCelebration").count(), 0);
    const reduced = await browser.newPage({ reducedMotion: "reduce" });
    await reduced.goto(base + "#how-to");
    await reduced.locator(".welcomeCelebration strong").waitFor();
    assert.equal(
      await reduced.locator(".welcomeCelebration canvas").count(),
      0,
    );
    await reduced.keyboard.press("Escape");
    assert.equal(await reduced.locator(".welcomeCelebration").count(), 0);
    await reduced.close();
    if (width === 1366 && engine === "chrome")
      await page.screenshot({ path: "test-results/home.png", fullPage: true });
    page.setDefaultTimeout(6000);
    if (width === 1366 && engine === "chrome")
      await page
        .locator("#studio")
        .screenshot({ path: "test-results/solution.png" });
    for (const id of ["desk", "journeys", "discover", "progress", "design"])
      assert(await page.locator("#" + id).isHidden());
    for (const id of ["discover", "journeys", "explore"]) {
      await page.locator('nav a[href$="#' + id + '"]').click();
      await page.locator("#" + id).waitFor();
    }
    await page.locator('nav a[href$="#studio"]').click();
    const cards = page.locator(".featured button");
    assert.equal(await cards.count(), 3);
    for (const card of await cards.all()) {
      await card.click();
      await page.locator("#result").waitFor();
      assert(
        (await card.textContent()).includes(
          await page.locator("#solutionTitle").textContent(),
        ),
      );
      assert(await card.isHidden());
      await page.locator('nav a[href$="#studio"]').click();
    }
    await page.locator("#areaPlans summary").click();
    const areaPlans = page.locator("#areaChoices button");
    assert.equal(await areaPlans.count(), 6);
    for (const plan of await areaPlans.all()) {
      await plan.click();
      assert.equal(
        await page.locator("#solutionTitle").textContent(),
        await plan.textContent(),
      );
      assert.equal(await page.locator("#planAnswers dd").count(), 8);
      assert.equal(await page.locator("#planFlow path").count(), 3);
      const roles = await page.locator("#planAgents strong").allTextContents();
      assert.equal(roles.length, 4);
      assert.deepEqual(
        roles,
        await page
          .locator(
            "#planFlow .lane:nth-last-child(3) button span, #planFlow .lane:nth-last-child(2) button span",
          )
          .allTextContents(),
      );
      assert(
        (await page.locator("#planAnswers dd").nth(6).textContent()).includes(
          "tokens",
        ),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.locator("#areaPlans summary").click();
    await page.locator(".suggest button").first().click();
    await page.locator("#result").waitFor();
    await page.locator('nav a[href$="#studio"]').click();
    await page.locator(".starter").waitFor();
    await page.locator('nav a[href$="#explore"]').click();
    await page.locator("#river").waitFor();
    assert.equal(await page.locator("#agents button").count(), 10);
    assert.equal(await page.locator("#river path").count(), 60);
    await page
      .locator("#entry select")
      .nth(1)
      .selectOption({ label: "Identity verifier" });
    assert(
      (await page.locator("#insight").textContent()).includes(
        "Identity verifier",
      ),
    );
    await page.locator("#clearPath").click();
    await page.locator("#matrixMode").click();
    assert.equal(await page.locator("#coverage tr").count(), 11);
    await page.locator("#coverage button").nth(1).click();
    assert((await page.locator(".casehead").textContent()).includes("VPN"));
    await page.locator("#query").fill("SAP");
    await page.locator("#matches button").first().click();
    assert((await page.locator("#insight").textContent()).includes("SAP ECC"));
    await page.locator("#clearPath").click();
    if (width === 1366 && engine === "chrome") {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: "test-results/explore.png" });
    }
    if (engine === "chrome" && width === 1366) {
      const [example] = await Promise.all([
        page.waitForEvent("download"),
        page.locator("#deskExport").click(),
      ]);
      await example.saveAs("test-results/service-desk-blueprint.md");
    }
    for (const item of await page.locator("#agents button").all()) {
      await item.click();
      assert.equal(await page.locator("#deskPanel .answers dd").count(), 8);
      assert.equal(await page.locator(".deskgraph button").count(), 5);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.locator("#desk .views button").nth(1).click();
    assert.equal(await page.locator(".steps li").count(), 6);
    await page.locator(".modes button").last().click();
    assert(
      (await page.locator(".steps").textContent()).includes("Human review"),
    );
    await page.locator("#desk .views button").nth(2).click();
    await page.locator("#desk input[type=number]").fill("2000");
    await page.locator("#desk .views button").nth(3).click();
    await page.locator("#desk input[type=checkbox]").first().check();
    const [portfolio] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#deskExport").click(),
    ]);
    const contents = (await import("node:fs")).readFileSync(
      await portfolio.path(),
      "utf8",
    );
    assert(
      contents.includes("2000 requests/month") &&
        contents.includes("[x] Prepare intake") &&
        contents.includes("## 10."),
    );
    await page.locator(".suggest button").first().click();
    assert.equal(await page.locator("#planAnswers dd").count(), 8);
    assert(
      (await page.locator("#planAnswers dd").nth(6).textContent()).includes(
        "3,200",
      ),
    );
    assert.equal(await page.locator("#native").textContent(), "67% native");
    await page
      .locator("#intent")
      .fill("I need to build an SAP Password reset agent");
    await page.locator("#intent").press("Enter");
    const flow = page.locator("#planFlow");
    assert.equal(await flow.locator("path").count(), 3);
    await flow.locator(".lane").nth(2).locator("button").nth(1).press("Enter");
    assert.equal(await flow.locator(".mutedPath").count(), 2);
    assert.equal(await flow.locator('path[opacity=".68"]').count(), 1);
    if (width === 1366)
      await flow.screenshot({ path: "test-results/sankey.png" });
    await flow.locator(".flowTitle button").click();
    assert.equal(await flow.locator(".mutedPath").count(), 0);
    await flow.locator(".cards button").last().click();
    assert(
      (await page.locator("#partDetail").textContent()).includes(
        "Integration Hub",
      ),
    );
    await page.locator(".split summary").click();
    await page.locator("#units input").first().uncheck();
    assert.equal(await page.locator("#native").textContent(), "50% native");
    const [plan] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#exportPlan").click(),
    ]);
    const body = (await import("node:fs")).readFileSync(
      await plan.path(),
      "utf8",
    );
    assert(body.includes("50% custom") && body.includes("SAP ECC RFC Spoke"));
    for (const answer of await page
      .locator("#planAnswers dd")
      .allTextContents())
      assert(body.includes(answer));
    await page.locator("#authority").selectOption("sso");
    assert(
      (await page.locator("#planAnswers dd").nth(6).textContent()).includes(
        "zero model tokens",
      ),
    );
    assert.equal(
      await page.locator("#planTitle").textContent(),
      "Identity recovery router",
    );
    await page.locator("#authority").selectOption("unknown");
    assert(await page.locator("#planbottom").isHidden());
    await page.locator("#intent").fill("unknown idea");
    await page.locator("#intent").press("Enter");
    assert(await page.locator("#result").isHidden());
    await page.locator(".suggest button").first().click();
    assert(await page.locator("#result").isVisible());

    await page.locator('nav a[href$="#design"]').click();
    await page
      .locator("#brief [name=story]")
      .fill("Help analysts find a verified fix for recurring VPN issues.");
    await page.locator("#next").click();
    await page.locator("#brief [value=ticket]").check();
    await page.locator("#brief [value=articles]").check();
    await page.locator("#next").click();
    await page.locator("#brief [name=volume]").fill("500");
    await page.locator("#brief [name=minutes]").fill("4");
    await page.locator("#next").click();
    assert.equal(await page.locator("#report .flowgrid path").count(), 2);
    assert.equal(await page.locator("#report .answers dd").count(), 8);
    assert(
      (await page.locator("#report .answers dd").nth(6).textContent()).includes(
        "1,025,000",
      ),
    );
    assert.equal(await page.locator("#report b").count(), 0);
    assert(
      (await page.locator("#report").textContent()).includes(
        "33.3 gross hours",
      ),
    );
    if (engine === "chrome" && width === 1366)
      await page
        .locator("#blueprint")
        .screenshot({ path: "test-results/blueprint.png" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator("#report summary").nth(6).click();
    assert(await page.locator("#report details[open] p").isVisible());
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#save").click(),
    ]);
    assert.equal(file.suggestedFilename(), "AgentAtlas-blueprint.txt");
    assert(
      (await import("node:fs"))
        .readFileSync(await file.path(), "utf8")
        .includes("https://www.servicenow.com/docs/"),
    );
    await page.locator("#edit").click();
    await page.locator("#brief [name=task]").selectOption("assign");
    await page.locator("#next").click();
    await page.locator("#next").click();
    await page.locator("#next").click();
    assert(await page.locator("#report .blocked").isVisible());
    await page.locator('nav a[href$="#feedback"]').click();
    await page
      .locator('nav a[href$="#feedback"] + a[href$="#creator"]')
      .click();
    await page.locator("#creator .creatorName").waitFor();
    assert(await page.locator("#feedback").isHidden());
    await page.reload();
    await page.locator("#creator [lang=ta]").waitFor();
    await page.locator(".creatorPhoto").evaluate((img) => img.decode());
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator('nav a[href$="#feedback"]').click();
    const how = page.locator('nav a[href$="#creator"] + a[href$="#how-to"]');
    await how.click();
    await page.locator("#how-to").waitFor();
    await page.reload();
    await page.locator("#how-to").waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    for (const [hash, selector] of [
      ["sap-example", "#planFlow"],
      ["desk-example", "#river"],
      ["design", "#design"],
    ]) {
      await page.locator('#how-to a[href="#' + hash + '"]').click();
      await page.locator(selector).waitFor();
      await page.goBack();
      await page.locator("#how-to").waitFor();
    }
    await page.locator('nav a[href$="#feedback"]').click();
    await page.locator("#feedback summary").click();
    await page.locator("#comments textarea").fill("Example feedback");
    const [feedback] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#comments button").click(),
    ]);
    assert.equal(feedback.suggestedFilename(), "AgentAtlas-feedback.txt");
    await page.locator('nav a[href$="#journeys"]').click();
    await page.reload();
    const map = page.locator("#recommendations");
    const visible = map.locator(".decision:visible");
    for (const [profile, names] of [
      [
        "basic",
        [
          "Human-assisted drafting",
          "Manual review required",
          "Batch reconciliation",
        ],
      ],
      ["connected", ["Bounded lookup", "Paired evaluation", "Trace analysis"]],
    ]) {
      await map.locator("[name=profiles]").selectOption(profile);
      for (const [i, id] of ["design", "release", "operate"].entries()) {
        await map.locator("[name=goals]").selectOption(id);
        assert.equal(await visible.count(), 1);
        assert((await visible.textContent()).includes(names[i]));
        if (names[i].startsWith("Manual")) continue;
        assert.equal(await visible.locator("summary").count(), 7);
        const tool = visible.locator("summary").nth(2);
        await tool.press("Enter");
        assert(await visible.locator("details[open] a").isVisible());
        await tool.press("Enter");
      }
    }
    await map.locator("[name=goals]").selectOption("design");
    if (width === 1366 && engine === "chrome")
      await map.screenshot({ path: "test-results/explorer.png" });
    const links = await page
      .locator("main .card, main .list a")
      .evaluateAll((nodes) => nodes.map((a) => a.href));
    for (const url of [base, ...links]) {
      assert.equal((await page.goto(url)).status(), 200);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        url,
      );
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      for (const v of result.violations)
        errors.push([url, v.id, v.nodes[0].target]);
    }
    await page.goto(base + "guides/architecture/");
    const count = page.locator("#progress .count");
    await page.locator("[data-mark]").click();
    assert.equal(await count.textContent(), "1 of 9 complete");
    await page.reload();
    assert.equal(await count.textContent(), "1 of 9 complete");
    await page.locator("#progress a").click();
    assert(page.url().endsWith("/patterns/"));
    await page.locator("#progress input").check();
    const tab = await ctx.newPage();
    await tab.goto(base);
    assert.equal(
      await tab.locator("#progress .count").textContent(),
      "1 of 9 complete",
    );
    await tab.close();
    await page.locator("[data-mark]").click();
    await page.locator("[data-mark]").click();
    assert.equal(await count.textContent(), "1 of 9 complete");
    page.once("dialog", (dialog) => dialog.accept());
    await page.locator("#progress button").click();
    await page.reload();
    assert.equal(await count.textContent(), "0 of 9 complete");
    await page.goto(base + "guides/agentops/");
    await page.locator("[data-mark]").click();
    await page.goto(base + "#journeys");
    await page.locator("#progress a").click();
    assert(page.url().endsWith("/finops/"));
    for (const id of (
      await page.locator("#progress").getAttribute("data-ids")
    ).split(" ")) {
      if (id === "agentops") continue;
      await page.goto(base + "guides/" + id + "/");
      await page.locator("[data-mark]").click();
    }
    assert(await page.locator(".all-done").isVisible());
    assert(await page.locator("#progress a").isHidden());
    console.log(browser.version(), width, links.length + 1, "pages", errors);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
} finally {
  await browser.close();
}
for (const mount of [base, new URL("/", base).href]) {
  const pending = new Set([mount]);
  for (const url of pending) {
    const response = await fetch(url);
    assert.equal(response.status, 200, url);
    const html = await response.text();
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith("https:")) continue;
      const resolved = new URL(href, url);
      resolved.hash = "";
      assert(resolved.href.startsWith(mount));
      pending.add(resolved.href);
    }
  }
  console.log(mount, pending.size, "resources");
}
assert.equal((await fetch(base + "guides/unknown/")).status, 404);
