const get = (id) => document.getElementById(id);
const form = get("brief"),
  steps = [...form.querySelectorAll("fieldset")];
const fields = form.elements,
  report = get("report");
let index = 0,
  downloadText = "";
function show(i) {
  index = i;
  form.hidden = false;
  get("blueprint").hidden = true;
  steps.forEach((step, n) => {
    step.hidden = n !== i;
    step.disabled = n !== i;
  });
  get("stage").textContent = "Step " + (i + 1) + " of " + steps.length;
  get("next").textContent = i === 2 ? "Build my blueprint" : "Continue";
  get("back").hidden = i === 0;
  if (i > 0 || document.activeElement !== document.body)
    steps[i].querySelector("input,select").focus();
}
function example() {
  get("example").textContent =
    "Example — " + platform.tasks[fields.task.value].example;
}
fields.task.onchange = example;
example();
show(0);
get("back").onclick = () => show(index - 1);
get("edit").onclick = () => {
  show(0);
  fields.task.focus();
};
function add(parent, tag, label) {
  const node = document.createElement(tag);
  node.textContent = label;
  parent.append(node);
  return node;
}
function save(name, content) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
  );
  link.download = name + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
get("save").onclick = () => save("AgentAtlas-blueprint", downloadText);
form.onsubmit = (event) => {
  event.preventDefault();
  if (index < 2) {
    show(index + 1);
    return;
  }
  steps.forEach((step) => (step.disabled = false));
  const data = new FormData(form);
  const answers = Object.fromEntries(data);
  answers.data = data.getAll("data");
  const { headline, warnings, mapping, sections } = advise(platform, answers);
  report.replaceChildren();
  const task = platform.tasks[answers.task];
  const lines = [];
  function write(tag, label) {
    lines.push(label);
    return add(report, tag, label);
  }
  write(
    "strong",
    platform.name + " · " + platform.product + " · " + platform.process,
  );
  write("h3", task.name);
  if (answers.story.trim()) write("p", answers.story.trim());
  write(
    "p",
    headline +
      ". This is a planning example. Confirm availability on your instance.",
  );
  for (const warning of warnings) write("p", warning).className = "blocked";
  const options = (kind) =>
    mapping
      .filter((m) => m[1] === kind)
      .map((m) => m[0])
      .join(", ");
  const blocked = task.inputs.some((k) => !answers.data.includes(k));
  const diagram = add(report, "div", "");
  diagram.className = "planFlow";
  drawSankey(
    diagram,
    ["Task", "Approach", "Capabilities", "Responsible role", "Decision"],
    [
      [[task.name, "Goal", task.example]],
      [[sections[0][1], "Workflow", task.tip]],
      mapping
        .filter((m) => m[1] === "Native candidate")
        .map(([name, , why]) => [name, "Check availability", why]),
      [[sections[1][1], "Proposed role", sections[1][2]]],
      [
        [
          blocked ? "Manual review" : "Analyst approval",
          "Human decision",
          warnings.join(" ") || task.test,
        ],
      ],
    ],
  );
  lines.push(
    ...answerGuide(add(report, "div", ""), [
      blocked
        ? "Keep this task with a service desk analyst until the missing records are available."
        : task.role + ". " + sections[1][2],
      options("Configuration") + ". Use existing review and access rules.",
      "Check your licenses for " + options("Native candidate") + ".",
      answers.custom
        ? "Assess " +
          options("Custom candidate") +
          " only if the standard feature falls short."
        : "No custom work assumed. Test the standard option first.",
      options("Integration") ||
        "Use the selected ServiceNow records. No external connector selected.",
      blocked
        ? "Collect the missing evidence → check permissions → request manual review."
        : "Read permitted records → " +
          task.prompt +
          " → Send to the analyst for approval.",
      blocked
        ? "Estimate deferred until required data is available."
        : tokenExample(task.tokenExample, answers.volume),
      sections.find((s) => s[0] === "Governance")[2] + " " + task.test,
    ]),
  );
  write("h3", "Implementation options");
  for (const [title, kind, why] of mapping)
    write("p", kind + " · " + title + " — " + why);
  write("h3", "Design decisions");
  const branches = add(report, "div", "");
  branches.className = "branches";
  add(branches, "div", task.name).className = "origin";
  const routes = add(branches, "div", "");
  routes.className = "routes";
  sections.forEach(([label, title, detail], i) => {
    const row = add(routes, "details", "");
    row.className = "branch";
    row.style.setProperty(
      "--ink",
      ["var(--aa-ink)", "var(--aa-teal)", "var(--aa-blue)"][i % 3],
    );
    const summary = add(row, "summary", "");
    add(summary, "span", label);
    summary.append(" " + title);
    add(row, "p", detail);
    lines.push(label + " — " + title + "\n" + detail);
  });
  write("h3", "Check the official guidance");
  for (const id of new Set([...mapping.map((m) => m[3]), "control", "usage"])) {
    const item = platform.sources[id];
    const a = add(report, "a", item.name + " ↗");
    a.href = item.url;
    lines.push(item.name + " " + item.url);
  }
  downloadText = lines.join("\n\n");
  form.hidden = true;
  get("blueprint").hidden = false;
  get("blueprint").querySelector("h2").focus();
};
const feedback = get("comments");
feedback.hidden = false;
feedback.onsubmit = (event) => {
  event.preventDefault();
  const f = new FormData(feedback);
  save(
    "AgentAtlas-feedback",
    [f.get("topic"), f.get("rating"), f.get("comment")].join("\n\n"),
  );
};
