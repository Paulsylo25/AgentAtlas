const el = (id) => document.getElementById(id);
const set = (id, value) => (el(id).textContent = value);
const append = (root, tag, text) => {
  const child = document.createElement(tag);
  child.textContent = text;
  root.append(child);
  return child;
};
let active, units, request, parts;

function updateMix() {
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
function selectPart(button, title, desc) {
  document
    .querySelectorAll(".cards button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  set("partTitle", title);
  set("partDetail", desc);
}
function render(id) {
  const p = catalog.cases[id];
  active = p;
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

  parts = [
    [[p.category, "Business domain", request]],
    [[p.pattern, "Workflow", p.why]],
    p.roles.map((r) => [
      catalog.roles[r][0],
      "Shared role",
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
  document.querySelectorAll(".lane .cards").forEach((box, i) => {
    box.replaceChildren();
    for (const [title, tag, detail] of parts[i]) {
      const button = append(box, "button", "");
      append(button, "span", title);
      append(button, "small", tag);
      button.onclick = () => selectPart(button, title, detail);
    }
  });
  document.querySelector(".lane:nth-last-child(2) button").click();
  set("planTitle", p.point);
  set("planWhy", p.why);
  const blocks = el("buildSteps");
  blocks.replaceChildren();
  const sections = [
    ["Dependencies & licensing", p.dependencies],
    ["Reusable roles", p.roles.map((r) => catalog.roles[r].join(" — "))],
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
      : "No reliable match. Choose a sample goal above or explore the service desk assessment below.",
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
    "Proposed component roles (verify existing assets before building)",
    ...parts.flat().map(([name, tag]) => name + " · " + tag),
    p.why,
    p.assignment || "",
    ...p.roles.map((r) => catalog.roles[r].join(" — ")),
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
mapGoal();
