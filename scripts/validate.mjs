import fs from "node:fs";
import Ajv from "ajv/dist/2020.js";
import formats from "ajv-formats";
const ajv = formats(new Ajv());
const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw Error(file + " " + e.message);
  }
};
const types = ["cases", "guides", "journeys"];
const checks = Object.fromEntries(
  types.map((k) => [k, ajv.compile(read("schemas/" + k + ".schema.json"))]),
);
export function load(root = "content") {
  return Object.fromEntries(
    types.map((k) => [
      k,
      fs
        .readdirSync(root + "/" + k)
        .filter((f) => f.endsWith(".json"))
        .map((f) => {
          const file = root + "/" + k + "/" + f,
            data = read(file);
          if (data.id + ".json" !== f) throw Error(file + " invalid id");
          return data;
        }),
    ]),
  );
}
export function validate(data, demo = false) {
  const { guides, journeys, cases } = data,
    seen = new Set(),
    today = new Date().toISOString().slice(0, 10);
  function requireThat(ok, message) {
    if (!ok) throw Error(message);
  }
  for (const k of types)
    for (const r of data[k]) {
      const check = checks[k];
      requireThat(
        check(r),
        k + "/" + r.id + " " + ajv.errorsText(check.errors),
      );
      requireThat(!seen.has(r.id), "Duplicate " + r.id);
      seen.add(r.id);
      if (k !== "cases")
        requireThat(
          cases.some((c) => c.id === r.caseId),
          r.id + " caseId",
        );
    }
  const ids = guides.map((g) => g.id);
  for (const g of guides) {
    const check = (ok, key) => requireThat(ok, g.id + " " + key);
    check(g.reviewedOn <= today, "reviewedOn");
    check(
      new Set(g.sources.map((s) => s.id)).size === g.sources.length,
      "duplicate source",
    );
    for (const s of g.sources) {
      const url = new URL(s.url);
      check(!url.username && !url.password && s.accessedOn <= today, "source");
    }
    check(
      g.sections.some((s) => s.kind === "example"),
      "example",
    );
    for (const s of g.sections)
      check(
        (s.kind !== "explanation" || s.sourceIds.length) &&
          s.sourceIds.every((i) => g.sources.some((r) => r.id === i)),
        "sourceIds",
      );
    check(
      g.related.every((r) => ids.includes(r.guideId) && r.guideId !== g.id),
      "related",
    );
  }
  for (const j of journeys) {
    const steps = j.steps.map((s) => s.guideId);
    requireThat(
      new Set(steps).size === steps.length &&
        steps.every((id) =>
          guides.some((g) => g.id === id && g.caseId === j.caseId),
        ),
      j.id + " steps",
    );
  }
  requireThat(
    ids.every((id) =>
      journeys.some((j) => j.steps.some((s) => s.guideId === id)),
    ),
    "Unreachable guide",
  );
  requireThat(
    journeys
      .map((j) => j.id)
      .sort()
      .join() === (demo ? "operate" : "design,operate,release"),
    "Journey coverage",
  );
  requireThat(
    guides
      .map((g) => g.requirementId)
      .sort()
      .join() ===
      (demo
        ? "BR-08,BR-09"
        : "BR-01,BR-02,BR-03,BR-04,BR-05,BR-06,BR-07,BR-08,BR-09"),
    "Domain coverage",
  );
  return data;
}
