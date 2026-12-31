function howTo(id) {
  heading(
    "Getting started",
    "How to use AgentAtlas",
    "Choose a task to see a worked example. Then open its planner and answer the questions for your team. Use fictional records for practice.",
  );
  resume();
  const panel = node(root, "section", "", "panel");
  node(panel, "h2", "Find a walkthrough");
  const search = node(node(panel, "label", "Search by task or team"), "input");
  search.type = "search";
  search.placeholder = "Try SAP, onboarding or voicebot";
  const status = node(panel, "p");
  status.setAttribute("role", "status");
  const select = node(node(panel, "label", "Choose a use case"), "select");
  const example = node(panel, "article");
  function show(c) {
    example.replaceChildren();
    if (!c) return;
    const d = c.discovery || c.domain;
    const voice = c.code === "Voice";
    const [choice, reason] =
      c.id === "sap"
        ? [
            "Corporate identity provider",
            "Confirm that SAP uses corporate sign-in before routing the reset.",
          ]
        : d.options[0];
    node(example, "h2", c.title);
    node(example, "p", c.action);
    const steps = node(example, "ol");
    function step(title, body) {
      const item = node(steps, "li");
      node(item, "strong", title);
      node(item, "div", body);
    }
    step(
      c.id === "sap" ? "Who manages the password?" : d.question,
      "For practice, choose “" +
        choice +
        "”. " +
        reason +
        (c.id === "hire"
          ? " Select IT · Laptop to include equipment delivery."
          : ""),
    );
    step(
      "Check access and ownership",
      "Records needed — " +
        c.input +
        ". Verify licensing for " +
        c.capability +
        ". Ask the " +
        c.domain.owner +
        " to review results. Leave anything uncertain as “Not confirmed”.",
    );
    if (voice)
      step(
        "Plan the call handoff",
        "Try a four-minute call and select “Transfer to a person”. Verify live transfer and privacy approval separately. Test what happens if the queue is unavailable.",
      );
    step(
      "Estimate monthly usage",
      "Try 500 tickets per month" +
        (voice ? " with one call per ticket" : "") +
        ". Choose only the skills you plan to use. If a skill applies to half the tickets, set its coverage to 50% (250 tickets).",
    );
    step(
      "Select “Build my blueprint”",
      "Follow the flow from intake to resolution. Open Agents to see what you can reuse and where a custom specialist may be needed. Check any open questions before a pilot.",
    );
    step("Test the result", c.test + ".");
    button(
      example,
      "Open this planner →",
      () => {
        if (
          current() &&
          !confirm("Replace your current plan and answers with this use case?")
        )
          return;
        start(c);
      },
      "primary",
    );
  }
  function filter() {
    const term = search.value.trim().toLowerCase();
    const matches = rows.filter((c) =>
      [c.code, c.domain.name, c.title, ...c.aliases, c.capability, c.action]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
    select.replaceChildren();
    for (const c of matches)
      node(select, "option", c.code + " · " + c.title).value = c.id;
    select.disabled = !matches.length;
    status.textContent = matches.length
      ? matches.length + " of " + rows.length + " walkthroughs"
      : "No matches. Try a shorter search or create a custom use case below.";
    const chosen = matches.find((c) => c.id === id) || matches[0];
    if (chosen) select.value = chosen.id;
    show(chosen);
  }
  select.onchange = () => {
    id = select.value;
    show(rows.find((c) => c.id === id));
  };
  search.oninput = filter;
  filter();
  function extra(title, body, label, page) {
    const card = node(root, "section", "", "panel");
    node(card, "h2", title);
    node(card, "p", body);
    node(card, "a", label).href = "#" + page;
  }
  extra(
    "Need a custom use case?",
    "For example, coordinate laptop delivery before a new hire starts. Choose the service area, describe the records and desired result, and select packaged agents that fit. If delivery tracking is missing, name a custom specialist “Delivery coordinator” and explain how it checks arrival against the start date. Continue to planning and review the proposed agents.",
    "Create a custom use case →",
    "custom",
  );
  extra(
    "Just estimating usage?",
    "Open Tokenomics, enter monthly ticket volume and choose a skill. Change the percentage of tickets using it and compare the projected usage and workload reduction. Check estimates against pilot results before budgeting.",
    "Open Tokenomics →",
    "calculator",
  );
}
