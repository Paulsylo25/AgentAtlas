function caseMap(parent, c, plan) {
  const pattern = catalog.patterns[c.pattern][0];
  const branches = plan.roles.map(([name, purpose]) => [
    name,
    "ServiceNow OOTB",
    purpose + " Check availability in your instance.",
  ]);
  if (plan.gap)
    branches.push([
      plan.specialist,
      "Proposed custom",
      "Consider only if existing features cannot cover this work — " + plan.gap,
    ]);
  if (!branches.length)
    branches.push([
      "Workflow only",
      "Check coverage",
      "No packaged agent is mapped and no custom agent is proposed. Review the workflow with your administrator.",
    ]);
  const flow = node(parent, "div", "", "planFlow agentMap");
  drawSankey(
    flow,
    ["Use case", "Pattern", "Agent options", "Review", "Outcome"],
    [
      [[c.title, c.code, "Required records — " + c.input]],
      [[pattern, "Automation", c.capability + " · " + plan.context]],
      branches,
      [
        [
          c.domain.owner,
          "Human review",
          "Review the proposed result before acting. " + c.test,
        ],
      ],
      [
        [
          c.test,
          "Pilot test",
          c.action +
            ". Record the review decision and keep unresolved work open.",
        ],
      ],
    ],
    {
      description:
        "Each ribbon shows one possible contribution to the case. Select an agent to trace its role. Width does not represent usage or cost.",
      summary: c.action + " · " + c.test,
      review: c.domain.owner,
      test: c.test,
    },
  );
  if (plan.gap)
    flow
      .querySelectorAll(".lane")[2]
      .querySelector("button:last-child")
      .classList.add("customBranch");
}
function agentExplorer() {
  const panel = node(root, "section", "", "panel");
  node(panel, "h2", "Where do agents fit?");
  const active = current();
  const select = node(node(panel, "label", "Explore a use case"), "select");
  const cases = active?.id === "custom" ? [active, ...rows] : rows;
  for (const c of cases)
    node(select, "option", c.code + " · " + c.title).value = c.id;
  select.value = active?.id || rows[0].id;
  const preview = node(panel, "div");
  function show() {
    const c = cases.find((item) => item.id === select.value);
    const same = c.id === active?.id;
    const plan = architecture(
      catalog,
      c,
      same ? state.answers : defaults().answers,
    );
    preview.replaceChildren();
    node(preview, "p", (same ? "Your plan" : "Example") + " · " + c.capability);
    node(preview, "p", c.action);
    if (!plan.roles.length)
      node(
        preview,
        "p",
        "No packaged agent is mapped here. Check ServiceNow coverage before deciding to build.",
      );
    caseMap(preview, c, plan);
    button(
      preview,
      same ? "Return to my plan →" : "Plan this case →",
      () => {
        if (same) return go(state.ready ? "workspace" : "questions");
        if (
          active &&
          !confirm("Replace your current plan and answers with this case?")
        )
          return;
        start(c);
      },
      "primary",
    );
  }
  select.onchange = () => show();
  show();
  node(root, "h2", "Browse packaged agents");
  return (c, name) => {
    select.value = c.id;
    show();
    const target = Array.from(preview.querySelectorAll(".cards button")).find(
      (b) => b.querySelector("span").textContent === name,
    );
    if (target) {
      target.click();
      target.focus();
      target.scrollIntoView({ block: "center", inline: "center" });
    }
  };
}
