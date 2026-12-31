async function displayVisits() {
  if (
    location.origin !== "https://paulsylo25.github.io" ||
    !location.pathname.startsWith("/AgentAtlas/")
  )
    return;

  const key = "agentatlas.visit.sent";
  let readOnly = true;
  try {
    if (!sessionStorage.getItem(key)) {
      // Reserve before sending. A lost response may still have counted.
      sessionStorage.setItem(key, "1");
      readOnly = false;
    }
  } catch {
    // When storage is blocked, avoid counting every refresh.
  }
  const total = document.getElementById("visitTotal");
  total.hidden = false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(
      "https://counterapi.com/api/paulsylo25.github.io/view/agentatlas" +
        (readOnly ? "?readOnly=true" : ""),
      {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        redirect: "error",
        signal: controller.signal,
      },
    );
    if (!response.ok) return;
    const { value } = await response.json();
    if (Number.isSafeInteger(value) && value >= 0) {
      total.querySelector("strong").textContent = value.toLocaleString("en-US");
    }
  } catch {
    // Keep the unavailable message if the service is offline or blocked.
  } finally {
    clearTimeout(timer);
  }
}
displayVisits();
