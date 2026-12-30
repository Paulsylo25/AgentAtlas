import test from "node:test";
import assert from "node:assert/strict";
import { catalog, validateCatalog, recommend } from "../scripts/recommend.mjs";
import { load } from "../scripts/validate.mjs";
const { journeys } = load();
test("preferred, fallback and no eligible options", () => {
  const c = validateCatalog(catalog(), journeys);
  for (const [goal, primary, fallback] of [
    ["design", "lookup", "review"],
    ["release", "compare", null],
    ["operate", "trace", "audit"],
  ]) {
    assert.equal(recommend(c, goal, "connected").pattern, c.patterns[primary]);
    assert.equal(
      recommend(c, goal, "basic").pattern,
      fallback ? c.patterns[fallback] : null,
    );
  }
});
for (const [name, change] of Object.entries({
  policy: (c) => (c.controls.supervise.allowed = false),
  prompt: (c) => (c.prompts.reply.approved = false),
  capability: (c) => (c.agents.writer.capabilities = ["score"]),
}))
  test("block before ranking " + name, () => {
    const c = catalog();
    change(c);
    assert.equal(recommend(c, "design", "connected").pattern, null);
  });
for (const field of [
  "agent",
  "prompt",
  "evaluation",
  "tool",
  "cost",
  "control",
  "capability",
])
  test("reject missing " + field, () => {
    const c = catalog();
    c.patterns.lookup[field] = "unknown";
    assert.throws(() => validateCatalog(c, journeys));
  });
