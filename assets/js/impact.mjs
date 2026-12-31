// Illustrative planning profiles, independent of the ServiceNow Assist schedule.
// Tokens per execution (low/high), minutes saved, and eligible self-service success %.
const profiles = [
  [
    "summary call ci invoice matter procurement project doc appSummary adr feedback",
    "Record summarizer",
    "Condense approved records for human review.",
    1000,
    3000,
    2,
    0,
  ],
  [
    "notes post refine article story",
    "Documentation assistant",
    "Draft notes for review before saving.",
    800,
    2400,
    2,
    0,
  ],
  [
    "chat email steps incident",
    "Resolution advisor",
    "Suggest a response or next action to the analyst.",
    900,
    2500,
    3,
    0,
  ],
  [
    "topic panel subflow",
    "Self-service coordinator",
    "Handle eligible conversations and transfer unresolved requests.",
    1800,
    5400,
    1,
    40,
  ],
  [
    "order",
    "Catalog ordering assistant",
    "Validate the requested item and route exceptions to fulfillment.",
    1500,
    4500,
    1,
    30,
  ],
  [
    "search synthesis",
    "Knowledge guide",
    "Find permitted answers and offer human help when needed.",
    800,
    2200,
    1,
    20,
  ],
  [
    "workflow",
    "Workflow coordinator",
    "Orchestrate verified steps and escalate failed actions.",
    600,
    1800,
    2,
    0,
  ],
  [
    "alert investigate correlation graph duplicate",
    "Operations analyst",
    "Review operational signals and flag anomalies.",
    900,
    2800,
    2,
    0,
  ],
  [
    "change work",
    "Risk and evidence reviewer",
    "Check supporting evidence and highlight gaps.",
    1200,
    3600,
    2,
    0,
  ],
  [
    "contract fields tables questions metadata",
    "Document analyst",
    "Extract approved evidence for validation.",
    1600,
    5200,
    3,
    0,
  ],
  [
    "now external",
    "Custom skill coordinator",
    "Confirm the custom skill scope and fallback with the owner.",
    800,
    2500,
    0,
    0,
  ],
  [
    "advanced extra basic synthetic test",
    "Evaluation coordinator",
    "Run evaluation or data preparation separately from ticket handling.",
    null,
    null,
    0,
    0,
  ],
  [
    "app item complete edit explain code chart ui filter flow recommend growth journey playbook image activity rpa bridge spoke",
    "Development assistant",
    "Assist with development and configuration outside ticket processing.",
    null,
    null,
    0,
    0,
  ],
  [
    "navigate",
    "Navigation guide",
    "Direct users to an approved destination.",
    300,
    900,
    0,
    0,
  ],
];
export const impactMap = new Map();
for (const [ids, agent, task, low, high, minutes, success] of profiles)
  for (const id of ids.split(" "))
    impactMap.set(id, { agent, task, low, high, minutes, success });
const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });
function valid(n, max = 10000000) {
  if (!/^\d+$/.test(String(n)) || Number(n) > max)
    throw Error("Check ticket counts, quantities and percentages.");
  return Number(n);
}
export function forecast(a) {
  const volume = valid(a.volume);
  const baseline = valid(a.baseline ?? 10, 1440);
  if (!baseline) throw Error("Handling time must be at least one minute.");
  let low = 0,
    high = 0,
    missing = false,
    deflected = 0,
    saved = 0;
  const details = [],
    agents = new Set(),
    unknown = new Set();

  for (const row of a.skills ?? []) {
    const p = impactMap.get(row.id);
    if (!p) throw Error("Select a supported skill.");
    const qty = valid(row.qty);
    const monthly = row.period === "month";
    const coverage = valid(row.coverage ?? 100, 100);
    const tickets = monthly ? 0 : Math.round((volume * coverage) / 100);
    const executions = monthly ? qty : tickets * qty;
    if (!executions) continue;
    const factor = row.id === "workflow" ? Math.max(1, valid(row.size)) : 1;
    if (p.low === null) {
      missing = true;
      unknown.add(p.agent);
    } else {
      low += p.low * factor * executions;
      high += p.high * factor * executions;
      if (!Number.isSafeInteger(high * 12))
        throw Error("Reduce the volume or split this estimate.");
    }
    agents.add(p.agent + " — " + p.task);
    if (p.low !== null)
      details.push(
        p.agent +
          " · " +
          fmt(executions) +
          " executions × " +
          fmt(p.low * factor) +
          "–" +
          fmt(p.high * factor) +
          " assumed tokens per execution.",
      );
    if (monthly || !tickets) continue;
    const success = valid(row.success ?? p.success, 100);
    const minutes = valid(row.minutes ?? p.minutes, 1440);
    deflected = Math.max(deflected, Math.round((tickets * success) / 100));
    saved = Math.max(saved, tickets * minutes);
    {
      details.push(
        p.agent +
          " · " +
          fmt(tickets) +
          " eligible tickets × " +
          success +
          "% completion without an analyst · " +
          minutes +
          " minutes saved per assisted ticket.",
      );
    }
  }
  const remaining = volume - deflected;
  const savedMinutes = volume
    ? deflected * baseline +
      Math.min(remaining * baseline, (saved * remaining) / volume)
    : 0;
  const percent = volume ? fmt((100 * deflected) / volume) + "%" : "N/A";
  const effort = volume
    ? fmt((100 * savedMinutes) / (volume * baseline)) + "%"
    : "N/A";
  const tokens =
    missing && high === 0
      ? "Unestimated"
      : fmt(low) + "–" + fmt(high) + (missing ? " (partial)" : "");
  const lines = [
    "Planning scenario · " +
      fmt(volume) +
      " tickets/month at " +
      baseline +
      " minutes of manual work each.",
    percent +
      " fewer manually handled tickets · " +
      fmt(deflected) +
      " avoided · " +
      fmt(remaining) +
      " remaining.",
    effort +
      " less handling time · " +
      fmt(savedMinutes / 60) +
      " hours saved per month.",
    tokens + " estimated model tokens/month.",
    ...(high
      ? [
          fmt(low * 12) +
            "–" +
            fmt(high * 12) +
            " model tokens/year at constant volume" +
            (missing ? " (partial)." : "."),
        ]
      : []),
    ...Array.from(
      unknown,
      (n) =>
        "No token profile for " + n + ". Obtain usage data before budgeting.",
    ),
    ...details,
    "Overlap rule · Use the largest avoided ticket count and the largest time saving, applied proportionally to the remaining queue. Repeated calls add consumption only.",
    "Suggested agent roles",
    ...agents,
  ];
  return {
    percent,
    effort,
    tokens,
    deflected,
    remaining,
    low,
    high,
    lines,
    agents: [...agents],
  };
}
