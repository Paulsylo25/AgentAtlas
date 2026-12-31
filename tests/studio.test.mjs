import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { classify, estimate, expandCatalog } from "../assets/js/planner.mjs";
import { validateStudio } from "../scripts/render/studio.mjs";
const read = (name) => JSON.parse(fs.readFileSync("config/" + name + ".json"));
const c = validateStudio(
  expandCatalog(read("solutions"), read("platforms").servicenow),
);
test("Resolve goal without silently substituting ECC for another product", () => {
  assert.equal(classify("Build an SAP password reset agent"), "ecc");
  assert.equal(classify("SAP SSO reset password"), "sso");
  assert.equal(classify("Reset SAP S/4HANA password"), "unknown");
  assert.equal(classify("Reset an unrelated password"), null);
  for (const [id, p] of Object.entries(c.cases))
    if (id !== "sso") assert.equal(classify(p.title), id);
});
test("Component percentages use a transparent denominator", () => {
  assert.deepEqual(estimate(c.cases.ecc.units), {
    native: 67,
    custom: 33,
    nativeCount: 4,
  });
  assert.equal(estimate(c.cases.sso.units).native, 75);
});
test("Reject dangling role and dependency references", () => {
  for (const k of ["roles", "links"]) {
    const d = structuredClone(c);
    d.cases.ecc[k][0] = "missing";
    assert.throws(() => validateStudio(d));
  }
});
test("Department examples resolve from business goals", () => {
  for (const [goal, id] of [
    ["Help people find a form", "portalSearch"],
    ["Summarize survey comments", "feedback"],
    ["Onboard new employees", "onboard"],
    ["Explain our leave policy", "policyHelp"],
    ["Send outage updates", "outage"],
    ["Review a change request", "changeReview"],
  ])
    assert.equal(classify(goal), id);
  const broken = structuredClone(c);
  delete broken.cases.onboard.tokenExample;
  assert.throws(() => validateStudio(broken));
});
