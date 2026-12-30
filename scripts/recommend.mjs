import assert from "node:assert/strict";
import fs from "node:fs";
export const catalog = () =>
  JSON.parse(fs.readFileSync("config/recommendations.json", "utf8"));
export const refs = {
  agent: "agents",
  tool: "tools",
  prompt: "prompts",
  evaluation: "evaluations",
  control: "controls",
  cost: "costs",
};
const classes = [
  "native",
  "integration",
  "custom",
  "configurable",
  "hybrid",
  "unverified",
  "unsupported",
];
const text = (x) => typeof x === "string" && x.trim().length > 0;
export function validateCatalog(c, journeys) {
  const keys = ["goals", "profiles", "patterns", ...Object.values(refs)];
  assert.deepEqual(
    Object.keys(c).sort(),
    keys.sort(),
    "Unknown or missing registry",
  );
  for (const key of keys) {
    assert(c[key] && Object.keys(c[key]).length, key);
    for (const [id, r] of Object.entries(c[key])) {
      assert(/^[a-z][a-z0-9-]*$/.test(id) && text(r.name), key + "/" + id);
      if (Object.values(refs).includes(key))
        assert(text(r.detail), id + " detail");
      if (key === "agents")
        assert(
          Array.isArray(r.capabilities) &&
            r.capabilities.length &&
            r.capabilities.every(text),
          id + " capabilities",
        );
      if (key === "controls")
        assert(typeof r.allowed === "boolean", id + " allowed");
      if (key === "prompts")
        assert(typeof r.approved === "boolean", id + " approved");
    }
  }
  assert.deepEqual(
    Object.keys(c.goals).sort(),
    journeys.map((j) => j.id).sort(),
    "Journey coverage",
  );
  const used = new Set();
  for (const g of Object.values(c.goals)) {
    assert(
      Array.isArray(g.patterns) &&
        g.patterns.length &&
        new Set(g.patterns).size === g.patterns.length,
      g.name,
    );
    for (const id of g.patterns) {
      assert(
        text(id) && Object.hasOwn(c.patterns, id),
        g.name + " pattern " + id,
      );
      used.add(id);
    }
  }
  for (const [id, p] of Object.entries(c.patterns)) {
    assert(used.has(id) && text(p.why) && text(p.capability), id + " pattern");
    for (const [field, key] of Object.entries(refs))
      assert(
        text(p[field]) && Object.hasOwn(c[key], p[field]),
        id + " " + field + " " + p[field],
      );
    assert(
      Object.values(c.agents).some((a) =>
        a.capabilities.includes(p.capability),
      ),
      id + " unknown capability",
    );
  }
  for (const profile of Object.values(c.profiles)) {
    assert.deepEqual(
      Object.keys(profile.tools).sort(),
      Object.keys(c.tools).sort(),
      profile.name + " tool coverage",
    );
    for (const type of Object.values(profile.tools))
      assert(classes.includes(type), profile.name + " tool classification");
  }
  return c;
}
export function recommend(c, goal, profile) {
  const rejected = [];
  for (const id of c.goals[goal].patterns) {
    const p = c.patterns[id],
      type = c.profiles[profile].tools[p.tool];
    const reason = !c.controls[p.control].allowed
      ? "Governance policy blocks this pattern"
      : !c.agents[p.agent].capabilities.includes(p.capability)
        ? "Agent lacks the required capability"
        : !c.prompts[p.prompt].approved
          ? "Prompt version lacks approval"
          : ["unverified", "unsupported"].includes(type)
            ? c.tools[p.tool].name + " is " + type
            : null;
    if (reason) {
      rejected.push(p.name + " — " + reason);
      continue;
    }
    return { pattern: p, type, rejected };
  }
  return { pattern: null, rejected };
}
