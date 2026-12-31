export function catalogRows(catalog) {
  return Object.entries(catalog.domains).flatMap(([code, domain]) =>
    domain.cases.map((c) => ({
      ...c,
      code,
      domain,
      reference: catalog.library.references[c.id],
    })),
  );
}
function words(s) {
  return s
    .toLowerCase()
    .replace(/\bhrsd\b/g, "hr")
    .replace(/\bonboarding\b/g, "onboard")
    .replace(/\bcommunications\b/g, "communication")
    .replace(/\b(incidents|cases|requests|employees|updates|tickets)\b/g, (x) =>
      x.slice(0, -1),
    )
    .split(/[^a-z0-9]+/)
    .filter(
      (x) =>
        x &&
        ![
          "a",
          "the",
          "an",
          "to",
          "for",
          "of",
          "in",
          "and",
          "my",
          "new",
          "using",
          "build",
          "create",
          "automate",
          "servicenow",
        ].includes(x),
    );
}
export function matchesFor(rows, text) {
  const terms = new Set(
    words(
      text.replace(
        /voice[ -]?(?:bots?|agents?|assistants?)\b|conversational ivr/gi,
        "voicebot",
      ),
    ),
  );
  if (terms.has("voicebot")) {
    const voice = rows.filter((c) => c.code === "Voice");
    const hits = voice.filter((c) =>
      [c.title, ...c.aliases].some((alias) =>
        words(alias).every((k) => terms.has(k)),
      ),
    );
    return hits.length ? hits : voice;
  }
  const domainHint =
    terms.has("hr") || terms.has("payroll")
      ? "HRSD"
      : terms.has("customer")
        ? "CSM"
        : terms.has("security")
          ? "SecOps"
          : null;
  return rows
    .filter((c) => !domainHint || domainHint === c.code)
    .map((c) => {
      const scores = [
        c.title,
        ...c.aliases,
        ...(c.reference ? [c.reference.title] : []),
      ].map((label) => {
        const keys = words(label);
        return keys.length && keys.every((k) => terms.has(k)) ? keys.length : 0;
      });
      return { c, score: Math.max(...scores) };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c);
}
export function architecture(catalog, c, a) {
  const d = c.domain;
  const discovery = c.discovery || d;
  const choice = discovery.options[a.source];
  const sap = c.id === "sap";
  const hire = c.id === "hire";
  const voice = c.code === "Voice";
  const fallback =
    a.fallback === "callback"
      ? "Offer a callback with consent and confirm the contact route."
      : "Transfer to a staffed queue. If unavailable, offer a support ticket with consent.";
  const minutes = Number(a.minutes ?? 4) * Number(a.volume);
  const context = sap
    ? a.password === "sso"
      ? "Use the corporate identity provider recovery portal. No local SAP password change."
      : a.password === "ecc"
        ? "Confirm a supported SAP ECC reset interface with the identity team. A spoke alone does not establish support."
        : "Identify the credential owner before choosing an integration."
    : choice
      ? choice.join(" — ")
      : "Confirm " +
        discovery.question.toLowerCase().replace("?", "") +
        ". Use an approved test snapshot only.";
  const extras = hire
    ? [
        a.laptop &&
          "IT · Route a laptop catalog request for budget approval. Verify delivery before closing.",
        a.access &&
          "Identity · Require application owner approval before provisioning.",
        a.facilities &&
          "Facilities · Request a workspace and confirm site readiness.",
      ].filter(Boolean)
    : [];
  const specialistName =
    sap && a.password === "sso" ? "Identity recovery router" : c.specialist;
  const [pattern] = catalog.patterns[c.pattern];
  const agents = packagedFor(catalog, c);
  const roles = agents.map((r) => [r.name, r.purpose]);
  const extraWork = {
    hire: "Reconcile completion of IT and facilities tasks with the HR start date",
    change:
      "Compare local blackout windows and service dependencies beyond the packaged change plan",
    hrroute:
      "Apply enterprise-specific HR routing exceptions after standard case transfer",
    assign:
      "Apply organization-specific assignment rules after incident categorization",
    escalate:
      "Apply the local escalation policy to verified complaint evidence",
  };
  const gap =
    c.id === "custom"
      ? c.gap
      : sap && a.password === "sso"
        ? ""
        : (extraWork[c.id] ?? (roles.length ? "" : c.action));
  const specialist = gap ? specialistName : "No custom agent proposed";
  const explanation = gap
    ? "Proposed custom specialist · " +
      specialist +
      " — " +
      gap +
      ". Use only if the packaged agents and workflow configuration leave this gap. Verify with this test: " +
      c.test +
      "."
    : "No custom specialist proposed. Validate coverage with the process owner.";
  const native = roles.length
    ? "ServiceNow out-of-box candidates · " + roles.map((r) => r[0]).join(", ")
    : "No named ServiceNow agent verified for this plan in this catalog. Check your instance.";

  const blockers = [
    voice &&
      a.telephony !== "yes" &&
      "Confirm the voice channel and test live transfer.",
    voice &&
      a.privacy !== "yes" &&
      "Review voice processing, retention and recording policy.",
    a.evidence !== "yes" && "Confirm access to the minimum records.",
    a.license !== "yes" && "Verify product availability and licensing.",
    a.owner !== "yes" && "Assign a human reviewer.",
    (sap ? !a.password || a.password === "unknown" : !choice) &&
      "Confirm the source system.",
  ].filter(Boolean);
  return {
    specialist,
    explanation,
    gap,
    roles,
    context,
    blockers,
    extras,
    sections: [
      [
        "Overview",
        [
          c.code + " · " + d.name + " · " + c.title,
          "Automation pattern — " + pattern,
          native,
          explanation,
          !blockers.length
            ? "Candidate for a supervised sandbox pilot. No deployment approval implied."
            : "Discovery only. Keep the current manual process.",
          ...blockers,
          "Proposed owner — " + d.owner,
          "Success check — " + c.test + ".",
        ],
      ],
      [
        "Architecture",
        [
          voice
            ? "1. Inbound call → telephony provider → ServiceNow voice assistant. Disclose automation and offer a human."
            : "1. Receive the request and check the user’s permissions.",
          ...(voice
            ? [
                "Confirm intent and verify the caller before disclosing protected information. " +
                  fallback,
              ]
            : []),
          "2. Verify " + c.input.toLowerCase() + ".",
          "3. " + c.action + ".",
          ...extras,
          "4. Send the proposal to the " + d.owner + " for approval.",
          "5. Confirm the outcome, record evidence and notify the requester. Keep unresolved work open.",
        ],
      ],
      [
        "Agents",
        [
          native,
          ...roles.map((r) => "ServiceNow OOTB · " + r.join(" — ")),
          ...(roles.length
            ? [
                "Source release · Zurich. Recheck entitlement, installation and permissions for the target release.",
                catalog.agentSources[c.code],
              ]
            : []),
          explanation,
          "Keep permissions, approvals and state changes in deterministic workflows. Evaluate existing features before adding model calls.",
        ],
      ],
      [
        "ServiceNow",
        [
          voice
            ? "Evaluate AI Agent Studio voice assistants, channel configuration and fallback routing alongside " +
              c.capability +
              "."
            : "Evaluate " + c.capability + " in " + d.name + ".",
          "Minimum evidence — " + c.input,
          "License confirmed by planner — " +
            (a.license === "yes"
              ? "Yes, verify entitlement on the target instance."
              : "Pending verification."),
          "Product overview only. Confirm release, plugins and supported actions with your administrator.",
          d.url,
          ...(c.reference
            ? [
                "Related ServiceNow workflow · " +
                  c.reference.title +
                  " (Brazil documentation). Verify the steps covered by your release and license.",
                c.reference.url,
              ]
            : [
                "AgentAtlas planning example. No specific vendor workflow has been mapped.",
              ]),
          catalog.library.url,
        ],
      ],
      [
        "Integrations",
        [
          context,
          ...(voice
            ? [
                "Confirm supported language, speech recognition, voice profile and transfer destination. " +
                  fallback,
              ]
            : []),
          ...extras,
          "Validate record permissions, retry limits and duplicate detection. Reconcile timeouts with the source before retrying.",
        ],
      ],
      [
        "Implementation",
        [
          "Platform candidate — " + c.capability,
          ...(hire
            ? [
                "Start with an HR lifecycle event. Use a workflow to coordinate approved tasks and return completion evidence to the HR case.",
                ...(a.laptop
                  ? [
                      "Check Service Catalog for a laptop item. Request only after budget approval and reconcile its fulfillment status with HR.",
                    ]
                  : []),
              ]
            : []),
          "Configure — roles, assignment rules, review queue and audit trail.",
          "Custom work — assess missing adapters and local rules after a sandbox comparison. No implementation percentage until scope is verified.",
          "Start with fictional records. Disable writes and return to manual processing if acceptance checks fail.",
        ],
      ],
      [
        "PromptOps",
        [
          ...(voice
            ? [
                "Opening example · Hello, I’m an automated assistant. How can I help? Say ‘agent’ at any time for a person. Ask one question at a time. Never request secrets.",
              ]
            : []),
          "Draft v1 · " +
            c.action +
            ". Use only approved evidence from " +
            c.input.toLowerCase() +
            ". Cite the record supporting each claim. If information is missing or contradictory, stop and request human review. Never execute changes.",
          "Review prompt revisions with the " +
            d.owner +
            " and retain a rollback version.",
        ],
      ],
      [
        "EvalOps",
        [
          c.test + ".",
          ...(voice
            ? [
                "Test interruptions, silence, accents, background noise and failed transfers. Measure delay and successful handoffs.",
              ]
            : []),
          "Replay an eligible request and verify its outcome against an approved example.",
          "Test missing evidence, conflicting sources and revoked permissions. Require zero unauthorized disclosures or actions.",
        ],
      ],
      [
        "Governance",
        [
          ...(voice
            ? [
                "Review processing regions, transcript access and retention. Keep recordings disabled until approved.",
              ]
            : []),
          "AI Control Tower preparation · Register the use case, business and technical owners, data categories, model, tools and fallback route with the governance team.",
          "Owner to confirm — " +
            d.owner +
            ". Require human approval, restricted access and redacted logs.",
          "Attach evaluation results, monitor override and failure rates, and document the stop procedure. Registration is manual.",
        ],
      ],
      [
        "FinOps",
        [
          ...(voice
            ? [
                "Voice estimate · " +
                  (a.minutes ?? 4) +
                  " minutes per call × " +
                  a.volume +
                  " calls = " +
                  minutes.toLocaleString("en-US") +
                  " minutes/month.",
                a.voiceRate !== "" && a.voiceRate != null
                  ? "Estimated voice charges · $" +
                    (minutes * a.voiceRate).toFixed(2) +
                    " per month, separate from model charges."
                  : "Enter a per-minute rate to estimate voice charges.",
                "Verify whether voice pricing includes model consumption.",
              ]
            : []),
          "Measure actual usage during the pilot. Rules-only paths can use zero model tokens.",
        ],
      ],
    ],
  };
}

export function packagedFor(data, c) {
  return Object.values(data.packaged).filter(
    (agent) =>
      agent.code === c.code &&
      (c.id === "custom"
        ? c.selected.includes(agent.name)
        : agent.workflows.includes(c.id)),
  );
}
export function customCase(data, details) {
  if (
    !details ||
    !Object.hasOwn(data.domains, details.code) ||
    !Object.hasOwn(data.patterns, details.pattern)
  )
    return null;
  const { code, title, action, input, test, pattern, selected, gap, name } =
    details;
  if (
    ![title, action, input, test].every(
      (value) => typeof value === "string" && value.trim(),
    ) ||
    !Array.isArray(selected) ||
    selected.length > 3 ||
    new Set(selected).size !== selected.length ||
    !selected.every(
      (k) => Object.hasOwn(data.packaged, k) && data.packaged[k].code === code,
    )
  )
    return null;
  if (typeof gap !== "string" || typeof name !== "string") return null;
  const domain = data.domains[code];
  return {
    id: "custom",
    code,
    domain,
    title,
    action,
    input,
    test,
    pattern,
    selected,
    gap: gap.trim(),
    specialist: name.trim() || title + " specialist",
    capability: domain.name,
  };
}
