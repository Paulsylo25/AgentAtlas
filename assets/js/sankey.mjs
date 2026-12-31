// Each shared role contributes one equal-width strand to the common trunk.
export function drawSankey(root, headings, columns, options = {}) {
  root.replaceChildren();
  function add(parent, tag, text = "", cls = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = cls;
    parent.append(node);
    return node;
  }
  const top = add(root, "div", "", "flowTitle");
  add(top, "h3", "How the pieces fit together");
  const reset = add(top, "button", "Show all paths");
  reset.type = "button";
  add(
    root,
    "p",
    options.description ||
      "Select a box to see what it does. Each ribbon represents one shared capability. Ribbon width counts connections, not traffic or cost.",
  );
  const scroller = add(root, "div", "", "flowScroll");
  scroller.setAttribute("role", "region");
  scroller.setAttribute(
    "aria-label",
    "Solution flow diagram, scroll horizontally to explore",
  );
  scroller.tabIndex = 0;
  const grid = add(scroller, "div", "", "flowgrid");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 1000 360");
  svg.setAttribute("preserveAspectRatio", "none");
  grid.append(svg);
  const inspector = add(root, "div", "", "inspector");
  inspector.setAttribute("aria-live", "polite");
  const title = add(inspector, "strong"),
    detail = add(inspector, "span");
  if (root.id === "planFlow") detail.id = "partDetail";
  const rows = columns[2].length;
  const height = Math.max(360, rows * 120);
  if (height > 360) {
    svg.setAttribute("viewBox", "0 0 1000 " + height);
    svg.style.height = height + "px";
  }
  const nodes = [];
  const paths = columns[2].map((_, i) => {
    const y = height / 2 + (i - (rows - 1) / 2) * 120;
    const trunk = height / 2 + (i - (rows - 1) / 2) * 18;
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute(
      "d",
      `M100 ${trunk} H365 C405 ${trunk} 395 ${y} 435 ${y} H565 C605 ${y} 595 ${trunk} 635 ${trunk} H900`,
    );
    path.setAttribute("stroke-width", "18");
    path.setAttribute("fill", "none");
    svg.append(path);
    return path;
  });
  function select(choice) {
    const branch = choice?.col === 2 ? choice.row : null;
    for (const node of nodes) {
      node.button.setAttribute("aria-pressed", String(node === choice));
      node.button.classList.toggle(
        "mutedPath",
        branch !== null && node.col === 2 && node.row !== branch,
      );
    }
    paths.forEach((p, i) => {
      const hit = branch === null || i === branch;
      p.setAttribute(
        "stroke",
        choice && hit ? "var(--aa-blue)" : "var(--aa-teal)",
      );
      p.setAttribute("opacity", hit ? (choice ? ".68" : ".36") : ".09");
    });
    title.textContent = choice?.name || "All paths";
    detail.textContent =
      branch !== null && options.review
        ? choice.description +
          " · Reviewer: " +
          options.review +
          " · Test: " +
          options.test
        : choice?.description ||
          options.summary ||
          "Choose a shared capability in the middle to follow its ribbon.";
    reset.disabled = !choice;
  }
  columns.forEach((items, col) => {
    const lane = add(grid, "div", "", "lane");
    add(lane, "div", col + 1 + " · " + headings[col], "lanehead");
    const cards = add(lane, "div", "", "cards");
    if (height > 360) cards.style.height = height + "px";
    items.forEach(([name, tag, description], row) => {
      const button = add(cards, "button");
      button.type = "button";
      add(button, "span", name);
      add(button, "small", tag);
      const node = { button, col, row, name, description };
      nodes.push(node);
      button.onclick = () => select(node);
    });
  });
  reset.onclick = () => select(null);
  root.onkeydown = (e) => {
    if (e.key === "Escape") select(null);
  };
  select(null);
}
