import { visitFooter } from "./visits.mjs";
import { exampleArt } from "./featured.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { tokens } from "./colors.mjs";
import { catalogRows } from "../../assets/js/architecture.mjs";
const read = (p) => fs.readFileSync(p, "utf8");
export function validateArchitecture(data) {
  const ids = new Set();
  const valid = (s) => typeof s === "string" && s.trim().length > 0;
  assert(Object.keys(data.domains).length);
  for (const [code, d] of Object.entries(data.domains)) {
    assert(
      /^[A-Za-z]+$/.test(code) &&
        d.cases.length &&
        [d.name, d.owner, d.question].every(valid),
    );
    assert(
      /^https:\/\/www\.servicenow\.com\/products\/[a-z-]+\.html$/.test(d.url) ||
        (code === "Voice" &&
          d.url ===
            "https://www.servicenow.com/docs/r/intelligent-experiences/deploy-ai-agents-for-voice.html"),
    );
    assert(
      d.options.length === 2 &&
        d.options.every((o) => o.length === 2 && o.every(valid)),
    );
  }
  for (const [label, ...roles] of Object.values(data.patterns)) {
    assert(
      valid(label) &&
        roles.length === 3 &&
        new Set(roles).size === 3 &&
        roles.every(
          (k) =>
            Object.hasOwn(data.roles, k) &&
            data.roles[k].length === 2 &&
            data.roles[k].every(valid),
        ),
    );
  }
  for (const c of catalogRows(data)) {
    assert(
      /^[a-z]+$/.test(c.id) &&
        !ids.has(c.id) &&
        Array.isArray(c.aliases) &&
        c.aliases.length,
    );
    ids.add(c.id);
    assert(valid(c.specialist) && Object.hasOwn(data.patterns, c.pattern));
    if (c.discovery)
      assert(
        valid(c.discovery.question) &&
          c.discovery.options.length === 2 &&
          c.discovery.options.every((o) => o.length === 2 && o.every(valid)),
      );
    assert(
      [c.title, c.capability, c.input, c.action, c.test, ...c.aliases].every(
        valid,
      ),
      c.id,
    );
  }
  const library = data.library;
  assert(library.url === "https://www.servicenow.com/ai/use-cases.html");
  assert(
    library.index ===
      "https://www.servicenow.com/docs/r/intelligent-experiences/sn-aia-use-cases-list.html",
  );
  assert(/^\d{4}-\d{2}-\d{2}$/.test(library.reviewed));
  for (const [id, ref] of Object.entries(library.references)) {
    assert(
      ids.has(id) &&
        valid(ref.title) &&
        /^https:\/\/www\.servicenow\.com\/docs\/[A-Za-z0-9?&:._=~%-]+$/.test(
          ref.url,
        ),
      id + " invalid ServiceNow reference",
    );
  }
  for (const [id, agent] of Object.entries(data.packaged)) {
    assert(
      id === agent.name &&
        valid(agent.purpose) &&
        agent.keywords.length &&
        agent.keywords.every(valid),
    );
    assert(
      Object.hasOwn(data.domains, agent.code) &&
        agent.workflows.length &&
        agent.workflows.every((w) =>
          data.domains[agent.code].cases.some((c) => c.id === w),
        ),
    );
    assert(
      data.agentSources[agent.code]?.startsWith(
        "https://www.servicenow.com/docs/r/zurich/",
      ),
    );
  }
  return data;
}
export function renderV2() {
  const data = validateArchitecture(
    JSON.parse(read("config/architecture.json")),
  );
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AgentAtlas V2 · ServiceNow solution designer</title><style>${tokens}\n${read("assets/css/v2.css")}${read("assets/css/welcome.css")}</style></head>
<body class="v2"><header><nav><a href="#design" class="wordmark"><span>AgentAtlas <small>V2</small><span class="tagline">Aatruppadai</span></span></a><a href="#design">Design solution</a><a href="#library">Use cases</a><a href="#agents">Agents</a><a href="#platform">Capabilities</a><a href="#calculator">Tokenomics</a><a href="#workspace">My blueprint</a><a href="#creator">Creator</a><a href="#how-to">How to use</a><a href="../">V1 ↗</a></nav></header>
<main id="app">${["design", "custom", "library", "agents", "platform", "calculator", "workspace", "questions", "creator", "how-to"].map((k) => `<div id="${k}" hidden></div>`).join("")}<noscript>Enable JavaScript to design a solution.</noscript></main><footer>
<p><strong>Aatruppadai</strong> <span title="Approximate English pronunciation">[aah-troo-puh-dye]</span> · <strong>Showing the way</strong></p>
<p>In Tamil Sangam literature, an <em>Aatruppadai</em> is a guide poem. In one such poem, a travelling musician shows another musician the way to a generous patron. AgentAtlas draws on that idea to guide you from a business problem to an AI solution.</p>
${visitFooter}<a href="#creator">Paul Chandru</a> · Operation AI Santa · Planning estimates · No instance connection</footer>
${exampleArt()}
<template id="creatorProfile">
<section class="bio" aria-labelledby="creatorName">
<img src="../assets/images/paul-chandru.jpg" width="583" height="960" alt="Paul Chandru">
<div>
<div class="eyeline">Creator of AgentAtlas</div>
<h1 id="creatorName">Paul Chandru</h1>
<p class="intro">Architect · AI Governance &amp; Applied AI</p>
<p>I built AgentAtlas to help architects decide what they can reuse in ServiceNow and where they need a specialist agent.</p>
<p>Outside work, I love high-speed racing, astronomy and stargazing. I’m also fascinated by the idea of time travel.</p>
<p class="radioStory">One of my favorite memories is speaking by radio with someone aboard the International Space Station (ISS).</p>
<p lang="ta"><strong>எண்ணம் பிறப்பது மனிதனிடத்தில்<br>செயல் சிறப்பது நுண்ணறிவினில்.</strong></p>
</div></section>
</template>
<script type="module">
${read("assets/js/architecture.mjs")}
${read("assets/js/sankey.mjs")}
const catalog=${JSON.stringify(data).replaceAll("<", "\\u003c")};
${read("assets/js/assists.mjs")}
${read("assets/js/impact.mjs")}
${read("assets/js/assist-ui.js")}
${read("assets/js/custom-case.js")}
${read("assets/js/guide.js")}
${read("assets/js/agent-map.js")}
${read("assets/js/v2.js")}
${read("assets/js/welcome.js")}
</script></body></html>`;
}
