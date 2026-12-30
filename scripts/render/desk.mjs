import fs from "node:fs";
import { readDesk } from "../../assets/js/desk-model.mjs";
const read = (p) => fs.readFileSync(p, "utf8");
export function portfolio() {
  const data = JSON.parse(read("config/desk.json"));
  if (
    readDesk(data).length !== 10 ||
    Object.values(data.sources).some(
      (s) => !s.startsWith("https://www.servicenow.com/docs/"),
    )
  )
    throw Error("Check service desk catalog");
  return `<section id="desk" hidden class="wrap">
<section id="explore">
<h2>What can you reuse?</h2>
<p>Pick a request on the left. The middle shows tasks that different requests share. The right shows the agent that finishes the job. Select a shared task to see who else uses it.</p><div id="atlasSearch" hidden><input type="search" id="query" aria-label="Search the portfolio" placeholder="Search agents, tools, patterns…"><div id="matches" hidden></div></div>
<div class="explorebar"><div><button id="diagramMode" aria-pressed="true">Flow map</button><button id="matrixMode" aria-pressed="false">Matrix</button></div><div><a class="guideLink" href="#colors">Color guide</a><button id="clearPath">Clear selection</button></div></div>
<div class="stage">
<div id="riverScroll"><div class="riverCanvas"><div class="riverLabels"><span>Service requests</span><span>Reusable agents</span><span>Technical agents</span></div><div id="river"></div></div></div>
<div id="insight" aria-live="polite"></div></div>
<div id="coverage" hidden></div>
<p class="deskNote">Each line connects a request to a shared task. More lines mean more opportunities to reuse the same work.</p></section>
<div class="deskheading" id="architecture"><div><div class="kicker">Architecture workspace &nbsp; / &nbsp; ServiceNow</div><h2>Zero-touch service desk</h2></div>
<button id="deskExport">↓ &nbsp; Export blueprint</button></div>
<div class="desklayout">
<div class="directory"><h3>Agent portfolio <span id="qty"></span></h3><div id="agents"></div></div>
<div class="workspace"><div class="views">${["Blueprint", "End-to-end flow", "Token planner", "AI Control Tower"].map((v) => `<button>${v}</button>`).join("")}</div>
<div class="deskcontent"><div id="deskPanel"></div></div></div>
</div>
<p class="deskNote">Planning examples only. Reuse roles where available. Confirm installed features, policy, licenses and interfaces before building. No live actions.</p>
</section>
<script type="module">${read("assets/js/questions.mjs")}
${read("assets/js/desk-model.mjs")}

const deskData=${JSON.stringify(data).replaceAll("<", "\\u003c")}
${read("assets/js/desk.js")}
${read("assets/js/explore.js")}</script>`;
}
