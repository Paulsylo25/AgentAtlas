import { portfolio } from "./desk.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { expandCatalog } from "../../assets/js/planner.mjs";
const read = (p) => fs.readFileSync(p, "utf8");
export function validateStudio(c) {
  for (const [id, p] of Object.entries(c.cases)) {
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
  validateStudio(expandCatalog(config, platform));
  const lines = [
    ["var(--aa-ink)", "M10 144H30"],
    [
      "var(--aa-teal)",
      "M30 144 C42 144 38 48 50 48 M30 144H50 M30 144 C42 144 38 240 50 240",
    ],
    [
      "var(--aa-teal)",
      "M50 48 C62 48 58 144 70 144 M50 144H70 M50 240 C62 240 58 144 70 144",
    ],
    ["var(--aa-blue)", "M70 144H90"],
  ];
  return `<div class="studio" id="studio">
<div class="goalhero"><div class="wrap"><div class="introcopy">
<h1>Explore the agents behind a zero-touch service desk</h1>
<p>Start with a service request. Trace the shared capabilities, see which technical agent handles it and inspect the integration it needs.</p>
<form id="goalForm" hidden><div class="ask"><label for="intent">Business goal</label><input id="intent" maxlength="240" autocomplete="off" required value="Create 10 agents for a zero-touch service desk"><button>Map solution <span aria-hidden="true">→</span></button></div>
<div class="suggest"><span>Try a goal</span>${["SAP password reset", "Route an incident", "Summarize a handoff", "Find a fix faster", "10 service desk agents"].map((label) => `<button type="button">${label}</button>`).join("")}</div></form>
<noscript><p>Enable JavaScript for interactive mapping. <a href="#discover">Browse ServiceNow capabilities</a> or <a href="#journeys">start learning</a>.</p></noscript>
<p id="unknown" role="status"></p></div>
<div id="entry" hidden>${["Service request", "Reusable agent", "Technical agent"].map((t) => `<label>${t}<select><option value="">Choose a ${t.toLowerCase()}</option></select></label>`).join("")}</div></div></div>
${portfolio()}<div class="wrap" id="result" hidden>
<div class="resulthead"><div><div class="kicker">Solution map</div><h2 id="solutionTitle"></h2></div><button id="exportPlan">↓ &nbsp; Download blueprint</button></div>
<div class="mapframe">
<div class="assume"><label id="authorityLabel">Password owner <select id="authority"><option value="ecc">SAP ECC · local account</option><option value="sso">Corporate sign-in · SSO</option><option value="unknown">Unknown / other SAP product</option></select></label><span id="assumption"></span></div>
<div id="routeBody">
<div class="flowgrid">
<svg viewBox="0 0 100 288" preserveAspectRatio="none" aria-hidden="true">${lines.map(([color, d]) => `<path d="${d}" stroke="${color}" stroke-opacity=".24" stroke-width="11" vector-effect="non-scaling-stroke" fill="none"/>`).join("")}</svg>
${["Category", "Pattern", "Reusable agents", "Technical agent", "Integration"].map((name, i) => `<div class="lane"><div class="lanehead">0${i + 1} &nbsp; ${name}</div><div class="cards"></div></div>`).join("")}
</div>
<div class="inspector" aria-live="polite"><b id="partTitle"></b><span id="partDetail"></span></div>
</div></div>
<div class="planbottom" id="planbottom">
<div class="mapframe split"><div class="kicker">Implementation mix</div><div class="numbers"><span id="native"></span><span id="custom"></span></div><div class="mix"><div></div></div>
<p id="math"></p><details><summary>Review scope &amp; adjust estimate</summary><p>Check items available through licensed features and configuration. Unchecked items count as custom work.</p><div id="units"></div><button id="defaults">Restore example</button></details></div>
<div class="mapframe outline"><div class="kicker">Solution blueprint</div><h3 id="planTitle"></h3><p id="planWhy"></p><div id="buildSteps"></div></div>
</div>
<p class="caution">Illustrative architecture · Local keyword matching · No access to your instance. Never enter credentials or personal data.</p>
</div></div>
<script type="module">${read("assets/js/planner.mjs")}
const catalog=expandCatalog(${JSON.stringify(config).replaceAll("<", "\\u003c")},${JSON.stringify(platform).replaceAll("<", "\\u003c")})
${read("assets/js/studio.js")}</script>`;
}
