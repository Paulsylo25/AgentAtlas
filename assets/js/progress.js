const panel = document.querySelector("#progress");
const key = "agentatlas.progress.v1";
const remember = panel.querySelector("input");
const status = panel.querySelector("output");
const reset = panel.querySelector("button");
const mark = document.querySelector("[data-mark]");
const ids = panel.dataset.ids.split(" ");
let done = new Set();
function draw() {
  for (const block of document.querySelectorAll("[data-track]")) {
    const steps = block.dataset.track.split(" ");
    const count = steps.filter((id) => done.has(id)).length;
    block.querySelector("progress").value = count;
    block.querySelector(".count").textContent =
      count + " of " + steps.length + " complete";
  }
  for (const el of document.querySelectorAll("[data-tick]"))
    el.hidden = !done.has(el.dataset.tick);
  if (mark) {
    const checked = done.has(mark.dataset.mark);
    mark.textContent = checked ? "Completed ✓ · Undo" : "Mark guide complete";
    mark.setAttribute("aria-pressed", checked);
  }
  const resume = panel.querySelector("a");
  const start = ids.indexOf([...done].at(-1)) + 1;
  const next = ids
    .slice(start)
    .concat(ids.slice(0, start))
    .find((id) => !done.has(id));
  panel.querySelector(".all-done").hidden = !!next;
  resume.hidden = !next || !done.size || next === mark?.dataset.mark;
  if (next) resume.href = panel.dataset.root + "guides/" + next + "/";
  reset.hidden = !done.size;
}
function loadProgress() {
  const saved = localStorage.getItem(key);
  remember.checked = saved !== null;
  const values = JSON.parse(saved || "[]");
  done = new Set(
    Array.isArray(values) ? values.filter((id) => ids.includes(id)) : [],
  );
}
function update() {
  try {
    if (remember.checked) localStorage.setItem(key, JSON.stringify([...done]));
    else localStorage.removeItem(key);
    sessionStorage.setItem(key, JSON.stringify([...done]));
    status.textContent = remember.checked
      ? "Saved on this device."
      : "Saved for this tab only.";
  } catch {
    status.textContent = "Storage unavailable. Changes may not be saved.";
  }
  draw();
}
function sync() {
  try {
    loadProgress();
    if (!remember.checked) {
      const values = JSON.parse(sessionStorage.getItem(key) || "[]");
      done = new Set(
        Array.isArray(values) ? values.filter((id) => ids.includes(id)) : [],
      );
    }
  } catch {
    status.textContent = "Storage unavailable. Changes may not be saved.";
  }
  draw();
}
mark?.addEventListener("click", () => {
  const id = mark.dataset.mark;
  if (done.has(id)) done.delete(id);
  else done.add(id);
  update();
});
remember.addEventListener("change", update);
reset.addEventListener("click", () => {
  if (confirm("Clear all your completed guides?")) {
    done.clear();
    remember.checked = false;
    update();
  }
});
window.addEventListener("pageshow", sync);
window.addEventListener("storage", (event) => {
  if (event.key === key) {
    try {
      sessionStorage.removeItem(key);
    } catch {}
    sync();
  }
});
sync();
for (const el of document.querySelectorAll("[data-enhance]")) el.hidden = false;
