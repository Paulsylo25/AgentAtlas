let pendingGoal = "";
function openCustom(goal = "") {
  pendingGoal = goal;
  go("custom");
}
function customForm() {
  const prior = state.id === "custom" && !pendingGoal ? state.custom : null;
  heading(
    "Design solution · Custom use case",
    "Describe your workflow",
    "Choose documented ServiceNow agents for the steps they cover. Describe any remaining work separately. Your current plan is replaced when you continue.",
  );
  const form = node(root, "form", "", "panel");
  function textField(key, label, placeholder, required = true) {
    const field = node(node(form, "label", label), "input");
    field.name = key;
    field.required = required;
    field.maxLength = key === "title" ? 80 : 300;
    field.placeholder = placeholder;
    field.value = prior?.[key] || "";
    field.pattern = required ? ".*\\S.*" : ".*";
    return field;
  }
  function selectField(key, label, options) {
    const field = node(node(form, "label", label), "select");
    field.name = key;
    for (const [value, title] of options) {
      const option = node(field, "option", title);
      option.value = value;
    }
    if (prior) field.value = prior[key];
    return field;
  }
  const title = textField(
    "title",
    "Use case name",
    "New hire laptop readiness",
  );
  const action = textField(
    "action",
    "What should happen?",
    "Prepare an onboarding plan and confirm laptop delivery",
  );
  if (pendingGoal) action.value = pendingGoal.slice(0, 300);
  const domain = selectField(
    "code",
    "ServiceNow area",
    Object.entries(catalog.domains).map(([k, v]) => [k, k + " · " + v.name]),
  );
  if (!prior) {
    const guess = matchesFor(rows, action.value)[0];
    if (guess) domain.value = guess.code;
  }
  const pattern = selectField(
    "pattern",
    "Automation pattern",
    Object.entries(catalog.patterns).map(([id, v]) => [id, v[0]]),
  );
  textField(
    "input",
    "Required records or systems",
    "Approved hire record and equipment request",
  );
  textField(
    "test",
    "How will you verify success?",
    "Confirm a single delivery before the start date",
  );
  const group = node(form, "fieldset");
  node(group, "legend", "ServiceNow out-of-box agents");
  node(
    group,
    "p",
    "Select up to three supporting agents. Confirm release, installation, licensing and roles in your instance. Suggestions use keyword matches.",
  );
  const choices = node(group, "div");
  function draw() {
    choices.replaceChildren();
    const candidates = Object.values(catalog.packaged).filter(
      (r) => r.code === domain.value,
    );
    if (!candidates.length)
      node(
        choices,
        "p",
        "No named agent verified in this catalog for this area. Check ServiceNow before proposing custom work.",
      );
    for (const r of candidates) {
      const row = node(choices, "label", "", "check");
      const input = node(row, "input");
      input.type = "checkbox";
      input.name = "selected";
      input.value = r.name;
      input.checked = !!prior?.selected.includes(r.name);
      row.append(r.name);
      node(row, "small", "", "suggestion");
      node(choices, "p", r.purpose);
    }
    if (candidates.length)
      node(
        choices,
        "a",
        "Check ServiceNow agent documentation · Zurich ↗",
      ).href = catalog.agentSources[domain.value];
    suggest();
  }
  function suggest() {
    const phrase = (title.value + " " + action.value).toLowerCase();
    for (const input of choices.querySelectorAll("input")) {
      input.nextElementSibling.textContent = catalog.packaged[
        input.value
      ].keywords.some((k) => phrase.includes(k))
        ? " · Suggested"
        : "";
    }
  }
  domain.onchange = draw;
  title.oninput = action.oninput = suggest;
  draw();
  node(form, "h2", "Is a specialist needed?");
  node(
    form,
    "p",
    "Leave the gap blank if standard configuration covers the work. A gap creates a proposed custom specialist. Check whether a simple workflow can do it first.",
  );
  textField(
    "gap",
    "What is missing? (optional)",
    "Match equipment delivery status to the hire start date",
    false,
  );
  textField(
    "name",
    "Custom specialist name (optional)",
    "Defaults to your use case name + specialist",
    false,
  );
  const error = node(form, "p");
  error.setAttribute("role", "alert");
  node(form, "button", "Continue to planning →", "primary").type = "submit";
  form.onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const details = {
      ...Object.fromEntries(data),
      selected: data.getAll("selected"),
    };
    if (details.name.trim() && !details.gap.trim()) {
      error.textContent = "Explain the gap this specialist would cover.";
      return;
    }
    const c = customCase(catalog, details);
    if (!c) {
      error.textContent =
        "Check the required fields and select at most three agents.";
      return;
    }
    const answers = prior ? state.answers : null;
    pendingGoal = "";
    start(c, c.action, details);
    if (answers && prior.code === details.code) {
      state.answers = answers;
      save();
    }
  };
}
