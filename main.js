// ─────────────────────────────────────────────
//  AI MOVIE LAB — main.js
//  Loader / cursor / reveals / pulse grid / counters
// ─────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  initLoader();
  initCursor();
  initReveals();
  initPulseGrid();
  initCounters();
  initManifestoWords();
  initParallax();
});

// ── LOADER ────────────────────────────────────
function initLoader() {
  const loader = document.getElementById("loader");
  const ascii = document.getElementById("loaderAscii");
  const progress = document.getElementById("loaderProgress");
  if (!loader) return;

  // ASCII matrix art
  const asciiArt = [
    "  ////////////////  ",
    " /////////3////////",
    "////////0/3////////",
    "/////0/3/0/3//////",
    "///////0/3/0//////",
    "  ///////3//////  ",
  ];
  ascii.textContent = asciiArt.join("\n");

  let n = 0;
  const tick = setInterval(() => {
    n += Math.floor(Math.random() * 13) + 7;
    if (n >= 100) { n = 100; clearInterval(tick); finish(); }
    progress.textContent = `//. /${String(n).padStart(2,"0")}/. /75`;
  }, 110);

  function finish() {
    setTimeout(() => {
      loader.classList.add("is-done");
      document.body.style.overflow = "";
    }, 280);
  }
  document.body.style.overflow = "hidden";
}

// ── CUSTOM CURSOR ─────────────────────────────
function initCursor() {
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (!dot || !ring) return;
  if (window.matchMedia("(pointer: coarse)").matches) {
    dot.style.display = "none";
    ring.style.display = "none";
    return;
  }
  let mx = innerWidth / 2, my = innerHeight / 2;
  let rx = mx, ry = my;
  window.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });
  (function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll("a, button, .pillar-card, .join-cta, .channel-col").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
    el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
  });
}

// ── REVEAL ON SCROLL ──────────────────────────
function initReveals() {
  const revealables = document.querySelectorAll(
    ".section-num, .section-title, .section-lede, .pillar-card, .channel-col, .stat, .roster-row, .who-quote, .who-credit, .join-headline, .join-sub, .join-cta, .footer-col, .manifesto-credit"
  );
  revealables.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.18 }
  );
  revealables.forEach((el) => io.observe(el));
}

// ── MANIFESTO WORD STAGGER ────────────────────
function initManifestoWords() {
  const manifesto = document.querySelector(".manifesto-text");
  if (!manifesto) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          manifesto.classList.add("is-in");
          const words = manifesto.querySelectorAll(".word");
          words.forEach((w, i) => {
            w.style.transitionDelay = `${i * 80}ms`;
          });
          io.unobserve(manifesto);
        }
      });
    },
    { threshold: 0.35 }
  );
  io.observe(manifesto);
}

// ── PULSE GRID (52 weeks x 7 days) ────────────
function initPulseGrid() {
  const grid = document.getElementById("pulseGrid");
  if (!grid) return;
  const totalCells = 52 * 7; // ~365 days
  for (let i = 0; i < totalCells; i++) {
    const cell = document.createElement("div");
    cell.className = "pulse-cell";
    // weighted random: higher activity recently
    const recent = i > totalCells - 60; // last ~60 days
    const r = Math.random();
    let lv = 0;
    if (recent) {
      if (r > 0.25) lv = 4;
      else if (r > 0.1) lv = 3;
      else if (r > 0.04) lv = 2;
      else lv = 1;
    } else {
      if (r > 0.7) lv = 1;
      else if (r > 0.88) lv = 2;
      else if (r > 0.96) lv = 3;
    }
    if (lv > 0) cell.classList.add(`lv-${lv}`);
    grid.appendChild(cell);
  }
}

// ── COUNTERS ──────────────────────────────────
function initCounters() {
  const nums = document.querySelectorAll(".stat-num[data-count]");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  nums.forEach((n) => io.observe(n));
  function animate(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    const dur = 1600;
    const start = performance.now();
    function frame(t) {
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toString().padStart(String(target).length, "0");
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
}

// ── HERO PARALLAX ─────────────────────────────
function initParallax() {
  const img = document.getElementById("heroImg");
  if (!img) return;
  let raf;
  window.addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        const t = y * 0.25;
        img.style.transform = `scale(${1.05 + y * 0.0002}) translateY(${t}px)`;
      }
      raf = null;
    });
  });
}
