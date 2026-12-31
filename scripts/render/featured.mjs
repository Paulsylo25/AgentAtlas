// Layered landscapes use the same three brand colors as the solution diagrams.
const scenes = {
  portalSearch: `<g transform="rotate(-8 185 84)">
    <rect x="98" y="36" width="153" height="101" rx="12" fill="white"/>
    <path d="M98 58h153" stroke="var(--aa-ink)" opacity=".23"/>
    <path d="M111 47h18" stroke="var(--aa-teal)" stroke-width="5" stroke-dasharray="1 7"/>
    <path d="M116 78h84M116 94h51M116 110h62" stroke="var(--aa-blue)" opacity=".28" stroke-width="7"/>
  </g>
  <path d="M256 105l36 31" stroke="var(--aa-ink)" stroke-width="16"/>
  <circle cx="231" cy="81" r="40" fill="white" fill-opacity=".88" stroke="var(--aa-blue)" stroke-width="10"/>
  <path d="M210 78h42m-42 14h24" stroke="var(--aa-teal)" stroke-width="7"/>
  <path d="M211 63q9-10 21-9" stroke="var(--aa-blue)" stroke-width="4" fill="none"/> `,
  onboard: `<g transform="rotate(8 206 84)">
    <rect x="141" y="28" width="129" height="112" rx="12" fill="var(--aa-blue)"/>
    <path d="M173 54h73m-73 18h48m-48 18h54" stroke="white" stroke-width="6" opacity=".6"/>
  </g>
  <g transform="rotate(-8 158 80)">
    <rect x="106" y="21" width="108" height="122" rx="14" fill="white"/>
    <path d="M145 34h26" stroke="var(--aa-ink)" stroke-width="6"/>
    <circle cx="160" cy="68" r="18" fill="var(--aa-blue)"/>
    <path d="M125 112a35 24 0 0 1 70 0Z" fill="var(--aa-blue)"/>
    <path d="M141 126h38" stroke="var(--aa-teal)" stroke-width="5"/>
  </g>
  <circle cx="247" cy="109" r="31" fill="var(--aa-teal)" stroke="white" stroke-width="4"/>
  <path d="M233 109l10 10 19-21" fill="none" stroke="white" stroke-width="7"/>`,
  outage: `<path d="M132 118a32 32 0 1 1 6-64 49 49 0 0 1 93-3 34 34 0 1 1 8 67Z" fill="white"/>
  <path d="M120 86h33l13-22 15 38 17-56 13 40h43" stroke="var(--aa-teal)" stroke-width="6" fill="none"/>
  <path d="M185 118v20m-56 0h112" fill="none" stroke="white" stroke-width="3"/>
  ${[129, 185, 241].map((x) => `<circle cx="${x}" cy="138" r="7" fill="var(--aa-blue)" stroke="white" stroke-width="3"/>`).join("")}
  <g transform="translate(270 46) rotate(10)"><circle r="23" fill="var(--aa-blue)" stroke="white" stroke-width="3"/><path d="M0-11V2M0 11v.1" stroke="white" stroke-width="6"/></g>`,
};

export function featured(cases) {
  return `<section class="wrap featured" aria-label="Featured plans">${Object.entries(
    scenes,
  )
    .map(([id, art], i) => {
      const plan = cases[id];
      const colors = ["blue", "teal", "ink"];
      return `<button type="button" data-plan="${id}" style="--sky:var(--aa-${colors[i]})">
    ${landscape(id, art, i)}
    <span><small>${plan.department}</small>${plan.title}</span></button>`;
    })
    .join("")}</section>`;
}

function landscape(id, art, i) {
  return `    <svg viewBox="0 0 380 164" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      <defs><linearGradient id="sky-${id}" x2="1" y2="1"><stop stop-color="var(--sky)"/><stop offset="1" stop-color="white" stop-opacity=".15"/></linearGradient></defs>
      <path fill="var(--sky)" d="M0 0h380v164H0z"/>
      <path fill="url(#sky-${id})" d="M0 0h380v164H0z"/>
      <g transform="${i === 1 ? "translate(380 0) scale(-1 1)" : "translate(0 0)"}">
      <circle cx="310" cy="78" r="57" fill="white" opacity=".19"/>
      <path d="M0 94L55 47l86 83 114-28 64-36 61 40v58H0Z" fill="white" opacity=".22"/>
      <path d="M0 93Q94 167 194 131T380 89V164H0Z" fill="var(--aa-teal)"/>
      <path d="M0 132Q74 100 185 141T380 119V164H0Z" fill="var(--aa-ink)" opacity=".76"/>
      <path d="M49 34h14m-7-7v14m257 18h10m-5-5v10" stroke="white" stroke-width="2"/>
      </g>${art}
    </svg>`;
}

export function exampleArt() {
  const voice = `<path d="M122 89V76a68 68 0 0 1 136 0v24q0 37-49 37" stroke="white" stroke-width="11" fill="none"/>
  <g fill="var(--aa-blue)" stroke="white" stroke-width="5">
  <rect x="107" y="65" width="32" height="52" rx="14"/>
  <rect x="241" y="65" width="32" height="52" rx="14"/>
  <rect x="180" y="129" width="36" height="16" rx="8"/></g>
  <path d="M158 79v10m16-27v44m16-62v80m16-59v38m16-28v18" stroke="white" stroke-width="8"/>`;
  const sap = `<path d="M151 73V55a39 39 0 0 1 78 0v18" stroke="white" stroke-width="14" fill="none"/>
  <rect x="126" y="61" width="128" height="83" rx="17" fill="white"/>
  <path d="M151 104h78" stroke="var(--aa-blue)" stroke-width="13" stroke-dasharray="0 26"/>
  <circle cx="250" cy="121" r="29" fill="var(--aa-teal)" stroke="white" stroke-width="4"/>
  <path d="M262 112a15 15 0 1 0 1 17m0-29v14h-14" stroke="white" stroke-width="5" fill="none"/>`;
  return Object.entries({
    onboard: scenes.onboard,
    voice,
    outage: scenes.outage,
    sap,
  })
    .map(
      ([id, art], i) =>
        `<template id="art-${id}">${landscape(id, art, i)}</template>`,
    )
    .join("");
}
