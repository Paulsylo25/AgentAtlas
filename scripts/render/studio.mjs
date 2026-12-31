import { featured } from "./featured.mjs";
import { budget } from "../../assets/js/desk-model.mjs";
import { questions } from "../../assets/js/questions.mjs";
import { portfolio } from "./desk.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { expandCatalog } from "../../assets/js/planner.mjs";
const read = (p) => fs.readFileSync(p, "utf8");
export function validateStudio(c) {
  for (const [id, p] of Object.entries(c.cases)) {
    if (p.department) {
      assert(
        p.flow &&
          p.integrationCheck &&
          ["input", "output", "calls"].every(
            (k) =>
              Number.isInteger(p.tokenExample?.[k]) && p.tokenExample[k] > 0,
          ),
        id + " department plan",
      );
    }
    assert(
      p.roles.length === 3 && p.roles.every((r) => Object.hasOwn(c.roles, r)),
      id + " role",
    );
    assert(
      p.links.length && p.links.every((k) => Object.hasOwn(c.links, k)),
      id + " source",
    );
    assert(
      p.units.length && p.units.every(([s, b]) => s && typeof b === "boolean"),
      id + " estimate",
    );
    for (const field of [
      "point",
      "category",
      "title",
      "pattern",
      "connector",
      "tool",
      "why",
      "metric",
      "checks",
      "assumption",
    ])
      assert(typeof p[field] === "string" && p[field].trim(), id + " " + field);
  }
  for (const [, url] of Object.values(c.links))
    assert(/^https:\/\/(www.servicenow.com|help.sap.com)\//.test(url));
  return c;
}
export function studio() {
  const config = JSON.parse(read("config/solutions.json"));
  const platform = JSON.parse(read("config/platforms.json")).servicenow;
  const reset = JSON.parse(read("config/desk.json")).agents.find(
    (a) => a.name === "SAP password reset",
  );
  assert(reset, "Missing SAP password reset budget");
  validateStudio(expandCatalog(config, platform));
  return `<div class="studio" id="studio">
<div class="goalhero"><div class="wrap"><div class="introcopy">
<h1>What do you want to automate?</h1>
<p>Type a task or pick an example. You’ll see what you can reuse, what to build and how it works.</p>
<form id="goalForm" hidden><div class="ask"><label for="intent">Business goal</label><input id="intent" maxlength="240" autocomplete="off" required placeholder="Example: Reset an SAP password"><button>Show my plan <span aria-hidden="true">→</span></button></div>
<div class="suggest"><span>Try an example</span>${["SAP password reset", "Route an incident", "Summarize a handoff", "Find a fix faster", "10 service desk agents"].map((label) => `<button type="button"${label === "SAP password reset" ? ' id="sap-example"' : label === "10 service desk agents" ? ' id="desk-example"' : ""}>${label}</button>`).join("")}</div>
<details id="areaPlans"><summary>Browse plans by area · User Experience, HR and ITSM</summary><div id="areaChoices"></div></details></form>
<noscript><p>Enable JavaScript for interactive mapping. <a href="#discover">Browse ServiceNow capabilities</a> or <a href="#journeys">start learning</a>.</p></noscript>
<p id="unknown" role="status"></p></div>
<div class="starter"><h2>Try a password reset</h2><ol><li>Click “SAP password reset” under the text box.</li><li>Check who manages the password.</li><li>Download the plan to share with your team.</li></ol><a href="#design">Prefer step-by-step questions? Try the guided planner →</a><details class="previewQuestions"><summary>8 questions your plan answers</summary><ol>${questions.map((q) => `<li>${q}</li>`).join("")}</ol></details></div>
<div id="entry" hidden>${["Service request", "Reusable agent", "Technical agent"].map((t) => `<label>${t}<select><option value="">Choose a ${t.toLowerCase()}</option></select></label>`).join("")}</div></div></div>
${featured(config.cases)}
${portfolio()}<div class="wrap" id="result" hidden>
<div class="resulthead"><div><div class="kicker">Your plan</div><h2 id="solutionTitle"></h2></div><button id="exportPlan">↓ &nbsp; Download plan</button></div>
<div class="mapframe">
<div class="assume"><label id="authorityLabel">Password owner <select id="authority"><option value="ecc">SAP ECC · local account</option><option value="sso">Corporate sign-in · SSO</option><option value="unknown">Unknown / other SAP product</option></select></label><span id="assumption"></span></div>
<div id="routeBody"><div id="planAgents"></div><div id="planFlow" class="planFlow"></div><h3>Eight questions answered</h3><div id="planAnswers"></div>
</div></div>
<div class="planbottom" id="planbottom">
<div class="mapframe split"><div class="kicker">Implementation mix</div><div class="numbers"><span id="native"></span><span id="custom"></span></div><div class="mix"><div></div></div>
<p id="math"></p><details><summary>Review scope &amp; adjust estimate</summary><p>Check items available through licensed features and configuration. Unchecked items count as custom work.</p><div id="units"></div><button id="defaults">Restore example</button></details></div>
<div class="mapframe outline"><div class="kicker">Solution blueprint</div><h3 id="planTitle"></h3><p id="planWhy"></p><div id="buildSteps"></div></div>
</div>
<p class="caution">Illustrative architecture · Local keyword matching · No access to your instance. Never enter credentials or personal data.</p>
</div></div>
<script type="module">${read("assets/js/questions.mjs")}
${read("assets/js/sankey.mjs")}
${read("assets/js/planner.mjs")}
const resetBudget=${JSON.stringify({ ...budget(reset, 1), calls: reset.calls })}
const taskBudgets=${JSON.stringify(Object.fromEntries(Object.entries(platform.tasks).map(([k, t]) => [k, t.tokenExample])))}

const catalog=expandCatalog(${JSON.stringify(config).replaceAll("<", "\\u003c")},${JSON.stringify(platform).replaceAll("<", "\\u003c")})
${read("assets/js/studio.js")}</script>`;
}
