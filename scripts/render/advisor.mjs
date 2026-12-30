import fs from "node:fs";
import assert from "node:assert/strict";
export function validatePlatforms(catalog) {
  const p = catalog.servicenow;
  assert(
    p && Object.keys(catalog).length === 1,
    "Register a reviewed rules adapter for each platform",
  );
  for (const [id, s] of Object.entries(p.sources)) {
    assert(
      /^[a-z]+$/.test(id) &&
        s.name &&
        s.description &&
        s.url.startsWith("https://www.servicenow.com/docs/"),
      id,
    );
  }
  for (const key of [
    "control",
    "usage",
    "flow",
    "hub",
    "cmdb",
    "studio",
    "skills",
  ])
    assert(p.sources[key], key);
  for (const [id, t] of Object.entries(p.tasks)) {
    assert(
      ["input", "output", "calls"].every(
        (k) => Number.isInteger(t.tokenExample?.[k]) && t.tokenExample[k] > 0,
      ),
      id + " token example",
    );
    assert(
      /^[a-z]+$/.test(id) &&
        ["name", "example", "pattern", "role", "prompt", "test", "tip"].every(
          (k) => typeof t[k] === "string" && t[k].trim(),
        ),
      id,
    );
    assert(
      t.inputs.length && t.inputs.every((k) => Object.hasOwn(p.inputs, k)),
      id + " inputs",
    );
    assert(
      t.sources.length && t.sources.every((k) => Object.hasOwn(p.sources, k)),
      id + " sources",
    );
  }
  assert(p.tasks.search && p.tasks.assign);
  return p;
}
const read = (path) => fs.readFileSync(path, "utf8");
export function advisor(e) {
  const p = validatePlatforms(JSON.parse(read("config/platforms.json")));
  const client =
    read("assets/js/sankey.mjs") +
    "\n" +
    read("assets/js/questions.mjs") +
    "\n" +
    read("assets/js/decision.mjs") +
    "\n" +
    read("assets/js/advisor.js");
  const options = (obj) =>
    Object.entries(obj)
      .map(([k, v]) => `<option value="${e(k)}">${e(v.name)}</option>`)
      .join("");
  return `<section id="design" class="wrap advisor">
<div class="adIntro"><strong>Design · ServiceNow ITSM</strong><h2>What would you like to improve?</h2><p>Choose the closest task. Your answers shape a draft blueprint that you can download and discuss with your team.</p></div>
<noscript>Enable JavaScript to generate a blueprint. The capability library and learning paths below work without it.</noscript>
<form id="brief" hidden autocomplete="off">
<div class="wizard">
<output id="stage"></output>
<fieldset><legend>Choose a service desk task</legend>
<p>${e(p.name)} · ${e(p.product)} · ${e(p.process)}</p>
<label>Business goal<select name="task">${options(p.tasks)}</select></label>
<p id="example"></p>
<label>Describe your use case (optional)<textarea name="story" maxlength="800" rows="3" placeholder="Use a fictional example. Leave out customer details."></textarea></label>
<small>Only your selections drive the recommendation. Notes go into your local download. Nothing is sent to ServiceNow.</small>
</fieldset>
<fieldset hidden><legend>Which records can your team use?</legend>
<p>Select only sources your team is authorized to read.</p>
${Object.entries(p.inputs)
  .map(
    ([k, v]) =>
      `<label class="check"><input type="checkbox" name="data" value="${e(k)}"> ${e(v)}</label>`,
  )
  .join("")}
<label class="check"><input type="checkbox" name="external"> We also need data from an external system</label>
<label class="check"><input type="checkbox" name="custom"> A standard feature has a known gap</label>
</fieldset>
<fieldset hidden><legend>Set the review process</legend>
<label>Level of assistance<select name="mode"><option value="assist">Suggest a next step</option><option value="draft">Prepare a draft for review</option></select></label>
<label class="check"><input name="approval" type="checkbox" checked> An analyst can review each result</label>
<p>Optional time estimate</p>
<label>Tickets per month<input name="volume" type="number" min="0" max="10000000" placeholder="Example 500"></label>
<label>Estimated minutes saved per ticket<input name="minutes" type="number" min="0" max="1440" step="0.1" placeholder="Example 4"></label>
</fieldset>
<div class="actions"><button type="button" id="back">Back</button><button class="primary" type="submit" id="next">Continue</button></div>
</div>
</form>
<div id="blueprint" hidden><h2 tabindex="-1">Your solution blueprint</h2><div id="report"></div>
<div class="actions"><button id="edit">Edit answers</button><button class="primary" id="save">Download blueprint (.txt)</button></div></div>
</section>
<section class="wrap advisor" id="discover"><strong>Discover · Platform library</strong><h2>Explore ServiceNow capabilities</h2>
<p>Open a capability to see where it fits and check the official documentation. Product names vary by release, including Now Assist and ServiceNow Otto. Check availability with your administrator.</p>
<small>Independent guidance · Sources checked ${e(p.reviewed)} · No connection to your instance</small>
<div class="library">${Object.values(p.sources)
    .map(
      (s) =>
        `<details><summary>${e(s.name)}</summary><p>${e(s.description)}</p><a href="${e(s.url)}">ServiceNow documentation ↗</a></details>`,
    )
    .join("")}</div></section>
<section class="wrap advisor" id="feedback"><h2>Help improve AgentAtlas</h2>
<details><summary>Prepare feedback</summary><p>Use fictional examples only. Download your feedback and share it privately with your team, or manually post a public issue.</p>
<form hidden id="comments"><label>Topic<select name="topic"><option>Usability</option><option>Missing ServiceNow capability</option><option>New use case</option><option>Correction</option><option>Feature request</option></select></label>
<label>How helpful was the recommendation?<select name="rating"><option>Not rated</option><option>Helpful</option><option>Partly helpful</option><option>Not helpful</option></select></label>
<label>What would you change?<textarea name="comment" required maxlength="1500"></textarea></label><button class="primary">Download feedback (.txt)</button></form>
<a href="https://github.com/Paulsylo25/AgentAtlas/issues/new">Open a public GitHub issue ↗</a></details></section>
<script type="module">const platform=${JSON.stringify(p).replaceAll("<", "\\u003c")};\n${client}</script>`;
}
