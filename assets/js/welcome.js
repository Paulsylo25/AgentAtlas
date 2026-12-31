function firstVisit() {
  const key = document.body.classList.contains("v2")
    ? "agentatlas.v2.welcome.seen"
    : "agentatlas.welcome.seen";
  for (const store of ["localStorage", "sessionStorage"]) {
    try {
      if (window[store].getItem(key)) return false;
      window[store].setItem(key, "1");
      return true;
    } catch {
      // Try session storage if persistent storage is unavailable.
    }
  }
  return false;
}

function welcome() {
  if (!firstVisit()) return;
  const today = new Date();
  const january = today.getMonth() === 0;
  const december = today.getMonth() === 11 && today.getDate() >= 26;
  const layer = document.createElement("div");
  layer.className = "welcomeCelebration";
  layer.setAttribute("aria-hidden", "true");
  const greeting = document.createElement("strong");
  greeting.textContent =
    january || december
      ? "Happy New Year " +
        (today.getFullYear() + Number(december)) +
        " from Paul!"
      : "Welcome to AgentAtlas!";
  layer.append(greeting);
  document.body.append(layer);

  let frame;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const timer = setTimeout(close, 3400);
  function close() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    layer.remove();
    for (const event of ["pointerdown", "keydown", "pagehide", "hashchange"])
      window.removeEventListener(event, close);
    motion.removeEventListener("change", close);
  }
  for (const event of ["pointerdown", "keydown", "pagehide", "hashchange"])
    window.addEventListener(event, close);
  motion.addEventListener("change", close);
  if (motion.matches) return;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  layer.prepend(canvas);
  const w = innerWidth,
    h = innerHeight;
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = w * scale;
  canvas.height = h * scale;
  ctx.scale(scale, scale);
  const style = getComputedStyle(document.documentElement);
  const colors = ["teal", "blue", "ink"].map((k) =>
    style.getPropertyValue("--aa-" + k),
  );
  const random = Math.random;
  const pieces = Array.from({ length: w < 600 ? 76 : 150 }, (_, i) => ({
    side: i % 2 ? 1 : -1,
    color: colors[i % colors.length],
    delay: random() * 0.32,
    speed: 0.14 + random() * 0.65,
    lift: 0.7 + random() * 0.62,
    spin: 4 + random() * 9,
    size: 5 + random() * 6,
  }));
  const start = performance.now();
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    for (const p of pieces) {
      const t = (now - start) / 1000 - p.delay;
      if (t < 0) continue;
      const x =
        (p.side === 1 ? 0 : w) +
        p.side * w * p.speed * (1 - Math.exp(-1.35 * t));
      const y = h * (0.68 - p.lift * t + 0.53 * t * t);
      if (y > h + 15) continue;
      ctx.save();
      ctx.translate(x + 12 * Math.sin(t * p.spin), y);
      ctx.rotate(p.spin * t);
      ctx.fillStyle = p.color;
      ctx.scale(1, Math.cos(p.spin * t * 0.7));
      ctx.fillRect(-p.size / 2, -3, p.size, 6);
      ctx.restore();
    }
    if (now - start < 3100) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}
welcome();
