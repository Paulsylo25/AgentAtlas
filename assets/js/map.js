const explorer = document.querySelector("#recommendations");
const filters = explorer.querySelector(".selectors");
const [goal, profile] = filters.querySelectorAll("select");
function refresh() {
  for (const panel of explorer.querySelectorAll(".decision")) {
    panel.hidden =
      panel.dataset.goal !== goal.value ||
      panel.dataset.profile !== profile.value;
  }
}
filters.addEventListener("change", refresh);
window.addEventListener("pageshow", refresh);
refresh();
filters.hidden = false;
