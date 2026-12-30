export function landscape() {
  const ranges = [
    "M0 178 Q90 90 145 137 T290 115 Q370 64 510 138",
    "M0 112 Q72 97 170 166 T337 158 Q444 93 510 110",
    "M0 192 Q100 130 218 203 T510 154",
    "M0 215 Q90 291 249 216 T510 192",
  ];
  return `<svg class="land" aria-hidden="true" viewBox="0 0 510 290">
<defs><pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".75" fill="#c6c6ae"/></pattern></defs>
<rect width="510" height="290" fill="url(#dots)"/>
<circle cx="340" cy="100" r="73" fill="#e6693b"/>
${ranges.map((d, i) => `<path d="${d} V300 H0Z" fill="${["#d3dcbd", "#90b7a3", "#397b6b", "#143f39"][i]}"/>${Array.from({ length: 40 }, (_, k) => `<path d="${d}" fill="none" stroke="#fcfae7" stroke-width=".75" opacity=".6" transform="translate(0 ${k * 4})"/>`).join("")}`).join("")}
<path d="M30 229 Q80 80 177 165 T370 147 L463 87" stroke="#16362e" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
${[
  [30, 229],
  [177, 165],
  [370, 147],
  [463, 87],
]
  .map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="7" fill="#fffaf0" stroke="#173b30" stroke-width="3"/>`,
  )
  .join("")}
</svg>`;
}
export function icon(i) {
  return `<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="${["M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5", "M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM7 11l4 4 6-7", "M1 12h5l4-9 4 18 4-9h5"][i]}"/></svg>`;
}
