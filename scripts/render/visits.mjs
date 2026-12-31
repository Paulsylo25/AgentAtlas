import fs from "node:fs";
const script = fs.readFileSync(
  new URL("../../assets/js/visits.js", import.meta.url),
  "utf8",
);
export const visitFooter = `<div id="visitTotal" hidden>
<p>Total visits: <strong>Unavailable</strong> · V1 and V2</p>
<details><summary>How visits are counted</summary>
<p>One visit per browser tab session across both versions. Refreshes don’t add visits. This is an approximate count. CounterAPI.com receives a shared counter name and connection information including your IP address. We send no goals, form entries or blueprints.</p></details>
</div><script type="module">${script}</script>`;
