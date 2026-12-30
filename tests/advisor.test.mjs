import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validatePlatforms } from "../scripts/render/advisor.mjs";
import { advise } from "../assets/js/decision.mjs";
const config = JSON.parse(fs.readFileSync("config/platforms.json"));
const p = validatePlatforms(config);
for (const [task, t] of Object.entries(p.tasks))
  test("Advisor readiness " + task, () => {
    const ready = advise(p, {
      task,
      data: t.inputs,
      approval: true,
      volume: 500,
      minutes: 4,
    });
    assert.equal(ready.warnings.length, 0);
    assert(JSON.stringify(ready).includes("33.3 gross hours"));
    const gap = advise(p, { task, data: [], external: true, custom: true });
    assert.equal(gap.warnings.length, 3);
    assert.equal(gap.sections[0][1], "Manual review");
    assert(gap.mapping.some((m) => m[1] === "Integration"));
    assert(gap.mapping.some((m) => m[1] === "Custom candidate"));
  });
test("Reject unknown platform reference", () => {
  const change = structuredClone(config);
  change.servicenow.tasks.assign.sources = ["missing"];
  assert.throws(() => validatePlatforms(change));
});
