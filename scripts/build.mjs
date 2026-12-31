import fs from "node:fs";
import { load, validate } from "./validate.mjs";
import { render } from "./render/pages.mjs";
const demo = process.argv.includes("--demo"),
  out = demo ? ".demo" : "dist";
const base = process.env.SITE_BASE || "/AgentAtlas/";
if (!/^\/(?:[\w-]+\/)*$/.test(base)) throw Error("Invalid SITE_BASE");
const pages = render(
  validate(load(demo ? "tests/fixture" : "content"), demo),
  base,
);
pages["assets/css/site.css"] = fs.readFileSync("assets/css/site.css", "utf8") + fs.readFileSync("assets/css/welcome.css","utf8");
pages["assets/images/paul-chandru.jpg"] = fs.readFileSync("assets/images/paul-chandru.jpg");
if (fs.existsSync(out)) {
  const expected = new Set([...Object.keys(pages), "manifest.json"]);
  for (const file of fs.readdirSync(out, { recursive: true })) {
    const info = fs.lstatSync(out + "/" + file);
    if (info.isSymbolicLink() || (!info.isDirectory() && !expected.has(file)))
      throw Error("Unexpected output path, review before rebuilding: " + file);
  }
}
for (const [file, body] of Object.entries(pages)) {
  fs.mkdirSync(out + "/" + file.slice(0, file.lastIndexOf("/") + 1), {
    recursive: true,
  });
  fs.writeFileSync(out + "/" + file, body);
}
fs.writeFileSync(out + "/manifest.json", JSON.stringify(Object.keys(pages)));
console.log(out, Object.keys(pages).length, "files plus manifest");
