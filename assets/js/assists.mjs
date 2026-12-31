// ServiceNow Now Assist Overview, effective March 12, 2025, section 2.1.
// Each entry is [short label, assists per counted unit, source page].
export const assistRates = {
  workflow: ["Agentic workflow", null, 4],
  now: ["Skill Kit · Now LLM custom call", null, 8],
  external: ["Skill Kit · external LLM custom call", 1, 8],
  summary: ["Eligible record summary (case, incident, change, etc.)", 1, 8],
  call: ["Chat or call summary", 1, 5],
  topic: ["Virtual Agent topic completed", 10, 7],
  incident: ["Incident lookup including follow-up requests", 5, 6],
  notes: ["Resolution notes generated", 1, 7],
  change: ["Change risk explanation", 1, 5],
  search: ["AI Search answer card", 1, 7],
  order: ["Multi-turn catalog order completed", 10, 6],
  panel: ["Now Assist panel conversation", 5, 6],
  alert: ["Alert analysis", 1, 4],
  investigate: ["Alert investigation", 1, 4],
  app: ["Application generated", 2500, 4],
  appSummary: ["Application summary", 5, 4],
  adr: ["Architecture decision record summary", 5, 4],
  advanced: ["Advanced auto evaluation", 4000, 4],
  extra: ["Auto evaluation record above included limit", 1, 4],
  basic: ["Basic auto evaluation", 250, 5],
  item: ["Catalog item generation", 250, 5],
  chat: ["Chat reply suggestion", 5, 5],
  ci: ["CI summary", 1, 5],
  complete: ["Accepted autocomplete suggestion", 5, 5],
  edit: ["Accepted code edit", 5, 5],
  explain: ["Code explanation or summary", 5, 5],
  code: ["Code generation request", 5, 5],
  contract: ["Contract analysis", 50, 5],
  correlation: ["Correlation insights", 5, 5],
  chart: ["Data visualization generated", 250, 5],
  fields: ["Document field extraction (up to 25 fields/request)", 10, 5],
  tables: ["Document table extraction (up to 10 columns/request)", 10, 5],
  questions: ["Document Q&A (up to 15 questions/request)", 10, 5],
  doc: ["Document summary", 5, 5],
  email: ["Email reply suggestion", 5, 6],
  ui: ["Saved UI generation", 1000, 6],
  feedback: ["Workspace feedback summary", 10, 6],
  filter: ["Semantic filter sample phrases", 1, 6],
  flow: ["Flow generation including previews", 500, 6],
  recommend: ["Accepted flow suggestion", 10, 6],
  growth: ["Growth plan generated", 5, 6],
  invoice: ["Invoice case summary", 1, 6],
  journey: ["Journey generation", 10, 6],
  article: ["Knowledge article generation", 10, 6],
  duplicate: ["Duplicate CI conversation", 5, 6],
  matter: ["Matter summary", 1, 6],
  metadata: ["Contract metadata extraction", 20, 6],
  synthesis: ["Multi-context synthesized answer", 1, 6],
  playbook: ["Playbook generation from text", 2500, 7],
  image: ["Playbook generation with images", 2500, 7],
  activity: ["Accepted playbook recommendation", 10, 7],
  navigate: ["Platform navigation request", 1, 7],
  post: ["Security post-incident analysis", 1, 7],
  procurement: ["Procurement case summary", 1, 7],
  project: ["Project summary", 10, 7],
  steps: ["Recommended resolution steps", 5, 7],
  refine: ["Text refinement", 1, 7],
  rpa: ["RPA bot generation including previews", 500, 7],
  bridge: ["Service Bridge map generated", 500, 7],
  graph: ["Service Graph Connector diagnosis", 1, 7],
  spoke: ["Action generated in a spoke", 500, 8],
  story: ["Story generation conversation", 5, 8],
  subflow: ["Conversational subflow or action completed", 10, 8],
  synthetic: ["Synthetic record (up to 100 per dataset)", 1, 8],
  test: ["Text-to-test generation", 50, 8],
  work: ["Work notes analysis", 250, 8],
};
function count(n) {
  if (!/^\d+$/.test(String(n)) || !Number.isSafeInteger(Number(n)))
    throw Error("Enter whole numbers of zero or more.");
  return Number(n);
}
export function workflowUnits(n) {
  const actions = count(n),
    remainder = actions % 20;
  return (
    Math.floor(actions / 20) * 150 +
    (actions > 0 && !remainder
      ? 0
      : remainder <= 4
        ? 25
        : remainder <= 8
          ? 50
          : 150)
  );
}
export function assistEstimate(a) {
  const source =
    "ServiceNow · Now Assist Overview · 12 March 2025 · §2.1, pp. 4–8. Confirm the schedule and shared account pool in your contract.";
  const items = a.skills || [];
  if (!items.length)
    return [
      source,
      "Assist usage unestimated. Select the metered actions your design actually invokes. Tokens alone do not establish Assist usage.",
    ];
  const volume = count(a.volume),
    lines = [];
  const fmt = (n) => n.toLocaleString("en-US");
  let monthly = 0;
  for (const row of items) {
    if (!Object.hasOwn(assistRates, row.id))
      throw Error("Choose a listed action.");
    const [label, rate, page] = assistRates[row.id];
    const units =
      row.id === "workflow"
        ? workflowUnits(row.size)
        : row.id === "now"
          ? Math.max(1, Math.ceil(count(row.size ?? 1000) / 1000))
          : rate;
    const coverage = count(row.coverage ?? 100);
    if (coverage > 100) throw Error("Coverage cannot exceed 100%.");
    const qty =
      count(row.qty) *
      (row.period === "month" ? 1 : Math.round((volume * coverage) / 100));
    monthly = count(monthly + qty * units);
    const detail =
      row.id === "workflow"
        ? " · " + row.size + " actions/run"
        : row.id === "now"
          ? " · " + (row.size ?? 1000) + " output tokens/call assumed"
          : "";
    lines.push(
      label +
        detail +
        " (p. " +
        page +
        ") — " +
        fmt(qty) +
        " × " +
        fmt(units) +
        " = " +
        fmt(qty * units) +
        " Assists/month",
    );
  }
  const annual = count(monthly * 12);
  const report = [
    fmt(monthly) +
      " Assists/month · " +
      fmt(annual) +
      " Assists/year at constant volume",
    ...lines,
  ];
  if (a.pool !== "" && a.pool != null) {
    const balance = count(a.pool) - annual;
    report.push(
      fmt(Math.abs(balance)) +
        (balance < 0 ? " Assists above" : " Assists remaining in") +
        " the annual allocation for this plan.",
    );
  }
  if (items.some((r) => r.id === "now"))
    report.push(
      "Planning assumption · Round each Now LLM custom call up in 1,000-output-token blocks, minimum one. The PDF says longer calls count multiple times without specifying rounding.",
    );
  if (items.some((r) => r.id === "workflow"))
    report.push(
      "Per workflow · 0–4 actions = 25, 5–8 = 50, 9–20 = 150 Assists. Start a new run after 20 actions, completion or one hour of inactivity.",
    );
  if (items.some((r) => r.id === "panel"))
    report.push(
      "Start a new panel conversation when intent changes or after one hour of inactivity.",
    );
  return [...report, source];
}
