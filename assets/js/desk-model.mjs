export function deskCount(text) {
  const s = text.toLowerCase().replace(/[-–]/g, " ");
  if (!/service\s*desk|help\s*desk|zero\s*touch/.test(s)) return null;
  if (!/agents?|zero\s*touch|automat/.test(s)) return null;
  const number = s.match(
    /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:(?:ai|technical|virtual|service\s*desk|specialist)\s+)*agents?\b/,
  )?.[1];
  if (!number) return /zero\s*touch|agents\b|automat/.test(s) ? 10 : null;
  return /^\d+$/.test(number)
    ? Number(number)
    : "zero one two three four five six seven eight nine ten"
        .split(" ")
        .indexOf(number);
}
export function readDesk(config) {
  const seen = new Set();
  return config.agents.map(
    ({
      name,
      category,
      pattern,
      roles,
      technical,
      tools,
      action,
      proof,
      owner,
      stop,
      input,
      output,
      calls,
      native,
      custom,
    }) => {
      if (
        ![
          name,
          category,
          pattern,
          technical,
          tools,
          action,
          proof,
          owner,
          stop,
        ].every((s) => typeof s === "string" && s.trim()) ||
        seen.has(technical) ||
        new Set(roles).size !== 3 ||
        roles.length !== 3 ||
        !roles.every((k) => Object.hasOwn(config.roles, k)) ||
        ![input, output, calls].every((n) => Number.isInteger(n) && n > 0) ||
        !(native.length + custom.length)
      )
        throw Error("Invalid technical agent " + name);
      seen.add(technical);
      return {
        name,
        category,
        pattern,
        roles,
        technical,
        tools,
        action,
        proof,
        owner,
        stop,
        input,
        output,
        calls,
        native,
        custom,
      };
    },
  );
}
export function budget(a, volume = 1000, factor = 100) {
  const input = Math.round((a.input * factor) / 100) * a.calls;
  const output = a.output * a.calls;
  return {
    input,
    output,
    total: input + output,
    monthly: (input + output) * volume,
  };
}
export function route(a, config, fail) {
  const steps = [
    [
      "User intake",
      "Capture the request in the service portal or Virtual Agent. Save a case ID and redact sensitive content.",
    ],
    [
      "Classify",
      a.category +
        " · " +
        a.pattern +
        ". Route only eligible requests to " +
        a.technical +
        ".",
    ],
    ["Verify", a.roles.map((k) => config.roles[k][1]).join(" ")],
  ];
  if (fail)
    return [
      ...steps,
      [
        "Human review",
        a.stop +
          " Assign to " +
          a.owner +
          " with sanitized evidence. No automated action or closure.",
      ],
    ];
  return [
    ...steps,
    ["Fulfill", a.tools + ". " + a.action],
    [
      "Confirm",
      a.proof + " If unconfirmed, keep the case open for " + a.owner + ".",
    ],
    [
      "Resolve",
      "Record the supported outcome and audit reference, notify the requester and close only the fulfilled request under local policy. Offer a reopen path.",
    ],
  ];
}
