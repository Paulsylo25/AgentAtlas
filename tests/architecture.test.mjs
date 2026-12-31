import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateArchitecture } from "../scripts/render/v2.mjs";
import {
  catalogRows,
  matchesFor,
  architecture,
} from "../assets/js/architecture.mjs";
const data = validateArchitecture(
  JSON.parse(fs.readFileSync("config/architecture.json")),
);
const rows = catalogRows(data);
test("Each workflow is reachable by title and produces a complete draft", () => {
  assert.equal(rows.length, 61);
  for (const c of rows) {
    assert.equal(matchesFor(rows, c.title)[0]?.id, c.id, c.title);
    const p = architecture(data, c, {
      input: 1000,
      output: 100,
      volume: 1,
      rate: "",
    });
    assert(
      p.roles.length <= 3 &&
        p.roles.every(([name]) => Object.hasOwn(data.packaged, name)),
    );
    assert.ok(p.blockers.length);
    assert.equal(p.sections.length, 10);
    assert.doesNotMatch(JSON.stringify(p), /undefined|NaN/);
  }
});
test("Protect HR context and avoid unrelated fallback", () => {
  for (const [goal, id] of [
    ["Route HR cases to the right HR team", "hrroute"],
    ["Summarize an HR case", "hrsummary"],
    ["Create a catalog item for a laptop request", "laptop"],
    ["Automate major incident communications", "major"],
    ["Automate change approvals", "change"],
    ["Build a Virtual Agent for Employee Center", "chat"],
    ["Unrecognized request", undefined],
  ])
    assert.equal(matchesFor(rows, goal)[0]?.id, id);
});
test("Onboarding recommendations change with scope and evidence", () => {
  const hire = rows.find((c) => c.id === "hire");
  const p = architecture(data, hire, {
    laptop: true,
    source: "0",
    owner: "yes",
    evidence: "yes",
    license: "yes",
    input: 1200,
    output: 250,
    volume: 1000,
    rate: 2,
  });
  assert.equal(p.blockers.length, 0);
  assert.match(p.context, /Workday/);
  assert.match(p.extras[0], /laptop/);
  assert.doesNotMatch(JSON.stringify(p), /model cost|input tokens/i);
});
test("Reject invalid roles, sources and duplicate workflow ids", () => {
  for (const mutate of [
    (d) => (d.cases[0].pattern = "absent"),
    (d) => (d.url = "javascript:alert(1)"),
    (d) => (d.cases[0].id = "hire"),
  ]) {
    const copy = structuredClone(data);
    mutate(copy.domains.ITSM);
    assert.throws(() => validateArchitecture(copy));
  }
});
test("Unknown roles and missing pattern references block the build", () => {
  const copy = structuredClone(data);
  copy.patterns.triage[1] = "missing";
  assert.throws(() => validateArchitecture(copy));
});
test("Voice planning separates voice cost and requires channel and privacy review", () => {
  assert.equal(matchesFor(rows, "voicebots").length, 5);
  const [c] = matchesFor(rows, "HR voice bot");
  assert.equal(c.id, "voicehr");
  const a = {
    volume: 500,
    minutes: 4,
    voiceRate: 0.05,
    source: "0",
    evidence: "yes",
    owner: "yes",
    license: "yes",
    fallback: "callback",
    input: 1200,
    output: 250,
    rate: "",
  };
  const plan = architecture(data, c, a);
  assert.equal(plan.blockers.length, 2);
  assert.match(JSON.stringify(plan.sections), /\$100.00 per month/);
  assert.match(JSON.stringify(plan.sections), /callback with consent/);
  assert.equal(
    architecture(data, c, { ...a, privacy: "yes", telephony: "yes" }).blockers
      .length,
    0,
  );
});
test("Related workflows stay traceable to the vendor in exported plans", () => {
  const mapped = rows.filter((c) => c.reference);
  assert.equal(mapped.length, 25);
  for (const c of mapped) {
    const plan = architecture(data, c, { volume: 500 });
    assert(
      plan.sections
        .find(([key]) => key === "ServiceNow")[1]
        .includes(c.reference.url),
    );
  }
  for (const ref of [
    { missing: data.library.references.hire },
    { hire: { title: "bad", url: "https://example.org/docs/test" } },
  ]) {
    const bad = structuredClone(data);
    bad.library.references = ref;
    assert.throws(() => validateArchitecture(bad));
  }
});
import { customCase } from "../assets/js/architecture.mjs";
test("Custom use cases separate sourced agents from specialist gaps", () => {
  const form = {
    title: "Routing",
    code: "HRSD",
    pattern: "triage",
    input: "Case type",
    action: "Route the request",
    test: "Confirm group",
    gap: "",
    name: "",
    selected: ["HR Case Transfer AI Agent"],
  };
  const plan = architecture(data, customCase(data, form), {});
  assert.equal(plan.roles.length, 1);
  assert.equal(plan.gap, "");
  assert.equal(customCase(data, { ...form, selected: ["Fake agent"] }), null);
  assert.equal(customCase(data, { ...form, code: "CSM" }), null);
  const custom = architecture(
    data,
    customCase(data, { ...form, selected: [], gap: "Check local queues" }),
    {},
  );
  assert.equal(custom.roles.length, 0);
  assert.match(custom.explanation, /Routing specialist.*Check local queues/);
});
