import { catalog, validateCatalog, recommend, refs } from "../recommend.mjs";
const labels = [
  "Pattern",
  "AI agent",
  "Tools & MCP",
  "PromptOps",
  "EvalOps",
  "AI Control Tower",
  "AI FinOps",
];
const guides = [
  "patterns",
  "architecture",
  "mcp",
  "prompts",
  "evalops",
  "control",
  "finops",
];
export function crosswalk(journeys, e) {
  const c = validateCatalog(catalog(), journeys);
  const choices = (key, label) =>
    `<label>${label}<select name="${key}">${Object.entries(c[key])
      .map(([id, r]) => `<option value="${id}">${e(r.name)}</option>`)
      .join("")}</select></label>`;
  const panels = [];
  for (const [goal, g] of Object.entries(c.goals))
    for (const [profile, env] of Object.entries(c.profiles)) {
      const { pattern: p, type, rejected } = recommend(c, goal, profile);
      const rows = p
        ? [
            { name: p.name, detail: p.why },
            ...Object.entries(refs).map(([field, key]) => c[key][p[field]]),
          ]
        : [];
      panels.push(`<div class="decision" data-goal="${goal}" data-profile="${profile}">
<h3>${e(g.name)} · ${e(env.name)}</h3>
${rejected.length ? `<p class="blocked">Excluded from this recommendation<br>${rejected.map(e).join("<br>")}</p>` : ""}
${
  p
    ? `<div class="branches"><div class="origin">${e(g.name)}</div><div class="routes">${rows
        .map(
          (
            r,
            i,
          ) => `<details class="branch" style="--ink:${["#3659bc", "#216d86", "#6841ae", "#287355", "#9b5015", "#526480", "#205c50"][i]}">
<summary><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" style="height:${Math.max(1, Math.abs(3 - i) * 100)}%;top:${i < 3 ? 50 : i === 3 ? 49 : 50 - (i - 3) * 100}%"><path d="${i === 3 ? "M0 1 H100" : i < 3 ? "M0 100 C50 100 50 0 100 0" : "M0 0 C50 0 50 100 100 100"}"/></svg><span>${labels[i]}</span>${e(r.name)}${i === 2 ? " · " + type : ""}</summary>
<p>${e(r.detail)} <a href="guides/${guides[i]}/">Read guide →</a></p></details>`,
        )
        .join("")}</div></div>
<p class="reason">${e(p.why)}</p>`
    : "<p>Manual review required. No configured pattern meets the requirements.</p>"
}</div>`);
    }
  return `<section class="wrap" id="recommendations"><h2>Recommendation explorer</h2>
<p>Choose a goal and workspace. Open a branch to see the reasoning and related guide.</p>
<div class="selectors" hidden>${choices("goals", "Business goal")}${choices("profiles", "Workspace")}</div>
<small>Northline Support · Fictional platform capabilities and approvals. No actions are executed.</small>
<div aria-live="polite">${panels.join("")}</div></section>`;
}
