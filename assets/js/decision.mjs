export function advise(platform, answers) {
  const { task, data, mode, external, custom, approval, volume, minutes } =
    answers;
  const t = platform.tasks[task];
  const missing = t.inputs
    .filter((id) => !data.includes(id))
    .map((id) => platform.inputs[id]);
  const blocked = missing.length > 0;
  const warnings = [];
  if (blocked)
    warnings.push(
      "Missing required evidence — " +
        missing.join(", ") +
        ". Use manual review until this is available.",
    );
  if (external)
    warnings.push(
      "External access is unverified. Confirm an approved connector, read scope and failure handling before using external records.",
    );
  if (!approval)
    warnings.push(
      "Unreviewed actions are outside this pilot. A named reviewer is required before any change.",
    );
  const classify = (id, kind, why) => [
    platform.sources[id].name,
    kind,
    why,
    id,
  ];
  const mapping = t.sources.map((id) =>
    classify(id, "Native candidate", platform.sources[id].description),
  );
  mapping.push(
    classify(
      "flow",
      "Configuration",
      "Route draft outputs to the assigned analyst. Escalate incomplete evidence.",
    ),
  );
  if (data.includes("cmdb"))
    mapping.push(
      classify(
        "cmdb",
        "Configuration",
        "Verify the affected service and record relationships before adding context.",
      ),
    );
  if (external)
    mapping.push(
      classify(
        "hub",
        "Integration",
        "Check available spokes and entitlement. Use a reviewed snapshot until access is approved.",
      ),
    );
  if (custom)
    mapping.push(
      classify(
        task === "assign" ? "studio" : "skills",
        "Custom candidate",
        "Only prototype a tailored workflow if a comparison demonstrates a gap in the standard option.",
      ),
    );
  const available =
    data.map((id) => platform.inputs[id]).join(", ") || "No inputs selected";
  const estimate =
    volume > 0 && minutes > 0
      ? ((volume * minutes) / 60).toLocaleString("en-US", {
          maximumFractionDigits: 1,
        }) +
        " gross hours per month at " +
        volume +
        " tickets × " +
        minutes +
        " minutes saved. Excludes review, rework and licensing."
      : "Enter monthly ticket volume and minutes saved to estimate gross hours.";
  const sections = [
    ["Pattern", blocked ? "Manual review" : t.pattern, t.tip],
    [
      "Proposed role",
      blocked ? "Service desk analyst" : t.role,
      "A design role, not a packaged agent. " +
        (mode === "assist"
          ? "Present suggestions only."
          : "Prepare a draft for the analyst. No automatic updates."),
    ],
    [
      "Context & tools",
      t.sources.map((id) => platform.sources[id].name).join(" + "),
      "Selected inputs — " +
        available +
        ". " +
        (task === "search" && data.includes("history")
          ? "Test similar-ticket retrieval separately against de-identified history. "
          : "") +
        "Use only records the current user may read.",
    ],
    [
      "PromptOps",
      task === "assign" ? "Classification policy" : "Draft instructions · v1",
      t.prompt + " Version changes and keep a rollback baseline.",
    ],
    [
      "EvalOps",
      "Compare against manual review",
      t.test +
        " Include missing data and conflicting evidence in the test set.",
    ],
    [
      "Governance",
      "Human approval required",
      "Assign an incident owner. Log evidence and decisions. Stop on any permission violation. Review the use case with the AI governance owner.",
    ],
    [
      "AI FinOps",
      "Time and cost",
      estimate +
        " Compare total AI, integration and review spend per successfully handled ticket with the current process.",
    ],
    [
      "Rollout",
      "Pilot before scaling",
      "Confirm release, installed apps, entitlements and roles. Test on synthetic records in a sandbox. Run a supervised pilot and revert to manual work on unsafe results.",
    ],
  ];
  return {
    headline: blocked
      ? "Start with data readiness"
      : warnings.length
        ? "Resolve dependencies before piloting"
        : "Start with " + platform.sources[t.sources[0]].name,
    warnings,
    mapping,
    sections,
  };
}
