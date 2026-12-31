const all = readDesk(deskData),
  by = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString("en-US");
const tabs = [...document.querySelectorAll("#desk .views button")];
let list = all,
  selected = 0,
  view = 0,
  fail = false,
  factor = 100,
  volume = 1000,
  goal = "";
const panel = by("deskPanel"),
  status = new Set();
const put = (root, tag, text = "", cls = "") => {
  const n = document.createElement(tag);
  n.textContent = text;
  if (cls) n.className = cls;
  root.append(n);
  return n;
};
const button = (root, text, fn) => {
  const b = put(root, "button", text);
  b.onclick = fn;
  return b;
};
const iconPaths = [
  "M12 2L3 6v6q0 6 9 10 9-4 9-10V6Z M8 12l3 3 5-6",
  "M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0M12 20h.1",
  "M3 6l9-4 9 4v12l-9 4-9-4ZM3 6l9 5 9-5M12 11v11",
  "M5 10h14v11H5ZM8 10V6a4 4 0 018 0M12 14v3",
  "M2 12h5l3-8 4 16 3-8h5",
  "M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6Z",
  "M3 4h18v16H3ZM7 9h10M7 14h6",
  "M2 5h20v14H2ZM2 5l10 9L22 5",
  "M12 21V9M7 14a7 7 0 0110 0M4 17a11 11 0 0116 0",
  "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
];
function directory() {
  by("qty").textContent = list.length;
  by("agents").replaceChildren();
  list.forEach((a, i) => {
    const b = button(by("agents"), "", () => {
      const previous = view;
      choose({ col: 0, i });
      view = previous === 1 ? 1 : 0;
      show();
    });
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[i]}"/></svg>`;
    put(b, "span", a.name);
    put(b, "small", String(i + 1).padStart(2, "0"));
  });
}
function deskAnswers(a, root) {
  return answerGuide(root, [
    a.technical + ". " + a.action,
    a.roles.map((k) => deskData.roles[k][0]).join(", "),
    "Check these platform features and licenses: " + a.native.join(", "),
    a.custom.join(", ") || "No custom work assumed.",
    a.tools + ". " + a.stop,
    "Receive the request → check eligibility → " +
      a.technical +
      " handles it → " +
      a.proof +
      " If unconfirmed, keep the case open for " +
      a.owner +
      ".",
    tokenExample({ ...budget(a, 1, factor), calls: a.calls }),
    "Proposed owner: " +
      a.owner +
      ". Record decisions, review exceptions and complete the AI Control Tower checklist before launch.",
  ]);
}
function show() {
  const a = list[selected];
  tabs.forEach((b, i) => b.setAttribute("aria-pressed", i === view));
  Array.from(by("agents").children).forEach((b, i) =>
    b.setAttribute("aria-pressed", i === selected),
  );
  panel.replaceChildren();
  if (view === 2) return tokens();
  if (view === 3) return governance();
  const heading = put(panel, "div", "", "casehead");
  put(heading, "h3", a.name);
  put(heading, "span", fmt(budget(a, 1, factor).total) + " est. tokens / case");
  if (view === 1) return flow(a);
  agentSummary(
    put(panel, "div"),
    a.roles.map((k) => deskData.roles[k]),
    a.technical,
    a.action,
  );
  deskAnswers(a, put(panel, "div"));
  const meta = put(panel, "div", "", "pair");
  for (const [label, val] of [
    ["Category", a.category],
    ["Automation pattern", a.pattern],
  ]) {
    const x = put(meta, "div");
    put(x, "small", label);
    put(x, "b", val);
  }
  const graph = put(panel, "div", "", "deskgraph");
  graph.innerHTML =
    '<svg viewBox="0 0 100 180" preserveAspectRatio="none" aria-hidden="true">' +
    [30, 90, 150]
      .map(
        (y, i) =>
          `<path d="M27 ${y} C42 ${y} 42 90 56 90" stroke="var(--aa-teal)"/>`,
      )
      .join("") +
    '<path d="M60 90H85" stroke="var(--aa-blue)"/></svg>';
  const tip = put(panel, "div", "", "deskTip");
  function inspect(b, title, detail) {
    graph
      .querySelectorAll("button")
      .forEach((item) => item.setAttribute("aria-pressed", item === b));
    tip.replaceChildren();
    put(tip, "b", title);
    put(tip, "span", detail);
  }
  for (const [i, name] of [
    "Reusable agents",
    "Technical agent",
    "Integration",
  ].entries()) {
    const col = put(graph, "div");
    put(col, "small", name);
    const stack = put(col, "div");
    const entries =
      i === 0
        ? a.roles.map((k) => deskData.roles[k])
        : i === 1
          ? [[a.technical, a.action]]
          : [
              [
                a.tools.includes("SAP ECC")
                  ? "Integration Hub · SAP ECC RFC Spoke"
                  : a.tools.split(" · ")[0],
                a.tools + ". " + a.stop,
              ],
            ];
    for (const [title, detail] of entries) {
      const b = button(stack, title, () => inspect(b, title, detail));
      if (i === 1) inspect(b, title, detail);
    }
  }
  const mix = put(panel, "details", "", "deskMix");
  const percent = Math.round(
    (100 * a.native.length) / (a.native.length + a.custom.length),
  );
  put(
    mix,
    "summary",
    percent + "% native / configured   ·   " + (100 - percent) + "% custom",
  );
  put(
    mix,
    "p",
    "Native candidates — " +
      a.native.join(", ") +
      ". Custom — " +
      (a.custom.join(", ") || "none") +
      ". Each component counts once. This is not a labor estimate.",
  );
  put(panel, "p", a.stop, "guard");
  button(panel, "Trace intake to resolution →", () => {
    view = 1;
    show();
  }).className = "nextdesk";
}
function flow(a) {
  const modes = put(panel, "div", "", "modes");
  for (const [i, name] of ["Eligible request", "Failed checks"].entries()) {
    const b = button(modes, name, () => {
      fail = !!i;
      show();
      panel.querySelector(".modes [aria-pressed=true]").focus();
    });
    b.setAttribute("aria-pressed", fail === !!i);
  }
  put(
    panel,
    "p",
    a.roles.map((k) => deskData.roles[k][0]).join(" → ") +
      " → " +
      (fail ? a.owner : a.technical),
    "deskTip",
  );
  const steps = put(panel, "ol", "", "steps");
  for (const [name, detail] of route(a, deskData, fail)) {
    const li = put(steps, "li");
    put(li, "b", name);
    put(li, "p", detail);
  }
}
function tokens() {
  put(panel, "h3", "Estimate model usage");
  const inputs = put(panel, "div", "", "pair");
  const stats = put(panel, "p", "", "deskTip");
  const table = put(panel, "div", "", "tokenRows");
  function recalc() {
    const totals = list.map((a) => budget(a, 1, factor));
    const avg = totals.reduce((sum, r) => sum + r.total, 0) / list.length;
    stats.textContent =
      fmt(Math.round(avg)) +
      " tokens per case on average · " +
      fmt(Math.round(avg * volume)) +
      " per month";
    table.replaceChildren();
    for (const row of [
      ["Technical agent", "Calls", "Input", "Output", "Total"],
      ...list.map((a, i) => [
        a.technical,
        a.calls,
        fmt(totals[i].input),
        fmt(totals[i].output),
        fmt(totals[i].total),
      ]),
    ]) {
      const line = put(table, "div");
      row.forEach((value) => put(line, "span", value));
    }
  }
  const label = put(inputs, "label", "Requests per month");
  const count = put(label, "input");
  count.type = "number";
  count.min = 0;
  count.max = 10000000;
  count.value = volume;
  count.oninput = () => {
    if (count.value === "" || !count.checkValidity()) {
      stats.textContent = "Enter a whole request count from 0 to 10,000,000.";
      return;
    }
    volume = Number(count.value);
    recalc();
  };
  const scale = put(inputs, "label", "Input context ");
  const display = put(scale, "output", factor + "%");
  const slider = put(scale, "input");
  slider.type = "range";
  slider.min = 50;
  slider.max = 300;
  slider.step = 10;
  slider.value = factor;
  slider.oninput = () => {
    factor = Number(slider.value);
    display.textContent = factor + "%";
    recalc();
  };
  recalc();
  put(
    panel,
    "p",
    "Illustrative tokens per request across all calls. Each case uses one technical agent, with equal traffic across the portfolio. Inputs include shared instructions, retrieved context and tool results. Outputs are fixed. Excludes retries and human work. Calibrate against provider logs before budgeting. Tokens are not ServiceNow billing units.",
    "guard",
  );
}
function governance() {
  put(panel, "h3", "AI Control Tower onboarding");
  put(
    panel,
    "p",
    "Local planning checklist for the portfolio. Your instance may use Super Intelligence Control Tower. Confirm the release and asset owner role. Checking items does not submit or register assets.",
  );
  const tally = put(panel, "strong");
  const count = () =>
    (tally.textContent =
      status.size + " of " + deskData.tower.length + " reviewed");
  count();
  deskData.tower.forEach(([name, desc], i) => {
    const item = put(panel, "label", "", "task");
    const input = put(item, "input");
    input.type = "checkbox";
    input.checked = status.has(i);
    input.onchange = () => {
      if (input.checked) status.add(i);
      else status.delete(i);
      count();
    };
    const body = put(item, "span");
    put(body, "b", name);
    put(body, "span", desc);
  });
  for (const [name, url] of Object.entries(deskData.sources))
    put(panel, "a", name + " ↗").href = url;
}
function download() {
  const lines = [
    "# AgentAtlas | Service desk blueprint",
    "Business goal: " + goal.replace(/[<>]/g, ""),
    "Proposed ServiceNow design. Verify all roles, capabilities and licenses. Use a sandbox before production. Never put credentials into a prompt.",
    "Zero-touch rate = confirmed eligible resolutions without human intervention / eligible requests. Also track exclusions, reopens and handoffs separately.",
    "## Shared agent library",
    ...Array.from(new Set(list.flatMap((a) => a.roles))).map((k) =>
      deskData.roles[k].join(" — "),
    ),
  ];
  let sum = 0;
  for (const [i, a] of list.entries()) {
    const t = budget(a, 1, factor);
    sum += t.total;
    const share = Math.round(
      (100 * a.native.length) / (a.native.length + a.custom.length),
    );
    lines.push(
      "## " + (i + 1) + ". " + a.name,
      ...deskAnswers(a),
      a.category + " → " + a.pattern,
      "Common agents to reuse — " +
        a.roles.map((k) => deskData.roles[k][0]).join(", "),
      "Specialist agent for this task — " + a.technical,
      "Integration — " + a.tools,
      "Owner to confirm — " + a.owner,
      share + "% native/configured — " + a.native.join(", "),
      100 - share + "% custom — " + (a.custom.join(", ") || "none"),
      ...route(a, deskData, false).map((s) => s.join(" — ")),
      route(a, deskData, true).at(-1).join(" — "),
      t.total +
        " estimated tokens per case across " +
        a.calls +
        " calls (" +
        t.input +
        " input + " +
        t.output +
        " output).",
    );
  }
  lines.push(
    "## Assumptions",
    volume +
      " requests/month at " +
      factor +
      "% input context and equal routing. " +
      fmt(Math.round((sum * volume) / list.length)) +
      " estimated tokens/month. One specialist per case, no retries. Validate with actual logs. Not billing units. Native share uses equal component counts, not effort.",
    "## Pilot and rollout",
    "Start with read-only status requests. Replay synthetic success, denial and timeout cases. Record outcome evidence, compare reopens to the manual baseline, and require owner approval before enabling writes. Route all traffic back to the service desk if authorization or outcome verification fails.",
    "## AI Control Tower review",
    ...deskData.tower.map(
      ([n, d], i) => (status.has(i) ? "[x] " : "[ ] ") + n + " — " + d,
    ),
    "## ServiceNow documentation",
    ...Object.entries(deskData.sources).map((s) => s.join(" — ")),
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\n\n")], { type: "text/markdown;charset=utf-8" }),
  );
  a.download = "AgentAtlas-service-desk.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
by("deskExport").onclick = download;
tabs.forEach(
  (b, i) =>
    (b.onclick = () => {
      view = i;
      show();
    }),
);
window.addEventListener("desk-goal", (event) => {
  goal = event.detail;
  const n = deskCount(goal);
  by("desk").hidden = true;
  by("entry").hidden = true;
  if (n === null) return;
  event.preventDefault();
  if (n < 1 || n > all.length) {
    by("unknown").textContent =
      "This portfolio currently supports 1–10 agents. Try “10 service desk agents”.";
    return;
  }
  list = all.slice(0, n);
  selected = view = 0;
  fail = false;
  status.clear();
  by("desk").hidden = false;
  by("entry").hidden = false;
  drawExplore();
  switchExplore(false);
  directory();
  show();
});
