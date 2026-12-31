const caveat =
  "Illustrative scenario only. ServiceNow’s March 2025 guide supplies Assist rates. Token ranges and productivity assumptions are examples. Validate them against a production pilot before forecasting savings.";
function productionReport(a) {
  if (!a.skills?.length) return assistEstimate(a);
  const lines = forecast(a).lines;
  return [
    caveat,
    ...lines.slice(0, lines.indexOf("Suggested agent roles")),
    ...assistEstimate(a),
  ];
}
function assistEditor(parent, a, changed) {
  const section = node(parent, "section", "", "meterBox");
  node(section, "h2", "Which skills will you use?");
  node(
    section,
    "p",
    "Choose the skills planned for these tickets. Count only separately metered actions. Use the assumptions to adjust how many tickets each skill reaches.",
  );
  a.skills ??= [];
  const rows = node(section, "div");
  const actions = node(section, "div", "", "buttons");
  const settings = node(section, "details");
  node(settings, "summary", "Handling time and annual Assist allocation");
  const baseline = number(
    settings,
    "Current minutes per ticket",
    a.baseline ?? 10,
    (v) => (a.baseline = v),
    1440,
  );
  baseline.min = 1;
  const pool = number(
    settings,
    "Annual Assists allocated to this plan (optional)",
    a.pool ?? "",
    (v) => (a.pool = v),
    100000000000000,
  );
  pool.required = false;
  const result = node(section, "div", "", "assistResult");
  result.setAttribute("aria-live", "polite");
  function update() {
    result.replaceChildren();
    pool.setCustomValidity("");
    try {
      const report = assistEstimate(a);
      if (!a.skills.length) {
        node(
          result,
          "p",
          "Select a skill to estimate production usage and review responsibilities.",
        );
        return;
      }
      const f = forecast(a);
      node(result, "strong", report[0]);
      const metrics = node(result, "div", "", "meterInputs");
      for (const [num, label] of [
        [f.percent, "Fewer tickets handled manually"],
        [f.effort, "Less manual handling time"],
        [f.tokens, "Model tokens / month"],
      ]) {
        const box = node(metrics, "div");
        node(box, "strong", num);
        node(box, "div", label);
      }
      node(result, "p", caveat);
      for (const line of f.lines.filter(
        (s) =>
          s.includes("eligible tickets ×") ||
          s.includes("assumed tokens per execution"),
      ))
        node(result, "p", line);
      if (a.skills.some((r) => r.id === "now"))
        node(
          result,
          "p",
          "Custom Now LLM calls assume one billable block per call. Verify output length before budgeting.",
        );
      for (const s of f.lines.slice(0, 3)) node(result, "p", s);
      node(result, "h3", "Skill responsibilities");
      for (const agent of f.agents)
        node(result, "p", agent.split(" — ").at(-1));
      const explanation = node(result, "details");
      node(explanation, "summary", "Calculation and Assist breakdown");
      for (const line of [
        ...f.lines.slice(3, f.lines.indexOf("Suggested agent roles")),
        ...report.slice(1),
      ])
        node(explanation, "p", line);
    } catch (e) {
      result.textContent = e.message;
      pool.setCustomValidity(e.message);
    }
  }
  function edit() {
    update();
    changed();
  }
  function number(group, title, value, change, max = 10000000) {
    const el = node(node(group, "label", title), "input");
    el.type = "number";
    el.min = 0;
    el.max = max;
    el.required = true;
    el.value = value;
    el.oninvalid = () => {
      const details = el.closest("details");
      if (details) details.open = true;
    };
    el.oninput = () => {
      change(el.value);
      edit();
    };
    return el;
  }
  function draw() {
    rows.replaceChildren();
    for (const [index, row] of a.skills.entries()) {
      const group = node(rows, "fieldset");
      node(group, "legend", "Skill " + (index + 1));
      const select = node(node(group, "label", "Skill or workflow"), "select");
      for (const [id, [label, rate]] of Object.entries(assistRates)) {
        const option = node(
          select,
          "option",
          label + (rate ? " · " + rate + " Assists" : ""),
        );
        option.value = id;
      }
      select.value = row.id;
      select.onchange = () => {
        a.skills[index] = newSkill(select.value);
        draw();
        changed();
        rows
          .querySelectorAll("fieldset")
          [index].querySelector("select")
          .focus();
      };
      const p = impactMap.get(row.id);
      if (row.id === "workflow")
        number(group, "Actions per run", row.size, (v) => (row.size = v));
      const info = node(group, "details");
      node(info, "summary", "Adjust assumptions");
      const period = node(node(info, "label", "Count frequency"), "select");
      for (const [id, title] of [
        ["request", "Per eligible ticket"],
        ["month", "Monthly total"],
      ]) {
        const o = node(period, "option", title);
        o.value = id;
      }
      period.value = row.period;
      period.onchange = () => {
        row.period = period.value;
        draw();
        changed();
        rows.querySelectorAll("fieldset")[index].querySelector("details").open =
          true;
      };
      number(info, "Executions", row.qty, (v) => (row.qty = v));
      if (row.period === "request") {
        number(
          info,
          "Tickets using this skill (%)",
          row.coverage ?? 100,
          (v) => (row.coverage = v),
          100,
        );
        number(
          info,
          "Eligible tickets resolved without an analyst (%)",
          row.success ?? p.success,
          (v) => (row.success = v),
          100,
        );
        number(
          info,
          "Minutes saved per assisted ticket",
          row.minutes ?? p.minutes,
          (v) => (row.minutes = v),
          1440,
        );
      } else
        node(
          info,
          "p",
          "Monthly actions contribute to usage only. No ticket savings are assumed.",
        );
      node(
        info,
        "p",
        p.low === null
          ? "Token data unavailable for this activity."
          : p.low +
              "–" +
              p.high +
              " illustrative tokens per " +
              (row.id === "workflow"
                ? "action (minimum one planning unit per run)."
                : "execution."),
      );
      button(group, "Remove skill", () => {
        a.skills.splice(index, 1);
        draw();
        changed();
      });
    }
    update();
  }
  function newSkill(id) {
    return {
      id,
      period: impactMap.get(id).low === null ? "month" : "request",
      qty: "1",
      size: id === "now" ? "1000" : "4",
    };
  }
  for (const [id, title] of [
    ["summary", "+ Skill"],
    ["workflow", "+ Workflow"],
    ["now", "+ Custom call"],
  ]) {
    button(actions, title, () => {
      a.skills.push(newSkill(id));
      draw();
      changed();
      rows.lastElementChild.querySelector("select").focus();
    });
  }
  draw();
  return update;
}
function calculator() {
  heading(
    "ServiceNow · Production planning",
    "Estimate ticket savings and usage",
    "Enter your monthly ticket count and choose a skill. See how much work could shift away from analysts and what the plan might consume.",
  );
  const a = {
    volume: "500",
    skills: [{ id: "topic", period: "request", qty: "1" }],
  };
  const box = node(root, "div", "", "panel");
  const volume = node(node(box, "label", "Monthly ticket count"), "input");
  volume.name = "volume";
  volume.type = "number";
  volume.min = 0;
  volume.max = 10000000;
  volume.required = true;
  volume.value = a.volume;
  const refresh = assistEditor(box, a, () => {});
  volume.oninput = () => {
    a.volume = volume.value;
    refresh();
  };
  node(
    box,
    "p",
    "This example resets when you leave. Add skills in Design solution to include the same forecast in a downloaded blueprint.",
  );
}
