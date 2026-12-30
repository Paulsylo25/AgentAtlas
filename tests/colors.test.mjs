import { test } from "node:test";
import assert from "node:assert/strict";
import { colors, contrast, colorGuide } from "../scripts/render/colors.mjs";
import fs from "node:fs";
test("exactly three role colors with accessible contrast on white", () => {
  assert.deepEqual(Object.keys(colors), ["ink", "teal", "blue"]);
  assert.equal(new Set(Object.values(colors).map(([, hex]) => hex)).size, 3);
  for (const [, hex] of Object.values(colors))
    assert(contrast(hex, "#FFFFFF") >= 4.5);
});
test("standalone and embedded guides use the same three swatches", () => {
  const sheet = colorGuide();
  assert.equal(sheet.match(/data-color="/g).length, 3);
  assert(fs.readFileSync("docs/color-guidelines.html", "utf8").includes(sheet));
});
