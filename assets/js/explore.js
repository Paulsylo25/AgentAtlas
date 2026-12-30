const picker = [...document.querySelectorAll("#entry select")];
const chart = by("river"),
  inspect = by("insight"),
  grid = by("coverage");
let paths = [],
  nodes = [],
  columns = [],
  pin = null;
const mark = (row, role) => ({ row, role });
function matches(edge, choice) {
  return (
    !choice ||
    (choice.col === 1 ? edge.role === choice.i : edge.row === choice.i)
  );
}
function highlight(choice) {
  for (const [line, edge] of paths) {
    const match = matches(edge, choice);
    line.setAttribute("opacity", choice ? (match ? "0.83" : "0.065") : "0.24");
    line.setAttribute(
      "fill",
      line.dataset.side === "left" && !choice
        ? "var(--aa-teal)"
        : "var(--aa-blue)",
    );
  }
  for (const { b, col, i } of nodes) {
    const hit =
      !choice ||
      paths.some(
        ([, edge]) => matches(edge, choice) && matches(edge, { col, i }),
      );
    b.classList.toggle("dim", !hit);
    b.setAttribute("aria-pressed", pin?.col === col && pin.i === i);
  }
}
function openItem(i, tab) {
  choose({ col: 0, i });
  selected = i;
  view = tab;
  fail = false;
  show();
  by("architecture").scrollIntoView({ block: "start" });
  tabs[tab].focus({ preventScroll: true });
}
function choose(choice) {
  pin = choice;
  highlight(pin);
  picker.forEach(
    (sel, k) => (sel.value = choice?.col === k ? String(choice.i) : ""),
  );
  inspect.replaceChildren();
  by("clearPath").disabled = !pin;
  if (!choice) {
    put(inspect, "small", "Reading the map");
    put(inspect, "h3", "Follow a request");
    put(
      inspect,
      "p",
      "Choose a service on the left to see the reusable agents it needs and the specialist responsible for the outcome.",
    );
    const nums = put(inspect, "div", "", "counters");
    for (const [i, n] of ["Requests", "Reusable", "Technical"].entries()) {
      const box = put(nums, "div");
      put(box, "b", columns[i].length);
      put(box, "small", n);
    }
    const top = columns[1]
      .slice()
      .sort((a, b) => b.rows.length - a.rows.length)[0];
    put(
      inspect,
      "p",
      top.label +
        " supports " +
        top.rows.length +
        " of " +
        list.length +
        " requests. Select it to compare all its uses.",
    );
    button(inspect, "Explore " + top.label + " →", () =>
      choose({ col: 1, i: columns[1].indexOf(top) }),
    );
    return;
  }
  const { col, i } = choice;
  const item = columns[col][i];
  if (by("riverScroll").scrollWidth > by("riverScroll").clientWidth)
    by("riverScroll").scrollLeft = (col * by("riverScroll").scrollWidth) / 3;
  put(
    inspect,
    "small",
    ["Service request", "Reusable agent", "Technical agent"][col],
  );
  put(inspect, "h3", item.label);
  if (col === 1) {
    put(inspect, "p", deskData.roles[item.id][1]);
    put(inspect, "b", "Used by " + item.rows.length + " technical agents");
    for (const j of item.rows)
      button(inspect, list[j].technical + " →", () => choose({ col: 2, i: j }));
    return;
  }
  const a = list[i];
  selected = i;
  view = 0;
  fail = false;
  show();
  put(inspect, "p", a.category + " · " + a.pattern);
  put(inspect, "b", "Reusable agents");
  put(inspect, "p", a.roles.map((k) => deskData.roles[k][0]).join(" · "));
  put(inspect, "b", "Technical agent");
  put(inspect, "p", a.technical + " — " + a.tools);
  put(
    inspect,
    "p",
    fmt(budget(a, 1, factor).total) + " estimated tokens per case",
  );
  button(inspect, "Open blueprint →", () => openItem(i, 0));
  button(inspect, "Trace resolution →", () => openItem(i, 1));
}
function drawExplore() {
  const roles = Object.entries(deskData.roles)
    .map(([id, [label]]) => ({
      id,
      label,
      rows: list.flatMap((a, i) => (a.roles.includes(id) ? [i] : [])),
    }))
    .filter((r) => r.rows.length);
  roles.sort(
    (a, b) =>
      a.rows.reduce((x, y) => x + y, 0) / a.rows.length -
      b.rows.reduce((x, y) => x + y, 0) / b.rows.length,
  );
  columns = [
    list.map((a) => ({ label: a.name })),
    roles,
    list.map((a) => ({ label: a.technical })),
  ];
  const h = Math.max(50 * list.length, roles.length * 30 + list.length * 30);
  chart.style.height = h + "px";
  chart.replaceChildren();
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 1000 " + h);
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  chart.append(svg);
  nodes = [];
  paths = [];
  function ribbon(x, y, end, to, edge, side) {
    const mid = (x + end) / 2;
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute(
      "d",
      `M${x} ${y} C${mid} ${y} ${mid} ${to} ${end} ${to} v10 C${mid} ${to + 10} ${mid} ${y + 10} ${x} ${y + 10}Z`,
    );
    path.dataset.side = side;
    svg.append(path);
    paths.push([path, edge]);
  }
  const rowY = (i) => ((i + 0.5) * h) / list.length - 15;
  const gap = (h - list.length * 30) / roles.length;
  let pos = gap / 2;
  roles.forEach((r, i) => {
    r.y = pos;
    r.rows.forEach((row, j) => {
      const y =
        rowY(row) +
        roles.slice(0, i).filter((other) => other.rows.includes(row)).length *
          10;
      ribbon(220, y, 455, pos + j * 10, mark(row, i), "left");
      ribbon(455, pos + j * 10, 740, y, mark(row, i), "right");
    });
    pos += 10 * r.rows.length + gap;
  });
  columns.forEach((items, col) => {
    const sel = picker[col];
    sel.options.length = 1;
    sel.onchange = () =>
      choose(sel.value === "" ? null : { col, i: Number(sel.value) });
    items.forEach((item, i) => {
      sel.add(new Option(item.label, i));
      const b = button(chart, item.label, () =>
        choose(pin?.col === col && pin.i === i ? null : { col, i }),
      );
      b.className = "vertex col" + col;
      const height = col === 1 ? 10 * item.rows.length : 30;
      b.style.top = (col === 1 ? item.y + height / 2 : rowY(i) + 15) + "px";
      b.style.setProperty("--bar", height + "px");
      b.style.setProperty(
        "--tint",
        ["var(--aa-ink)", "var(--aa-teal)", "var(--aa-blue)"][col],
      );
      b.onpointerenter = () => highlight({ col, i });
      b.onpointerleave = () => highlight(pin);
      b.onfocus = () => highlight({ col, i });
      b.onblur = () => highlight(pin);
      nodes.push({ b, col, i });
    });
  });
  grid.replaceChildren();
  const table = put(grid, "table"),
    head = put(table, "tr");
  put(head, "th", "Service request");
  roles.forEach((r) => put(head, "th", r.label));
  list.forEach((a, i) => {
    const tr = put(table, "tr");
    button(put(tr, "th"), a.name, () => openItem(i, 0));
    roles.forEach((r) => put(tr, "td", r.rows.includes(i) ? "✓" : "–"));
  });
  choose(null);
}
by("clearPath").onclick = () => choose(null);
function switchExplore(matrix) {
  grid.hidden = !matrix;
  by("riverScroll").hidden = matrix;
  by("insight").hidden = matrix;
  by("diagramMode").setAttribute("aria-pressed", !matrix);
  by("matrixMode").setAttribute("aria-pressed", matrix);
  by("clearPath").hidden = matrix;
}
by("matrixMode").onclick = () => switchExplore(true);
by("diagramMode").onclick = () => switchExplore(false);
for (const select of picker)
  select.addEventListener("change", () => switchExplore(false));
