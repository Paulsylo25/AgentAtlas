export function expandCatalog(config, platform) {
  const roles = {
    assign: ["context", "routing", "quality"],
    search: ["context", "evidence", "quality"],
    summary: ["context", "evidence", "quality"],
    notes: ["context", "evidence", "quality"],
  };
  const categories = {
    assign: "Service routing",
    search: "Knowledge support",
    summary: "Shift handoff",
    notes: "Incident resolution",
  };
  const catalog = structuredClone(config);
  for (const [key, t] of Object.entries(platform.tasks)) {
    const source = platform.sources[t.sources[0]];
    for (const id of t.sources)
      catalog.links[id] = [platform.sources[id].name, platform.sources[id].url];
    catalog.cases[key] = {
      title: t.name,
      category: categories[key],
      pattern: t.pattern,
      roles: roles[key],
      point: t.role,
      connector: source.name,
      tool: "ServiceNow ITSM",
      why: t.tip,
      assumption:
        "Assess the packaged capability first. The proposed role may need only configuration.",
      dependencies: [
        "Confirm installed applications, release, roles and licenses.",
        ...t.inputs.map((k) => platform.inputs[k]),
        t.prompt,
      ],
      units: [
        [source.name, true],
        ["Record access controls", true],
        ["Analyst review flow", true],
        ["Team-specific evidence checks", false],
      ],
      checks: t.test,
      metric:
        "Compare cost per reviewed ticket and time saved against the current workflow.",
      links: t.sources,
    };
  }
  return catalog;
}
export function classify(goal) {
  const s = goal.toLowerCase();
  if (
    /\bsap\b/.test(s) &&
    /password|passcode|credentials?/.test(s) &&
    /reset|forgot|recover|change/.test(s)
  ) {
    if (/\b(sso|entra|okta|federated)\b|single sign.on/.test(s)) return "sso";
    if (/s\/4|s4hana|successfactors|ariba|unknown/.test(s)) return "unknown";
    return "ecc";
  }
  if (/password|credentials?|\bsap\b/.test(s)) return null;
  if (/portal search|search .*portal|find .*form/.test(s))
    return "portalSearch";
  if (
    /user feedback|customer feedback|survey comments|employee feedback|ux feedback/.test(
      s,
    )
  )
    return "feedback";
  if (
    /employee onboarding|new hire|hr onboarding|onboard.*employee|onboard.*staff/.test(
      s,
    )
  )
    return "onboard";
  if (/hr polic|leave polic|employee polic|benefits polic/.test(s))
    return "policyHelp";
  if (/outage (update|communication|notice)|updates? .*outage/.test(s))
    return "outage";
  if (/change risk|change review|review .*change request/.test(s))
    return "changeReview";
  if (/resolution notes|close a ticket|closure notes/.test(s)) return "notes";
  if (/summari|handoff|hand.over|shift hand/.test(s)) return "summary";
  if (/rout(e|ing)|assign|triage/.test(s)) return "assign";
  if (/knowledge|find a fix|similar tickets|troubleshoot|suggest a fix/.test(s))
    return "search";
  return null;
}
export function estimate(units) {
  const nativeCount = units.filter(([, native]) => native).length;
  const native = Math.round((100 * nativeCount) / units.length);
  return { nativeCount, native, custom: 100 - native };
}
