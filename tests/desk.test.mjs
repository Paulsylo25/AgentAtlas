import {
  readDesk,
  deskCount,
  budget,
  route,
} from "../assets/js/desk-model.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const config = JSON.parse(fs.readFileSync("config/desk.json"));
const agents = readDesk(config);
test("portfolio request recognizes counts and respects single SAP request", () => {
  assert.equal(
    deskCount("I need to create 10 agents to make servicedesk zero touch"),
    10,
  );
  assert.equal(deskCount("five AI agents for help desk"), 5);
  assert.equal(
    deskCount("build a service desk SAP password reset agent"),
    null,
  );
  assert.equal(deskCount("20 service desk agents"), 20);
});
test("budget counts one technical route per request", () => {
  assert.equal(agents.length, 10);
  assert.equal(
    agents.reduce((s, a) => s + budget(a, 100).monthly, 0),
    3550000,
  );
  assert.equal(budget(agents[0], 1, 200).total, 5900);
});
test("denials never reach fulfillment", () => {
  for (const a of agents) {
    assert.equal(route(a, config, false).at(-1)[0], "Resolve");
    const denied = route(a, config, true);
    assert.equal(denied.at(-1)[0], "Human review");
    assert(denied.at(-1)[1].includes(a.owner));
    assert(!denied.some(([name]) => name === "Fulfill"));
  }
});
test("missing reusable role prevents build", () => {
  const invalid = structuredClone(config);
  delete invalid.roles.verify;
  assert.throws(() => readDesk(invalid));
});
