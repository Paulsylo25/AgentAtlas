import fs from "node:fs";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
export const colors = JSON.parse(fs.readFileSync("config/colors.json"));
export function contrast(a, b) {
  function light(hex) {
    assert(/^#[A-F0-9]{6}$/i.test(hex));
    return hex
      .slice(1)
      .match(/../g)
      .reduce((v, c, i) => {
        const f = parseInt(c, 16) / 255;
        return (
          v +
          [0.2126, 0.7152, 0.0722][i] *
            (f <= 0.04045 ? f / 12.92 : ((f + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
  }
  const x = light(a),
    y = light(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
assert.deepEqual(Object.keys(colors), ["ink", "teal", "blue"]);
for (const [, hex] of Object.values(colors))
  assert(contrast(hex, "#FFFFFF") >= 4.5);
const cssVars = Object.entries(colors).map(([k, v]) => [k, v[1]]);
const states = [
  ["blue", "ⓘ", "Estimate available"],
  ["teal", "✓", "Checks passed"],
  ["ink", "!", "Review required"],
  ["ink", "×", "Verification failed"],
];
const aliases = {
  native: "teal",
  custom: "blue",
  nativeFill: "teal",
  customFill: "blue",
  info: "blue",
  ready: "teal",
  review: "ink",
  stop: "ink",
};
export const tokens =
  ":root{" +
  cssVars.map(([k, v]) => "--aa-" + k + ":" + v + ";").join("") +
  Object.entries(aliases)
    .map(
      ([k, v]) =>
        "--aa-" +
        k +
        ":var(--aa-" +
        v +
        ");--aa-" +
        k +
        "Bg:color-mix(in srgb,var(--aa-" +
        v +
        ") 7%,white);",
    )
    .join("") +
  "--aa-cloud:color-mix(in srgb,var(--aa-ink) 4%,white);--aa-slate:color-mix(in srgb,var(--aa-ink) 77%,white);}";
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function swatch(name, hex, use) {
  return `<button type="button" class="swatch" data-color="${hex}" aria-label="Copy ${escape(name)} ${hex}"><span style="background:${hex}"></span><strong>${escape(name)}</strong><code>${hex}</code>${use ? `<small>${escape(use)}</small>` : ""}</button>`;
}
export function colorGuide() {
  const art = ["teal", "blue", "teal", "blue", "teal", "blue"]
    .map(
      (id, i) =>
        `<path d="M0 ${30 + i * 32} C165 ${30 + i * 32} 165 ${190 - i * 32} 350 ${190 - i * 32}" stroke="${colors[id][1]}" />`,
    )
    .join("");
  return `<style>${tokens}${fs.readFileSync("assets/css/guide.css", "utf8")}</style>
<section class="cg" aria-label="Color guidelines">
<div class="cgHero"><div><div class="cgEyebrow">AgentAtlas &nbsp; / &nbsp; Design system</div><h2>Three colors.<br>One visual language.</h2><p>Midnight sets the structure. Lagoon marks what you can reuse. Cobalt shows what you need to build.</p></div><svg viewBox="0 0 350 220" aria-hidden="true" fill="none" stroke-width="21">${art}</svg></div>
<div class="cgTitle"><h3>01 &nbsp; Core palette</h3><output aria-live="polite">Select a swatch to copy its hex code.</output></div>
<div class="cgGrid">${Object.values(colors)
    .map(([n, h, u]) =>
      swatch(
        n,
        h,
        u + " · " + contrast(h, "#FFFFFF").toFixed(1) + ":1 on white",
      ),
    )
    .join("")}</div>
<h3>02 &nbsp; Reading the flow map</h3>
<div class="cgFlow">${["Service request", "Reusable agent", "Technical agent"].map((label, i) => `<div style="--role:${Object.values(colors)[i][1]}"><small>${label}</small><strong>${["SAP password reset", "Identity verifier", "SAP recovery coordinator"][i]}</strong></div>`).join("")}</div>
<p>Color identifies a role. Select a label to trace its path. Unrelated bands fade, and the pinned label is underlined. Use the matrix to compare connections without relying on color.</p>
<h3>03 &nbsp; Status and decisions</h3>
<div class="cgStates">${states.map(([id, symbol, label]) => `<div style="color:${colors[id][1]}">${symbol} &nbsp; ${label}</div>`).join("")}</div>
<p>Keep the symbol and status text together. Use white space and light tints of the three colors to separate panels. Keep normal text contrast at 4.5:1 or higher.</p>
<h3>04 &nbsp; Implementation mix</h3>
<div class="cgDemo"><div><div class="cgLabels"><strong>67% native</strong><strong>33% custom</strong></div><div class="cgMeter"></div></div><p>Four of six components use existing platform features. Two require custom work. Always label both shares and explain what was counted.</p></div>
</section>
<script type="module">
const sheet=document.querySelector('.cg')
for(const b of sheet.querySelectorAll('[data-color]'))b.onclick=async()=>{
 const hex=b.dataset.color
 const message=sheet.querySelector('output')
 try{await navigator.clipboard.writeText(hex);message.textContent='Copied '+hex}
 catch{const r=document.createRange();r.selectNodeContents(b.querySelector('code'));const s=getSelection();s.removeAllRanges();s.addRange(r);message.textContent='Selected '+hex+' · Copy with your keyboard'}
 const hint=document.createElement('span');hint.className='cgHint';hint.textContent=message.textContent;b.append(hint);setTimeout(()=>hint.remove(),1700)
}
</script>`;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  process.stdout.write(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AgentAtlas · Color guidelines</title></head><body style="margin:0">' +
      colorGuide() +
      "</body></html>",
  );
}
