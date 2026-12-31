const el = (id) => document.getElementById(id);
const set = (id, value) => (el(id).textContent = value);
const append = (root, tag, text) => {
  const child = document.createElement(tag);
  child.textContent = text;
  root.append(child);
  return child;
};
let active, units, request, parts;

let activeKey, answerLines;
function updateMix() {
  const p = active;
  const components = (flag) =>
    units
      .filter(([, native]) => native === flag)
      .map(([name]) => name)
      .join(", ");
  const sap = activeKey === "ecc" || activeKey === "sso";
  answerLines = answerGuide(el("planAnswers"), [
    p.point +
      ". " +
      (p.assignment ||
        "Try the built-in feature before building a separate agent."),
    p.roles.map((r) => catalog.roles[r][0]).join(", ") +
      ". Check your existing workflows first.",
    "Check availability and licensing for " +
      (components(true) || "any platform features before proceeding") +
      ".",
    components(false) || "No custom work in the current selection.",
    p.tool +
      " · " +
      p.connector +
      ". " +
      (p.integrationCheck ||
        (activeKey === "ecc"
          ? "Confirm a supported SAP reset action before building."
          : sap
            ? "Confirm the approved recovery link."
            : "Check access to the required incident data.")),
    p.flow ||
      (sap
        ? p.why +
          " Confirm recovery before closing the request. Send failures to support."
        : "Read the permitted ticket data → " +
          p.dependencies.at(-1) +
          " → Ask an analyst to review the result before updating the ticket."),
    activeKey === "sso"
      ? "A fixed redirect can use zero model tokens. Measure any separate chat or routing calls."
      : tokenExample(
          p.tokenExample ||
            (activeKey === "ecc" ? resetBudget : taskBudgets[activeKey]),
        ),
    "Record the owner and review the plan in AI Control Tower. " + p.checks,
  ]);
  const m = estimate(units);
  set("native", m.native + "% native");
  set("custom", m.custom + "% custom");
  document.querySelector(".mix div").style.width = m.native + "%";
  set(
    "math",
    m.nativeCount +
      " of " +
      units.length +
      " components use platform features or configuration. Equal counts, not effort or cost. Assumes required licenses.",
  );
}
function resetUnits() {
  units = structuredClone(active.units);
  el("units").replaceChildren();
  units.forEach(([name, native], i) => {
    const label = append(el("units"), "label", "");
    const input = append(label, "input", "");
    input.type = "checkbox";
    input.checked = native;
    label.append(" " + name);
    input.onchange = () => {
      units[i][1] = input.checked;
      updateMix();
    };
  });
  updateMix();
}
function render(id) {
  const p = catalog.cases[id];
  active = p;
  activeKey = id;
  el("result").hidden = false;
  el("exportPlan").hidden =
    el("routeBody").hidden =
    el("planbottom").hidden =
      !p;
  set("solutionTitle", p?.title || "Identify the credential owner first");
  set(
    "assumption",
    p?.assumption ||
      "Confirm the SAP product and sign-in provider with your identity team. Connector selection and percentages are on hold.",
  );
  el("authorityLabel").hidden = !!p && !["ecc", "sso"].includes(id);
  el("authority").value = id;
  if (!p) return;

  agentSummary(
    el("planAgents"),
    p.roles.map((r) => catalog.roles[r]),
    p.point,
    p.assignment || p.why,
  );
  parts = [
    [[p.category, "Business domain", request]],
    [[p.pattern, "Workflow", p.why]],
    p.roles.map((r) => [
      catalog.roles[r][0],
      "Common agent",
      catalog.roles[r][1],
    ]),
    [
      [
        p.point,
        id === "sso" ? "Configure" : "Proposed build",
        p.assignment || p.why,
      ],
    ],
    [[p.connector, p.tool, p.dependencies.join(" ")]],
  ];
  drawSankey(
    el("planFlow"),
    ["Category", "Pattern", "Common agents", "Specialist agent", "Integration"],
    parts,
  );
  set("planTitle", p.point);
  set("planWhy", p.why);
  const blocks = el("buildSteps");
  blocks.replaceChildren();
  const sections = [
    ["Dependencies & licensing", p.dependencies],
    ["Common agents", p.roles.map((r) => catalog.roles[r].join(" — "))],
    ["Pilot & acceptance", [p.checks, p.metric]],
    ["Official references", p.links],
  ];
  for (const [label, items] of sections) {
    const group = append(blocks, "details", "");
    append(group, "summary", label);
    for (const item of items) {
      if (items === p.links) {
        const [title, url] = catalog.links[item];
        append(group, "a", title + " ↗").href = url;
      } else append(group, "p", item);
    }
  }
  resetUnits();
}
const groups = new Map();
for (const p of Object.values(catalog.cases)) {
  if (!p.department) continue;
  if (!groups.has(p.department)) {
    const group = append(el("areaChoices"), "div", "");
    append(group, "strong", p.department);
    groups.set(p.department, group);
  }
  const choice = append(groups.get(p.department), "button", p.title);
  choice.type = "button";
  const launch = () => {
    el("intent").value = p.title;
    mapGoal();
    el("solutionTitle").tabIndex = -1;
    el("solutionTitle").focus();
  };
  choice.onclick = launch;
  for (const card of document.querySelectorAll(".featured button")) {
    if (catalog.cases[card.dataset.plan] === p) card.onclick = launch;
  }
}
function mapGoal() {
  request = el("intent").value.trim();
  set("unknown", "");
  el("result").hidden = true;
  if (
    !window.dispatchEvent(
      new CustomEvent("desk-goal", { detail: request, cancelable: true }),
    )
  )
    return;
  const match = classify(request);
  el("result").hidden = !match;
  set(
    "unknown",
    match
      ? ""
      : "We don’t have a plan for that task yet. Pick an example above or open Guided planner.",
  );
  if (match) render(match);
}
el("goalForm").onsubmit = (event) => {
  event.preventDefault();
  mapGoal();
};
document.querySelectorAll(".suggest button").forEach(
  (b) =>
    (b.onclick = () => {
      el("intent").value = b.textContent;
      mapGoal();
    }),
);
el("authority").onchange = () => render(el("authority").value);
el("defaults").onclick = resetUnits;
el("exportPlan").onclick = () => {
  const p = active;
  if (!p) return;
  const lines = [
    "AgentAtlas · ServiceNow solution blueprint",
    request,
    p.assumption,
    ...answerLines,
    "Common agents to reuse",
    ...p.roles.map((r) => catalog.roles[r].join(" — ")),
    "Specialist agent for this task",
    p.point + " — " + (p.assignment || p.why),
    "Proposed component roles (verify existing assets before building)",
    ...parts.flat().map(([name, tag]) => name + " · " + tag),
    p.assignment && p.assignment !== p.why ? p.why : "",
    "Dependencies",
    ...p.dependencies,
    "Implementation mix",
    el("native").textContent + " / " + el("custom").textContent,
    el("math").textContent,
    ...units.map(
      ([label, native]) =>
        (native ? "Native/configured" : "Custom") + " — " + label,
    ),
    "Delivery plan",
    "1. Confirm prerequisites and owner.",
    "2. Configure reusable components and prototype missing adapters in a sandbox.",
    "3. Test with synthetic data and require service owner approval. Retain manual recovery.",
    p.checks,
    p.metric,
    "References",
    ...p.links.map((id) => catalog.links[id].join(" — ")),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\n\n")], { type: "text/plain;charset=utf-8" }),
  );
  a.download = "AgentAtlas-solution.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
el("goalForm").hidden = false;
