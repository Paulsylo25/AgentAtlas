import { visitFooter } from "./visits.mjs";
import { renderV2 } from "./v2.mjs";
import { howTo } from "./how-to.mjs";
import { colorGuide, tokens } from "./colors.mjs";
import { studio } from "./studio.mjs";
import { advisor } from "./advisor.mjs";
import { crosswalk } from "./crosswalk.mjs";
import fs from "node:fs";
import { landscape, icon } from "./art.mjs";
export const escapeHTML = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const e = escapeHTML;
const client = fs.readFileSync(
  new URL("../../assets/js/progress.js", import.meta.url),
  "utf8",
);
const tick = (id) =>
  `<span hidden class="tick" data-tick="${id}">✓ Complete</span>`;
const meter = (ids, label) =>
  `<div data-enhance hidden data-track="${ids.join(" ")}"><progress aria-label="${e(label)}" max="${ids.length}" value="0"></progress><span class="count"></span></div>`;

const link = (url, title, detail = "", id = "") =>
  `<a class="row" href="${e(url)}"><span>${e(title)}${id ? tick(id) : ""}${detail ? "<small>" + e(detail) + "</small>" : ""}</span><b aria-hidden="true">→</b></a>`;
export function render({ guides, journeys, cases }, base) {
  const pages = {},
    root = "../../";
  const guide = (id) => guides.find((g) => g.id === id);
  journeys.sort(
    (a, b) =>
      ["design", "release", "operate"].indexOf(a.id) -
      ["design", "release", "operate"].indexOf(b.id),
  );
  guides.sort((a, b) => a.requirementId.localeCompare(b.requirementId));
  const ids = [
    ...new Set(journeys.flatMap((j) => j.steps.map((s) => s.guideId))),
  ];
  const hasMap = journeys.length > 1;
  const mapScript = hasMap
    ? fs.readFileSync(
        new URL("../../assets/js/map.js", import.meta.url),
        "utf8",
      )
    : "";
  const welcomeScript = hasMap
    ? fs.readFileSync(
        new URL("../../assets/js/welcome.js", import.meta.url),
        "utf8",
      )
    : "";
  function page(file, title, body, prefix = root) {
    const panel = `<section data-enhance hidden class="wrap" id="progress" data-root="${prefix}" data-ids="${ids.join(" ")}"><div class="tools"><strong>My progress</strong>${meter(ids, "All guides")}<span class="all-done" hidden>All paths complete ✓</span><a hidden>Continue learning →</a><label><input type="checkbox"> Remember on this device</label><button hidden>Reset</button></div><output></output></section>`;
    pages[file] =
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${tokens}</style><title>${e(title)} | AgentAtlas</title><link rel="stylesheet" href="${prefix}assets/css/site.css"></head>
<body><a href="#main" class="skip">Skip to content</a><header><nav class="wrap"><a class="brand" href="${prefix}">${icon(0)}<span class="brandName">AgentAtlas</span><span class="brandMeaning"><span class="brandTerm">Aatruppadai</span> <span class="pronunciation" title="Approximate English pronunciation">[aah-troo-puh-dye]</span></span></a>${hasMap ? `<a href="${prefix}#studio">Home</a><a href="${prefix}#explore">Agent map</a><a href="${prefix}#design">Guided planner</a><a href="${prefix}#discover">ServiceNow</a>` : ""}<a href="${prefix}#journeys">Learn</a>${hasMap ? `<a href="${prefix}#feedback">Feedback</a><a href="${prefix}#creator">Creator</a><a href="${prefix}#how-to">How to use</a><a href="${prefix}v2/">Open V2 ↗</a>` : ""}</nav></header>
<main id="main">${file === "index.html" ? body.replace("<!--progress-->", panel) : body + panel}${
        hasMap && file === "index.html"
          ? `<section id="creator" class="wrap creator" aria-labelledby="creatorHeading">
<img class="creatorPhoto" src="./assets/images/paul-chandru.jpg" width="583" height="960" loading="lazy" alt="Paul Chandru">
<div><h2 id="creatorHeading">About the creator</h2>
<p class="creatorName">Paul Chandru</p>
<p class="creatorRole">Architect · AI Governance &amp; Applied AI</p>
<p class="creatorVerse" lang="ta"><strong>எண்ணம் பிறப்பது மனிதனிடத்தில்<br>செயல் சிறப்பது நுண்ணறிவினில்.</strong></p></div>
</section>
${howTo()}
<details id="colors" class="wrap"><summary>AgentAtlas color guidelines</summary>${colorGuide()}</details><script type="module">
function navigate() {
  const id = location.hash.slice(1)
  const target = document.getElementById(id)
  const section = target?.closest('#learning,#design,#discover,#feedback,#creator,#how-to,#colors')?.id || 'studio'
  if (id === 'sap-example' || id === 'desk-example') target.click()
  const map = ['desk-example','explore','architecture','desk'].includes(id)
  for (const key of ['studio','learning','design','discover','feedback','creator','how-to','colors'])
    document.getElementById(key).hidden = key !== section
  const current = map ? 'explore' : section === 'learning' ? 'journeys' : section
  for (const link of document.querySelectorAll('nav a[href*="#"]')) {
    if(link.hash === '#' + current) link.setAttribute('aria-current','page')
    else link.removeAttribute('aria-current')
  }
  if (map && document.getElementById('desk').hidden)
    document.querySelector('.suggest button:last-child').click()
  if (section === 'colors') document.getElementById('colors').open = true
  if (id === 'studio' || !id) {
    for(const key of ['desk','entry','result']) document.getElementById(key).hidden = true
    document.getElementById('intent').value = ''
    document.getElementById('unknown').textContent = ''
  }
  if(['architecture','guides','recommendations'].includes(id)) target?.scrollIntoView()
  else window.scrollTo(0,0)
}
window.addEventListener('hashchange',navigate)
document.querySelector('nav').addEventListener('click', e => {
  if (e.target.closest('a')?.hash === location.hash && location.hash) {
    e.preventDefault()
    navigate()
  }
})
navigate()
</script>`
          : ""
      }</main>${hasMap && file === "index.html" ? `<script type="module">${mapScript}</script>` : ""}<script type="module">${client}</script><footer><div class="wrap"><div class="footerStories"><div><div class="brandMeaning"><span class="brandTerm">Aatruppadai</span> <span class="pronunciation" title="Approximate English pronunciation">[aah-troo-puh-dye]</span> <strong>Showing the way</strong></div>
<p class="brandOrigin">In Tamil Sangam literature, an <em>Aatruppadai</em> is a guide poem. In one such poem, a travelling musician shows another musician the way to a generous patron. AgentAtlas draws on that idea to guide you from a business problem to an AI solution.</p>
</div>
</div>
${file === "404.html" ? "" : visitFooter}AgentAtlas &nbsp; / &nbsp; Operation AI Santa</div></footer>${welcomeScript && file !== "404.html" ? `<script type="module">${welcomeScript}</script>` : ""}</body></html>`;
  }
  page(
    "index.html",
    "Enterprise AI solution designer",
    `${hasMap ? studio() : '<div class="wrap"><h1>AgentAtlas</h1></div>'}
${hasMap ? advisor(e) : ""}<div id="learning"><!--progress--><div class="wrap"><h2 id="journeys">Learning paths</h2><div class="grid">${journeys
      .map(
        (j, i) =>
          `<a class="card" href="journeys/${j.id}/">${icon(["design", "release", "operate"].indexOf(j.id))}<strong> Path 0${i + 1} · ${j.steps.length} guides</strong><b aria-hidden="true">↗</b><h3>${e(j.title)}</h3>${e(j.scenario)}${meter(
            j.steps.map((s) => s.guideId),
            j.title,
          )}</a>`,
      )
      .join("")}</div>
</div>${hasMap ? crosswalk(journeys, e) : ""}<div class="wrap"><h2 id="guides">All guides</h2><div class="grid list">${guides.map((g) => link("guides/" + g.id + "/", g.title, g.summary, g.id)).join("")}</div></div></div>`,
    "./",
  );
  const caseBlock = (r) => {
    const c = cases.find((c) => c.id === r.caseId);
    return `<aside><strong>${e(c.title)} · Synthetic</strong><p>${e(c.context)} ${e(c.expectedOutcome)}</p></aside>`;
  };
  for (const j of journeys) {
    const path = "journeys/" + j.id + "/";
    page(
      path + "index.html",
      j.title,
      `<article><a href="../../">Home</a> / Learning path<h1>${e(j.title)}</h1><p class="lead">${e(j.scenario)}</p>${meter(
        j.steps.map((s) => s.guideId),
        j.title,
      )}${caseBlock(j)}<h2>Follow the steps</h2>${j.steps.map((s, i) => link("../../guides/" + s.guideId + "/", i + 1 + ". " + guide(s.guideId).title, s.purpose, s.guideId)).join("")}<h2 id="checklist">Decision checklist</h2><ul>${j.checklist.map((c) => "<li>" + e(c) + "</li>").join("")}</ul></article>`,
    );
  }
  for (const g of guides) {
    const paths = journeys.filter((j) =>
      j.steps.some((s) => s.guideId === g.id),
    );
    const j = paths[0];
    const following = j.steps[j.steps.findIndex((s) => s.guideId === g.id) + 1];
    page(
      "guides/" + g.id + "/index.html",
      g.title,
      `<article><a href="../../">Home</a> / <a href="../../journeys/${j.id}/">${e(j.title)}</a> / ${e(g.title)}
<div class="step"><strong>${e(j.title)} · Guide ${j.steps.findIndex((s) => s.guideId === g.id) + 1} of ${j.steps.length}</strong>${meter(
        j.steps.map((s) => s.guideId),
        j.title,
      )}</div><h1>${e(g.decision)}</h1><p class="lead">${e(g.summary)}</p><small>${e(g.ownerRole)} · Reviewed ${g.reviewedOn}</small>
${g.sections
  .map(
    (s) =>
      `<h2>${e(s.heading)}</h2>${s.kind === "example" ? caseBlock(g) : s.kind === "recommendation" ? "<strong>Editorial recommendation</strong>" : ""}${s.paragraphs.map((p) => "<p>" + e(p) + "</p>").join("")}${s.sourceIds
        .map((id) => {
          const s = g.sources.find((x) => x.id === id);
          return `<small>Source · <a href="${e(s.url)}">${e(s.publisher)} — ${e(s.title)}</a></small>`;
        })
        .join("")}`,
  )
  .join("")}
<div class="finish" hidden data-enhance><button data-mark="${g.id}">Mark guide complete</button>${following ? link("../" + following.guideId + "/", "Next · " + guide(following.guideId).title) : link("../../journeys/" + j.id + "/#checklist", "Review your checklist")}</div>
<h2>Related decisions</h2>${g.related.map((r) => link("../" + r.guideId + "/", guide(r.guideId).title, r.reason)).join("")}
${paths
  .map((j) => {
    const i = j.steps.findIndex((s) => s.guideId === g.id);
    const next = j.steps[i + 1],
      prev = j.steps[i - 1];
    return (
      "<h2>" +
      e(j.title) +
      " journey</h2>" +
      (prev
        ? link(
            "../" + prev.guideId + "/",
            "Previous · " + guide(prev.guideId).title,
          )
        : "") +
      (next
        ? link(
            "../" + next.guideId + "/",
            "Next · " + guide(next.guideId).title,
            next.purpose,
          )
        : "") +
      link("../../journeys/" + j.id + "/#checklist", "Return to checklist")
    );
  })
  .join("")}</article>`,
    );
  }
  page(
    "404.html",
    "Page unavailable",
    "<article><h1>Page unavailable</h1><p>This address does not match a published guide.</p>" +
      link(base, "Home") +
      link(base + "#guides", "All guides") +
      "</article>",
    base,
  );
  if (hasMap) pages["v2/index.html"] = renderV2();
  return pages;
}
