let root;
const rows = catalogRows(catalog),
  key = "agentatlas.v2.draft";
const defaults = () => ({
  goal: "",
  id: "",
  answers: {
    source: "",
    password: "unknown",

    minutes: "4",
    voiceRate: "",
    fallback: "transfer",
    volume: "500",
  },
  ready: false,
  tab: 0,
});
let state = defaults();
try {
  const saved = JSON.parse(sessionStorage.getItem(key));
  if (
    saved &&
    typeof saved.goal === "string" &&
    saved.answers &&
    (saved.id === "custom"
      ? customCase(catalog, saved.custom)
      : rows.some((c) => c.id === saved.id))
  ) {
    state = {
      ...defaults(),
      ...saved,
      answers: { ...defaults().answers, ...saved.answers },
    };
  }
} catch {}
function save() {
  try {
    sessionStorage.setItem(key, JSON.stringify(state));
  } catch {}
}
function node(parent, tag, text = "", cls = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls;
  parent.append(el);
  return el;
}
function button(parent, label, action, cls = "") {
  const b = node(parent, "button", label, cls);
  b.type = "button";
  b.onclick = action;
  return b;
}
function go(page) {
  if (location.hash === "#" + page) renderPage();
  else location.hash = page;
}
function current() {
  if (state.id === "custom") return customCase(catalog, state.custom);
  return rows.find((c) => c.id === state.id);
}
function start(c, goal = c.title, custom = null) {
  state = defaults();
  state.custom = custom;
  state.goal = goal;
  state.id = c.id;
  if (c.id === "hire" && /workday/i.test(goal)) state.answers.source = "0";
  state.answers.laptop = c.id === "hire" && /laptop|computer/i.test(goal);
  state.answers.access = c.id === "hire" && /access|identity/i.test(goal);
  state.answers.facilities =
    c.id === "hire" && /facilities|desk space/i.test(goal);
  if (c.id === "sap" && /sso|federated/i.test(goal))
    state.answers.password = "sso";
  save();
  go("questions");
}
function heading(kicker, title, desc) {
  node(root, "div", kicker, "eyeline");
  node(root, "h1", title);
  node(root, "p", desc, "intro");
}
function resume() {
  if (current()) {
    const bar = node(root, "div", "", "resume");
    node(bar, "strong", "Current plan · " + current().title);
    button(bar, "Resume →", () => go(state.ready ? "workspace" : "questions"));
    button(bar, "Clear plan", () => {
      if (confirm("Clear your current plan and answers?")) {
        state = defaults();
        save();
        go("design");
      }
    });
  }
}
function list(parent, items, goal) {
  const box = node(parent, "div", "", "choices");
  for (const c of items)
    button(box, c.code + " · " + c.title + " →", () =>
      start(c, goal || c.title),
    );
}
function design() {
  heading(
    "ServiceNow solution designer",
    "What would you like to automate?",
    "Describe one task. Confirm the workflow, answer a few questions and download a draft architecture.",
  );
  resume();
  const form = node(root, "form", "", "promptBox");
  const label = node(form, "label", "Your business goal");
  const area = node(label, "textarea");
  area.required = true;
  area.maxLength = 500;
  area.rows = 2;
  area.placeholder =
    "Example: Onboard a new employee using Workday and request a laptop.";
  area.value = state.goal;
  const controls = node(form, "div", "", "buttons");
  const submit = node(controls, "button", "Find a workflow →", "primary");
  submit.type = "submit";
  button(controls, "Create custom use case", () =>
    openCustom(area.value.trim()),
  );
  node(
    controls,
    "small",
    "Use fictional details. Plans stay in this browser tab.",
  );
  const result = node(root, "div");
  result.setAttribute("aria-live", "polite");
  function find() {
    result.replaceChildren();
    const text = area.value.trim(),
      hits = matchesFor(rows, text);
    node(
      result,
      "h2",
      hits.length ? "Confirm the workflow" : "No confident match",
    );
    node(
      result,
      "p",
      hits.length
        ? "Select the closest match to start a new plan."
        : "Try a more specific task or browse by domain. No plan was selected.",
    );
    list(result, hits, text);
    if (!hits.length)
      button(
        result,
        "Plan this custom request",
        () => openCustom(text),
        "primary",
      );
    button(result, "Browse all use cases", () => go("library"));
  }
  area.oninput = () => result.replaceChildren();
  form.onsubmit = (e) => {
    e.preventDefault();
    find();
  };
  node(root, "h2", "Try an example");
  const examples = node(root, "div", "", "exampleGallery");
  for (const [art, label, text] of [
    [
      "onboard",
      "HR onboarding",
      "Onboard a new employee using Workday and request a laptop",
    ],
    ["voice", "Voicebot", "Service desk voicebot"],
    ["outage", "Major incident", "Draft major incident communications"],
    ["sap", "SAP password reset", "Reset an SAP password"],
  ]) {
    const card = button(examples, "", () => {
      area.value = text;
      find();
      result.scrollIntoView({ block: "nearest" });
    });
    card.append(document.getElementById("art-" + art).content.cloneNode(true));
    node(card, "span", label);
  }
  node(root, "h2", "Or choose a ServiceNow area");
  const cards = node(root, "div", "", "domains");
  for (const [code, d] of Object.entries(catalog.domains)) {
    const b = button(cards, "", () => go("library/" + code));
    node(b, "small", code + "   /   " + d.cases.length + " plans");
    node(b, "strong", d.name + " →");
    node(b, "span", d.cases[0].title);
  }
}
function library(code) {
  heading(
    "Use case library",
    "Choose a workflow",
    "Select a scenario to start a new plan. Existing answers are replaced when you choose one.",
  );
  resume();
  button(root, "Create custom use case", () => openCustom(), "primary");
  const source = node(root, "div", "", "resume");
  node(source, "a", "ServiceNow AI Use Case Library ↗").href =
    catalog.library.url;
  node(source, "a", "ServiceNow workflow documentation ↗").href =
    catalog.library.index;
  node(
    source,
    "small",
    "AgentAtlas plans are independent examples. Related workflows link to Brazil release documentation reviewed " +
      catalog.library.reviewed +
      ". Check your instance and licensing.",
  );
  const filters = node(root, "div", "", "buttons");
  for (const k of ["All", ...Object.keys(catalog.domains)]) {
    const b = button(filters, k, () =>
      go("library" + (k === "All" ? "" : "/" + k)),
    );
    b.setAttribute("aria-pressed", String(k === (code || "All")));
  }
  const search = node(root, "input");
  search.type = "search";
  search.placeholder = "Filter by task, product or capability";
  search.setAttribute("aria-label", search.placeholder);
  const only = node(root, "label", "", "check");
  const toggle = node(only, "input");
  toggle.type = "checkbox";
  only.append("Only show plans with related ServiceNow documentation");
  const results = node(root, "div");
  search.oninput = () => {
    results.replaceChildren();
    const subset = rows.filter(
      (c) =>
        (!toggle.checked || c.reference) &&
        (!code || c.code === code) &&
        [
          c.title,
          c.code,
          c.domain.name,
          c.capability,
          c.reference?.title,
          ...c.aliases,
        ]
          .join(" ")
          .toLowerCase()
          .includes(search.value.trim().toLowerCase()),
    );
    node(results, "p", subset.length + " matching workflows");
    const cards = node(results, "div", "", "choices sourceCards");
    for (const c of subset) {
      const card = node(cards, "div");
      node(
        card,
        "small",
        c.reference ? "Related ServiceNow workflow" : "AgentAtlas example",
      );
      button(card, c.code + " · " + c.title + " →", () => start(c));
      if (c.reference)
        node(card, "a", c.reference.title + " ↗").href = c.reference.url;
    }
    if (!subset.length)
      node(
        results,
        "p",
        "Try another domain or clear the filter. You can also browse ServiceNow’s library above.",
      );
  };
  toggle.onchange = search.oninput;
  search.oninput();
}
function registry(page) {
  const agents = page === "agents";
  heading(
    "Architecture reference",
    agents ? "ServiceNow out-of-box agents" : "Platform capabilities",
    agents
      ? "Documented Zurich agents only. Check availability for your release. Workflow matches are planning suggestions."
      : "Check product availability with your administrator. The links lead to ServiceNow product overviews.",
  );
  resume();
  const explore = agents ? agentExplorer() : null;
  for (const [id, d] of Object.entries(
    agents ? catalog.packaged : catalog.domains,
  )) {
    const group = node(root, "details", "", "panel");
    const cases = rows.filter((c) =>
      agents ? d.workflows.includes(c.id) : c.code === id,
    );
    node(group, "summary", d.name + " · " + cases.length + " workflows");
    if (agents) {
      node(group, "p", d.purpose);
      node(group, "a", d.code + " · ServiceNow documentation ↗").href =
        catalog.agentSources[d.code];
    } else {
      node(
        group,
        "p",
        [...new Set(cases.map((c) => c.capability))].join(" · "),
      );
      node(group, "a", "ServiceNow product overview ↗").href = d.url;
    }
    if (agents) {
      for (const c of cases)
        button(group, "Show in map · " + c.title, () => explore(c, d.name));
    } else list(group, cases);
  }
}
function questions(c) {
  const a = state.answers,
    d = c.discovery || c.domain;
  heading(c.code + "   /   Step 2 of 3", c.title, state.goal);
  if (c.id === "custom")
    button(root, "Edit custom use case", () => openCustom());
  const form = node(root, "form", "", "panel");
  function field(name, title, options) {
    const label = node(form, "label", title);
    const el = node(label, options ? "select" : "input");
    if (options)
      for (const [id, text] of options) {
        const op = node(el, "option", text);
        op.value = id;
      }
    else {
      el.type = "number";
      el.min = "0";
      el.max = "10000000";
      el.step = ["rate", "minutes", "voiceRate"].includes(name) ? "any" : "1";
      el.required = !["rate", "voiceRate"].includes(name);
    }
    el.name = name;
    el.value = a[name] ?? "";
    el.oninput = () => {
      a[name] = el.value;
      state.ready = false;
      save();
    };
    return el;
  }
  if (c.id === "sap")
    field("password", "Who manages the password?", [
      ["unknown", "Not confirmed"],
      ["sso", "Corporate identity provider"],
      ["ecc", "Local SAP ECC account"],
    ]);
  else
    field("source", d.question, [
      ["", "Not confirmed"],
      ...d.options.map(([title], i) => [String(i), title]),
    ]);
  if (c.id === "hire") {
    const tasks = node(form, "fieldset");
    node(tasks, "legend", "Which teams should receive tasks?");
    for (const [id, label] of [
      ["laptop", "IT · Laptop"],
      ["access", "Identity · Application access"],
      ["facilities", "Facilities · Workspace"],
    ]) {
      const line = node(tasks, "label", "", "check");
      const box = node(line, "input");
      box.type = "checkbox";
      box.name = id;
      box.checked = !!a[id];
      box.onchange = () => {
        a[id] = box.checked;
        state.ready = false;
        save();
      };
      line.append(label);
    }
  }
  const yn = [
    ["", "Not confirmed"],
    ["yes", "Yes"],
    ["no", "No"],
  ];
  field("evidence", "Can the team access these records? " + c.input, yn);
  field("license", "Is " + c.capability + " available and licensed?", yn);
  field("owner", "Can the " + c.domain.owner + " review each result?", yn);
  const voice = c.code === "Voice";
  if (voice) {
    field(
      "telephony",
      "Has the voice channel and live transfer been tested?",
      yn,
    );
    field("privacy", "Has voice processing and retention been approved?", yn);
    field("fallback", "What happens if the bot cannot help?", [
      ["transfer", "Transfer to a person"],
      ["callback", "Offer a callback"],
    ]);
    field("minutes", "Average minutes per call").min = "0.01";
    field("voiceRate", "Voice and telephony USD per minute (optional)");
  }
  field(
    "volume",
    voice ? "Monthly tickets (one call per ticket)" : "Monthly ticket count",
  );
  const refreshAssists = assistEditor(form, a, () => {
    state.ready = false;
    save();
  });
  form.querySelector("[name=volume]").addEventListener("input", refreshAssists);
  const actions = node(form, "div", "", "buttons");
  node(actions, "button", "Build my blueprint →", "primary").type = "submit";
  button(actions, "Change workflow", () => go("design"));
  form.onsubmit = (e) => {
    e.preventDefault();
    state.ready = true;
    state.tab = 0;
    save();
    go("workspace");
  };
}
function workspace(c) {
  if (!state.ready) return questions(c);
  const plan = architecture(catalog, c, state.answers);
  plan.sections
    .find(([name]) => name === "FinOps")[1]
    .push(...productionReport(state.answers));
  heading(c.code + "   /   Step 3 of 3", c.title, state.goal);
  const controls = node(root, "div", "", "buttons");
  button(controls, "Edit answers", () => go("questions"));
  if (c.id === "custom")
    button(controls, "Edit custom use case", () => openCustom());
  button(
    controls,
    "Download blueprint",
    () => {
      const report = [
        "AgentAtlas V2 · " + c.title,
        state.goal,
        "Planning example · Verify all entitlements and interfaces.",
        ...plan.sections.map(([k, items]) => [k, ...items].join("\n")),
      ];
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([report.join("\n\n")], { type: "text/plain;charset=utf-8" }),
      );
      link.download = "AgentAtlas-" + c.id + ".txt";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    },
    "primary",
  );
  node(
    root,
    "p",
    plan.blockers.length
      ? "Discovery only · " + plan.blockers.join(" ")
      : "Ready for supervised pilot review · No live actions",
    "resume",
  );
  const tabs = node(root, "div", "", "buttons");
  const panel = node(root, "section", "", "panel");
  function display(i) {
    state.tab = i;
    save();
    Array.from(tabs.children).forEach((b, k) =>
      b.setAttribute("aria-pressed", String(k === i)),
    );
    panel.replaceChildren();
    const [title, items] = plan.sections[i];
    node(panel, "h2", title);
    if (title === "Agents") caseMap(panel, c, plan);
    for (const item of items)
      if (item === c.domain.url)
        node(panel, "a", "ServiceNow product reference ↗").href = item;
      else if (item === catalog.agentSources[c.code])
        node(panel, "a", "ServiceNow agent documentation · Zurich ↗").href =
          item;
      else if (item === catalog.library.url)
        node(panel, "a", "ServiceNow AI Use Case Library ↗").href = item;
      else if (item === c.reference?.url)
        node(panel, "a", c.reference.title + " ↗").href = item;
      else node(panel, "p", item);
    if (title !== "Agents" && (i === 0 || i === 1)) {
      const flow = node(panel, "div", "", "planFlow");
      drawSankey(
        flow,
        [
          "Request",
          "Capability",
          "ServiceNow OOTB",
          "Custom specialist",
          "Review",
        ],
        [
          [[c.title, c.code, state.goal]],
          [[c.capability, "Candidate", plan.context]],
          plan.roles.length
            ? plan.roles.map(([name, detail]) => [name, "OOTB", detail])
            : [
                [
                  "No verified match",
                  "Check coverage",
                  "Confirm available agents with your instance administrator.",
                ],
              ],
          [
            [
              plan.specialist,
              plan.gap ? "Custom proposal" : "Review",
              plan.explanation,
            ],
          ],
          [[c.domain.owner, "Human approval", c.test]],
        ],
      );
    }
  }
  plan.sections.forEach(([title], i) => button(tabs, title, () => display(i)));
  display(plan.sections[state.tab] ? state.tab : 0);
}
function renderPage() {
  const [page, code] = location.hash.slice(1).split("/");
  for (const view of document.querySelectorAll("#app > div")) {
    view.hidden = true;
    view.replaceChildren();
  }
  root =
    Array.from(document.querySelectorAll("#app > div")).find(
      (v) => v.id === page,
    ) || document.getElementById("design");
  root.hidden = false;
  for (const a of document.querySelectorAll("nav a"))
    if (a.hash === "#" + (page || "design"))
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  if (page === "creator")
    root.append(
      document.querySelector("#creatorProfile").content.cloneNode(true),
    );
  else if (page === "how-to") howTo(code);
  else if (page === "custom") customForm();
  else if (page === "calculator") calculator();
  else if (page === "library") library(code);
  else if (["agents", "platform"].includes(page)) registry(page);
  else if ((page === "questions" || page === "workspace") && current())
    page === "questions" ? questions(current()) : workspace(current());
  else {
    if (page === "workspace")
      node(
        root,
        "p",
        "Choose a workflow to begin your first blueprint.",
        "resume",
      );
    design();
  }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", renderPage);
renderPage();
