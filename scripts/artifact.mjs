import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { load, validate } from "./validate.mjs";
import { render } from "./render/pages.mjs";

const expected = render(
  validate(load()),
  process.env.SITE_BASE || "/AgentAtlas/",
);
expected["assets/css/site.css"] = fs.readFileSync(
  "assets/css/site.css",
  "utf8",
) + fs.readFileSync("assets/css/welcome.css","utf8");
expected["assets/images/paul-chandru.jpg"] = fs.readFileSync("assets/images/paul-chandru.jpg");
expected["manifest.json"] = JSON.stringify(Object.keys(expected));
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => {
    const stat = fs.lstatSync("dist/" + f);
    assert(!stat.isSymbolicLink());
    return stat.isFile();
  })
  .sort();
assert.deepEqual(files, Object.keys(expected).sort());
const hash = createHash("sha256");
for (const file of files) {
  const bytes = fs.readFileSync("dist/" + file);
  assert(
    bytes.equals(Buffer.from(expected[file])),
    file + " differs from build inputs",
  );
  hash
    .update(file + "\0")
    .update(bytes)
    .update("\0");
}
console.log(files.length, "files verified", hash.digest("hex"));
