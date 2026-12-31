import test from "node:test";
import assert from "node:assert/strict";
import {
  workflowUnits,
  assistEstimate,
  assistRates,
} from "../assets/js/assists.mjs";
test("March 2025 workflow boundaries and additional runs", () => {
  assert.deepEqual(
    [0, 4, 5, 8, 9, 20, 21, 24, 25, 40, 41].map(workflowUnits),
    [25, 25, 50, 50, 150, 150, 175, 175, 200, 300, 325],
  );
  for (const v of [-1, 1.5, "", NaN]) assert.throws(() => workflowUnits(v));
});
test("Count custom outputs per call and distinguish monthly actions", () => {
  const lines = assistEstimate({
    volume: 100,
    pool: 1000,
    skills: [
      { id: "now", size: 1001, qty: 2 },
      { id: "external", qty: 1 },
      { id: "call", qty: 1 },
      { id: "item", period: "month", qty: 1 },
    ],
  });
  assert.match(lines[0], /850 Assists\/month · 10,200 Assists\/year/);
  assert.match(lines.join(" "), /9,200 Assists above/);
  assert.match(
    assistEstimate({
      volume: 1,
      skills: [{ id: "now", qty: 1, size: 1000 }],
    })[0],
    /^1 Assists/,
  );
});
test("Reject missing rates and invalid volume, avoid assuming billing", () => {
  assert.throws(() =>
    assistEstimate({ volume: 1, skills: [{ id: "xxx", qty: 1 }] }),
  );
  assert.throws(() =>
    assistEstimate({ volume: -1, skills: [{ id: "call", qty: 1 }] }),
  );
  assert.match(assistEstimate({ volume: 500 })[1], /unestimated/);
  for (const [id, [, rate]] of Object.entries(assistRates))
    if (rate !== null) assert.ok(Number.isInteger(rate) && rate > 0, id);
});
import { forecast, impactMap } from "../assets/js/impact.mjs";
test("Skill coverage, ticket savings and tokens are independent of Assist rates", () => {
  for (const id of Object.keys(assistRates)) assert(impactMap.has(id), id);
  const a = { volume: 1000, skills: [{ id: "topic", qty: 1, coverage: 50 }] };
  const f = forecast(a);
  assert.equal(f.deflected, 200);
  assert.equal(f.low, 900000);
  assert.match(assistEstimate(a)[0], /5,000 Assists/);
  a.skills.push({ id: "search", qty: 2 });
  assert.equal(forecast(a).deflected, 200);
  assert.equal(forecast(a).low, 2500000);
});
test("Summarization saves effort without claiming ticket deflection", () => {
  const a = { volume: 1000, skills: [{ id: "summary", qty: 1 }] };
  assert.equal(forecast(a).percent, "0%");
  assert.equal(forecast(a).effort, "20%");
  assert.equal(forecast({ ...a, volume: 0 }).percent, "N/A");
  assert.throws(() => forecast({ ...a, volume: -1 }));
  assert.equal(
    forecast({ ...a, skills: [{ id: "app", period: "month", qty: 1 }] }).tokens,
    "Unestimated",
  );
});
