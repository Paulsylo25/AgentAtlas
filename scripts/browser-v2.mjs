import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [320, 1366]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const p = await ctx.newPage();
    p.setDefaultTimeout(3500);
    const failures = [];
    p.on("pageerror", (e) => failures.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith("http://127.0.0.1:4173/")) failures.push(r.url());
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    async function check() {
      const w = await p.evaluate(() => document.documentElement.scrollWidth);
      if (w !== width) failures.push([p.url(), w]);
      const result = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      for (const v of result.violations)
        failures.push([v.id, v.nodes[0].target]);
    }
    await p.goto("http://127.0.0.1:4173/AgentAtlas/v2/");
    await p.locator("textarea").waitFor();
    if (width === 1366)
      await p.screenshot({ path: "test-results/v2.png", fullPage: true });
    await check();
    await p.click("nav a[href='#calculator']");
    await p.locator(".assistResult").waitFor();
    assert.match(await p.innerText(".assistResult"), /5,000 Assists/);
    assert.match(await p.innerText(".assistResult"), /40%/);
    assert.equal(
      await p.locator("input[name=input],input[name=output]").count(),
      0,
    );
    await p
      .locator(".meterBox fieldset select")
      .first()
      .selectOption("workflow");
    assert.match(await p.innerText(".assistResult"), /12,500 Assists/);
    await p.getByLabel("Actions per run").fill("21");
    assert.match(await p.innerText(".assistResult"), /87,500 Assists/);
    await click("+ Skill");
    await p
      .locator(".meterBox fieldset")
      .last()
      .locator("select")
      .first()
      .selectOption("call");
    await p.fill("[name=volume]", "100");
    assert.match(await p.innerText(".assistResult"), /17,600 Assists/);
    await check();
    await p.click("nav a[href='#design']");
    await click("HR onboarding");
    await click("HRSD · Onboard a new employee →");
    await p.selectOption("[name=source]", "0");
    assert(await p.isChecked("[name=laptop]"));
    await click("+ Workflow");
    await p.getByLabel("Actions per run").fill("6");
    assert.match(await p.innerText(".assistResult"), /25,000 Assists/);

    await check();
    await click("Build my blueprint →");
    await p.locator(".planFlow").waitFor();
    await check();
    await click("Integrations");
    assert.match(await p.innerText("#workspace"), /Workday/);
    await p.click("nav a[href='#agents']");
    await p.locator("#agents details").first().waitFor();
    await p.click("nav a[href='#workspace']");
    await p.waitForURL("**/#workspace");
    await p.reload();
    assert.match(await p.innerText("#workspace"), /Workday/);
    const [file] = await Promise.all([
      p.waitForEvent("download"),
      click("Download blueprint"),
    ]);
    assert.match(
      fs.readFileSync(await file.path(), "utf8"),
      /laptop catalog request/,
    );
    assert.match(fs.readFileSync(await file.path(), "utf8"), /25,000 Assists/);
    assert.match(
      fs.readFileSync(await file.path(), "utf8"),
      /Ramp up plan generation AI agent/,
    );
    assert.match(
      fs.readFileSync(await file.path(), "utf8"),
      /1,800,000–5,400,000 estimated model tokens/,
    );
    await p.click("nav a[href='#library']");
    assert.match(
      fs.readFileSync(await file.path(), "utf8"),
      /onboarding-ramp-up-plan/,
    );
    await p.locator("#library input[type=checkbox]").check();
    assert.equal(await p.locator(".sourceCards button").count(), 25);
    assert.equal(
      await p.locator("#library a").first().getAttribute("href"),
      "https://www.servicenow.com/ai/use-cases.html",
    );
    await p.locator("#library input[type=search]").fill("interview scheduling");
    await check();
    await click("HRSD · Schedule candidate interviews →");
    await p.waitForSelector("#questions select");
    await p.click("nav a[href='#library']");
    await p.locator("#library input[type=search]").fill("change risk");
    await click("ITSM · Review change risk →");
    await p.waitForSelector("#questions select");
    assert.equal(await p.locator("[name=laptop]").count(), 0);
    await p.click("nav a[href='#design']");
    await click("Voicebot");
    await click("Voice · Service desk voicebot →");
    await p.fill("[name=voiceRate]", "0.05");
    await p.selectOption("[name=fallback]", "callback");
    await check();
    await click("Build my blueprint →");
    await click("Integrations");
    assert.match(await p.innerText("#workspace"), /callback with consent/);
    await click("FinOps");
    assert.match(await p.innerText("#workspace"), /\$100.00/);
    await check();
    await p.click("nav a[href='#design']");
    await click("Create custom use case");
    await p.selectOption("#custom [name=code]", "HRSD");
    for (const [name, value] of Object.entries({
      title: "Laptop readiness",
      action: "Onboard employees",
      input: "Start date",
      test: "Confirm delivery",
      gap: "Match delivery to hire date",
      name: "Delivery coordinator",
    }))
      await p.fill("#custom [name=" + name + "]", value);
    await p.getByLabel(/Ramp up plan generation AI agent/).check();
    await check();
    await click("Continue to planning →");
    await click("Build my blueprint →");
    await click("Agents");
    await p.reload();
    const agentText = await p.innerText("#workspace");
    assert.match(
      agentText,
      /ServiceNow OOTB · Ramp up plan generation AI agent/,
    );
    assert.match(
      agentText,
      /Proposed custom specialist · Delivery coordinator/,
    );
    assert.match(agentText, /Match delivery to hire date/);
    await check();
    console.log(width, failures);
    assert.deepEqual(failures, []);
    await ctx.close();
  }
} finally {
  await browser.close();
}