by("explore").addEventListener("keydown", (event) => {
  if (event.key === "Escape") choose(null);
});
const searchBox = by("atlasSearch"),
  query = by("query"),
  results = by("matches");
searchBox.hidden = false;
function searchCatalog() {
  const term = query.value.toLowerCase().trim();
  results.replaceChildren();
  results.hidden = !term;
  if (!term) return;
  const hit = (label, col, i) => {
    const entry = button(results, label, () => {
      if (by("desk").hidden || list.length !== all.length) {
        by("intent").value = "Create 10 agents for a zero-touch service desk";
        by("goalForm").requestSubmit();
      }
      switchExplore(false);
      choose({ col, i });
      results.hidden = true;
      query.value = "";
      by("explore").scrollIntoView();
      picker[col].focus({ preventScroll: true });
    });
    return entry;
  };
  for (const [id, [name]] of Object.entries(deskData.roles)) {
    if (name.toLowerCase().includes(term))
      button(results, name + " · Reusable agent", () => {
        if (by("desk").hidden || list.length !== all.length)
          document.querySelector(".suggest button:last-child").click();
        switchExplore(false);
        choose({ col: 1, i: columns[1].findIndex((r) => r.id === id) });
        results.hidden = true;
        query.value = "";
        by("explore").scrollIntoView();
        picker[1].focus({ preventScroll: true });
      });
  }
  all.forEach((a, i) => {
    if (
      [a.name, a.technical, a.tools, a.category, a.pattern]
        .join(" ")
        .toLowerCase()
        .includes(term)
    )
      hit(a.name + " · " + a.technical, 2, i);
  });
  if (!results.childElementCount)
    put(results, "p", "No match. Try VPN, SAP or identity.");
}
query.oninput = searchCatalog;
query.onfocus = searchCatalog;
searchBox.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    query.focus();
    results.hidden = true;
  }
  if (event.target === query && ["ArrowDown", "Enter"].includes(event.key)) {
    event.preventDefault();
    if (!results.hidden) results.querySelector("button")?.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!searchBox.contains(event.target)) results.hidden = true;
});
searchBox.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !searchBox.contains(event.relatedTarget))
    results.hidden = true;
});
document
  .querySelectorAll('header a[href$="#architecture"],header a[href$="#studio"]')
  .forEach((a) =>
    a.addEventListener("click", () => {
      if (by("desk").hidden)
        document.querySelector(".suggest button:last-child").click();
    }),
  );
