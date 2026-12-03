const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Floating sparkles in the page background ---------- */
(function () {
  if (reduceMotion) return;
  const box = document.getElementById("sparkles");
  const ITEMS = ["✦", "✧", "✨", "·"];
  const count = window.innerWidth < 600 ? 14 : 26;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.textContent = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    s.style.left = Math.random() * 96 + "%";
    s.style.top = Math.random() * 92 + "%";
    s.style.fontSize = 10 + Math.random() * 16 + "px";
    s.style.animationDelay = -Math.random() * 3.4 + "s";
    s.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    box.appendChild(s);
  }
})();

/* ---------- Helpers ---------- */
function makeBubble(size, opts = {}) {
  const b = document.createElement("span");
  b.className = "bubble";
  b.style.width = b.style.height = size + "px";
  b.style.setProperty("--t", (opts.t || 3.5 + Math.random() * 3) + "s");
  b.style.setProperty("--d", (opts.d !== undefined ? opts.d : -Math.random() * 4) + "s");
  return b;
}

const overlay = document.getElementById("envOverlay");
const sheet = document.getElementById("sheet");
const inner = document.getElementById("sheetInner");
const btn = document.getElementById("clickBtn");

/* ---------- Build the bubbles (once) ---------- */
function buildBubbles() {
  // 1) stuck on the corners of each photo, alternating sides
  inner.querySelectorAll(".photo").forEach((photo, i) => {
    const left = i % 2 === 0;
    const big = makeBubble(40 + (i % 3) * 8);
    big.style[left ? "left" : "right"] = "-20px";
    big.style.top = "-18px";
    photo.appendChild(big);

    const small = makeBubble(22 + (i % 2) * 6, { d: -1.5 });
    small.style[left ? "right" : "left"] = "-10px";
    small.style.bottom = "20px";
    photo.appendChild(small);
  });

  // 2) drifting through the letter background
  const layer = document.createElement("div");
  layer.className = "sheet-bubbles";
  const n = window.innerWidth < 600 ? 12 : 18;
  for (let i = 0; i < n; i++) {
    const b = makeBubble(14 + Math.random() * 34);
    b.style.left = Math.random() * 92 + "%";
    b.style.top = Math.random() * 96 + "%";
    b.style.opacity = ".75";
    layer.appendChild(b);
  }
  inner.prepend(layer);

  // 3) rising on the dark backdrop around the letter
  const rise = document.getElementById("bubbleRise");
  for (let i = 0; i < 16; i++) {
    const b = makeBubble(12 + Math.random() * 38, { t: 7 + Math.random() * 7, d: -Math.random() * 12 });
    b.style.left = Math.random() * 96 + "%";
    b.style.setProperty("--x", (Math.random() - 0.5) * 80 + "px");
    rise.appendChild(b);
  }
}

/* ---------- Reveal photos + message slowly while scrolling the letter ---------- */
function watchScroll() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("show");
        io.unobserve(en.target);
      }
    });
  }, { root: sheet, threshold: 0.2 });

  inner.querySelectorAll(".photo, .reveal").forEach((el) => io.observe(el));
}

/* ---------- Click: envelope pops up, opens, letter comes out ---------- */
let opened = false;

btn.addEventListener("click", () => {
  if (opened) return;
  opened = true;
  btn.disabled = true;

  buildBubbles();

  overlay.setAttribute("aria-hidden", "false");
  overlay.classList.add("active");              // dim + envelope pops up

  if (reduceMotion) {
    overlay.classList.add("open", "out");
    watchScroll();
    sheet.focus();
    return;
  }

  setTimeout(() => overlay.classList.add("open"), 1100);   // flap opens
  setTimeout(() => overlay.classList.add("out"), 2100);    // letter comes out, envelope slips away
  setTimeout(watchScroll, 2900);                           // start the slow reveal once the letter is open
  setTimeout(() => sheet.focus({ preventScroll: true }), 3500);
});


/* ---------- "Surprise" button: fade to black, then go to the gift page ---------- */
const GIFT_PAGE = "gift.html"; // change this if your gift page has a different name

const surpriseBtn = document.getElementById("surpriseBtn");

surpriseBtn.addEventListener("click", () => {
  surpriseBtn.disabled = true;
  stopMusic(1100);   // fade the song out while the screen goes black

  const black = document.createElement("div");
  black.className = "leave-black";
  document.body.appendChild(black);

  if (reduceMotion) {
    window.location.href = GIFT_PAGE;
    return;
  }

  requestAnimationFrame(() => black.classList.add("show"));
  setTimeout(() => { window.location.href = GIFT_PAGE; }, 1300);
});


/* ---------- Background music ---------- */
const bgm = document.getElementById("bgm");
const musicBtn = document.getElementById("musicBtn");
const MUSIC_VOLUME = 0.7;
let wantMusic = true;       // false once she turns it off herself
let fadeTimer;

function fadeTo(target, ms, done) {
  clearInterval(fadeTimer);
  const from = bgm.volume, steps = Math.max(1, Math.round(ms / 50));
  let i = 0;
  fadeTimer = setInterval(() => {
    i++;
    bgm.volume = Math.max(0, Math.min(1, from + (target - from) * (i / steps)));
    if (i >= steps) { clearInterval(fadeTimer); if (done) done(); }
  }, 50);
}

function showState() { musicBtn.classList.toggle("off", bgm.paused || !wantMusic); }

function startMusic() {
  if (!wantMusic) return Promise.resolve();
  bgm.volume = 0;
  return bgm.play().then(() => { fadeTo(MUSIC_VOLUME, 2500); showState(); });
}

function stopMusic(ms) {
  fadeTo(0, ms, () => { bgm.pause(); showState(); });
}

// try to start as soon as the page opens (during the fade in from pink);
// if the browser blocks it, start on her first tap or key press instead
function waitForFirstTap() {
  const go = (e) => {
    if (musicBtn.contains(e.target)) return;   // the button handles itself
    removeEventListener("pointerdown", go, true);
    removeEventListener("keydown", go, true);
    startMusic().catch(() => {});
  };
  addEventListener("pointerdown", go, true);
  addEventListener("keydown", go, true);
}

startMusic().catch(waitForFirstTap);
showState();

musicBtn.addEventListener("click", () => {
  if (bgm.paused) {
    wantMusic = true;
    startMusic().catch(() => {});
  } else {
    wantMusic = false;
    stopMusic(600);
  }
});