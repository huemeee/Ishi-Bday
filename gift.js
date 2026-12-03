const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =====================================================
   Glyph styles: every part of the art is built from
   random code characters
   h = hue, s = saturation, l = [min, max] lightness
   ===================================================== */
const LETTERS = "0123456789abcdefghijklmnopqrstuvwxyzXYZ";

const ROLE = {
  title:     { c: "0123456789abcdefABCDEF", l: [78, 96], h: 340, s: 100 },

  flame:     { c: "^*~`'0@8",              l: [88, 98], h: 345, s: 100, flick: true },
  candle:    { c: "|1lIi!",                l: [80, 92], h: 340, s: 100 },
  frost:     { c: "{}[]()<>/\\;=+*&#%",    l: [82, 94], h: 340, s: 100 },
  body:      { c: "0123456789ABCDEF",      l: [56, 70], h: 335, s: 100 },
  edge:      { c: "01#|=-",                l: [74, 86], h: 338, s: 100 },
  plate:     { c: "=-~_0",                 l: [70, 84], h: 338, s: 100 },

  // flowers: the hue is set per flower; the outline is white
  petal:     { c: LETTERS,                 l: [58, 70], s: 100 },
  petalHi:   { c: LETTERS,                 l: [72, 84], s: 100 },
  petalEdge: { c: "01{}<>/\\",             l: [92, 100], h: 0, s: 0 },
  center:    { c: "0123456789@#$%&",       l: [86, 96], h: 48, s: 100 },

  stem:      { c: "|/\\:;1l",              l: [40, 54], h: 140, s: 75 },
  leaf:      { c: "0123456789abcdef{}",    l: [48, 62], h: 140, s: 80 },
  paper:     { c: "01<>/\\|=_-",           l: [52, 64], h: 335, s: 100 },
  paperEdge: { c: "01#|/\\",               l: [74, 86], h: 338, s: 100 },
  rim:       { c: "=-_01<>",               l: [82, 94], h: 340, s: 100 },
  ribbon:    { c: "&%$#@8B",               l: [84, 96], h: 342, s: 100 },
  knot:      { c: "@#8%",                  l: [92, 98], h: 345, s: 100 }
};

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (s) => s[Math.floor(Math.random() * s.length)];

/* =====================================================
   Shapes: where the characters go
   ===================================================== */
function makeGrid(W, H) { return Array.from({ length: H }, () => Array(W).fill(null)); }

/* "Enjoy your day!" made of code characters:
   draw the text on a hidden canvas, then turn the filled spots into characters */
function buildBanner(lines) {
  const CAP = 6, PX = 6, RPX = 11, PITCH = CAP + 3;
  const N = Math.round((CAP * RPX) / 0.716);
  const font = `900 ${N}px "Arial Black", Impact, Arial, sans-serif`;

  const measure = document.createElement("canvas").getContext("2d");
  measure.font = font;
  const maxW = Math.max(...lines.map((t) => measure.measureText(t).width));

  const W = Math.ceil(maxW / PX) + 4;
  const H = lines.length * PITCH + 1;

  const cv = document.createElement("canvas");
  cv.width = W * PX;
  cv.height = H * RPX;
  const ctx = cv.getContext("2d");
  ctx.font = font;
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  lines.forEach((t, i) => ctx.fillText(t, cv.width / 2, (i * PITCH + CAP + 1) * RPX));

  const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
  const g = makeGrid(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let yy = 0; yy < RPX; yy++)
        for (let xx = 0; xx < PX; xx++) sum += data[(((y * RPX + yy) * cv.width) + (x * PX + xx)) * 4 + 3];
      if (sum / (PX * RPX * 255) > 0.38) g[y][x] = { r: "title", sway: 0 };
    }
  return { W, H, g };
}

function buildCake() {
  const W = 48, H = 34, g = makeGrid(W, H);
  const set = (x, y, r, sway) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = { r, sway: sway || 0 }; };

  // plate
  for (let y = 30; y < H; y++)
    for (let x = 0; x < W; x++) {
      const nx = (x - 23.5) / 23.5, ny = (y - 32) / 1.8;
      if (nx * nx + ny * ny <= 1) set(x, y, "plate");
    }

  // a tier: body, frosting with drips, edges
  function tier(x0, x1, y0, y1, phase) {
    const drip = [0, 1, 2, 1];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const d = drip[(x + phase) % 4];
        if (y <= y0 + 1 + d) set(x, y, "frost");
        else if (x === x0 || x === x1 || y === y1) set(x, y, "edge");
        else set(x, y, "body");
      }
  }
  tier(6, 41, 20, 30, 0);   // bottom tier
  tier(12, 35, 11, 19, 2);  // top tier

  // candles + flames
  [16, 23, 30].forEach((c0) => {
    for (let y = 5; y <= 10; y++) { set(c0, y, "candle"); set(c0 + 1, y, "candle"); }
    const flame = [
      [0, [c0], 1],
      [1, [c0, c0 + 1], 0.6],
      [2, [c0 - 1, c0, c0 + 1, c0 + 2], 0.25],
      [3, [c0 - 1, c0, c0 + 1, c0 + 2], 0.1],
      [4, [c0, c0 + 1], 0]
    ];
    flame.forEach(([y, xs, sw]) => xs.forEach((x) => set(x, y, "flame", sw)));
  });

  return { W, H, g };
}

function buildBouquet() {
  const W = 50, H = 42, g = makeGrid(W, H);
  const set = (x, y, r, hue) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = { r, sway: 0, hue }; };
  const T = { x: 25, y: 31 }; // where the stems meet

  // [col, row, size, type, hue]  (every flower has its own color)
  const flowers = [
    [25, 6, 5.5, "daisy", 50],      // yellow
    [12, 11, 5, "blossom", 335],    // pink
    [38, 11, 5, "daisy", 275],      // lavender
    [9, 21, 4, "blossom", 195],     // sky blue
    [41, 21, 4, "blossom", 25],     // orange
    [19, 17, 5, "daisy", 165],      // mint
    [31, 18, 5, "blossom", 352],    // coral red
    [25, 25, 4.5, "daisy", 300]     // magenta-violet
  ];

  // stems
  flowers.forEach(([cx, cy]) => {
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      set(Math.round(cx + (T.x - cx) * t), Math.round(cy + (T.y - cy) * t), "stem");
    }
  });

  // leaves
  [[15, 27, 4.5, 2], [35, 27, 4.5, 2], [20, 29, 3, 1.5], [30, 29, 3, 1.5]].forEach(([cx, cy, rx, ry]) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) set(x, y, "leaf");
      }
  });

  // flowers, back to front, each with a white outline
  flowers.forEach(([cx, cy, r, type, hue]) => {
    const rx = r * 1.9, ry = r;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
        const edge = type === "blossom" ? 0.8 + 0.2 * Math.cos(5 * a) : 0.78 + 0.22 * Math.abs(Math.cos(4 * a));
        if (d > edge) continue;
        if (d < 0.28) set(x, y, "center");
        else if (d > edge - 0.16) set(x, y, "petalEdge");
        else if (type === "daisy" && Math.abs(Math.cos(4 * a)) > 0.8) set(x, y, "petalHi", hue);
        else set(x, y, "petal", hue);
      }
  });

  // wrapping paper (a cone)
  for (let y = 28; y < H; y++) {
    const half = 22 - (y - 28) * 1.5;
    if (half < 1.5) continue;
    for (let x = Math.ceil(25 - half); x <= Math.floor(24 + half); x++) {
      const onEdge = x <= Math.ceil(25 - half) || x >= Math.floor(24 + half);
      if (y <= 29) set(x, y, "rim");
      else if (onEdge) set(x, y, "paperEdge");
      else set(x, y, "paper");
    }
  }

  // ribbon bow
  [[20, 34, 4, 2.2], [30, 34, 4, 2.2]].forEach(([cx, cy, rx, ry]) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) set(x, y, "ribbon");
      }
  });
  for (let y = 33; y <= 35; y++) for (let x = 24; x <= 26; x++) set(x, y, "knot");
  for (let i = 0; i <= 4; i++) { set(24 - Math.round(i * 0.6), 36 + i, "ribbon"); set(26 + Math.round(i * 0.6), 36 + i, "ribbon"); }

  return { W, H, g };
}

/* =====================================================
   Canvas renderer: types the code in, then keeps it alive
   ===================================================== */
const colorCache = new Map();
function hsl(h, s, l) {
  const k = h * 100000 + s * 1000 + l;
  let v = colorCache.get(k);
  if (!v) { v = `hsl(${h}, ${s}%, ${l}%)`; colorCache.set(k, v); }
  return v;
}

function makeArt(canvas, shape, delayMs, opts = {}) {
  const { W, H, g } = shape;
  const ctx = canvas.getContext("2d");
  const cells = [];
  let alive = true;

  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = g[y][x];
      if (!v) continue;
      const def = ROLE[v.r];
      cells.push({
        x, y, def, sway: v.sway,
        hue: v.hue !== undefined ? v.hue : def.h,
        ch: pick(def.c),
        l: rnd(def.l[0], def.l[1]),
        thr: Math.random() * 0.8 + (y / H) * 0.2,   // when this character "decodes" in
        ph: Math.random() * 6.28
      });
    }

  let cw = 8, ch = 15, fs = 13, dpr = 1;

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 300;
    cw = width / W;
    ch = cw * 1.9;
    const height = ch * H;
    canvas.style.height = height + "px";
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = "100px 'Courier New', monospace";
    const mw = ctx.measureText("0").width / 100;
    fs = (cw / mw) * 0.98;
    ctx.font = `${fs}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
  }

  const start = performance.now() + delayMs;
  const DURATION = 3400;

  function draw(now) {
    const t = now / 1000;
    const p = reduceMotion ? 1 : Math.max(0, Math.min(1, (now - start) / DURATION));
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    ctx.font = `${fs}px 'Courier New', monospace`;

    for (const c of cells) {
      if (c.thr > p) continue;
      let l = c.l;
      if (c.def.flick) l = rnd(c.def.l[0], c.def.l[1]);
      else if (!reduceMotion) l += 12 * Math.sin(c.y * 0.35 - t * 2.2 + c.x * 0.08);
      l = Math.max(35, Math.min(100, Math.round(l / 2) * 2));

      let px = (c.x + 0.5) * cw;
      if (c.sway && !reduceMotion) px += Math.sin(t * 7 + c.ph * 0.3) * cw * c.sway * 0.9;
      const py = (c.y + 0.5) * ch;

      // freshly decoded characters flash white
      const fresh = !reduceMotion && c.thr > p - 0.04;
      ctx.fillStyle = fresh ? "#fff" : hsl(c.hue, c.def.s, l);
      ctx.fillText(c.ch, px, py);
    }
  }

  function update() {
    for (const c of cells) {
      const chance = c.def.flick ? 0.6 : 0.035;
      if (Math.random() < chance) c.ch = pick(c.def.c);
    }
  }

  function relayout() { layout(); draw(performance.now()); }

  layout();
  if (!opts.manualResize) window.addEventListener("resize", relayout);

  if (reduceMotion) { draw(performance.now()); }
  else {
    let last = 0;
    (function frame(now) {
      if (!alive) return;
      if (now - last >= 85) { last = now; update(); draw(now); }
      requestAnimationFrame(frame);
    })(performance.now());
  }

  return {
    relayout,
    destroy() {
      alive = false;
      window.removeEventListener("resize", relayout);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };
}

/* ---------- Title: "Enjoy your day!" on top ---------- */
const titleCanvas = document.getElementById("title");
let titleArt = null, titleMode = "";

function titleLines() {
  const w = window.innerWidth;
  if (w >= 1100) return { mode: "1", lines: ["Enjoy your day!"] };
  if (w >= 650)  return { mode: "2", lines: ["Enjoy", "your day!"] };
  return { mode: "3", lines: ["Enjoy", "your", "day!"] };
}

function sizeTitle(W) {
  titleCanvas.style.width = Math.min(window.innerWidth * 0.92, W * 9) + "px";
}

function buildTitle(delay) {
  const { mode, lines } = titleLines();
  titleMode = mode;
  if (titleArt) titleArt.destroy();
  const shape = buildBanner(lines);
  sizeTitle(shape.W);
  titleArt = makeArt(titleCanvas, shape, delay, { manualResize: true });
  titleCanvas._W = shape.W;
}

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (titleLines().mode !== titleMode) buildTitle(0);
    else { sizeTitle(titleCanvas._W); titleArt.relayout(); }
  }, 120);
});

// wait for the fonts so the title letters are shaped correctly
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
  buildTitle(300);
  makeArt(document.getElementById("cake"), buildCake(), 1300);
  makeArt(document.getElementById("bouquet"), buildBouquet(), 2300);
});

/* =====================================================
   Faint falling code in the background
   ===================================================== */
(function rain() {
  if (reduceMotion) return;
  const c = document.getElementById("rain");
  const ctx = c.getContext("2d");
  const FS = 16;
  let cols, drops;

  function resize() {
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    cols = Math.floor(c.width / FS);
    drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -40));
    ctx.fillStyle = "#07030a";
    ctx.fillRect(0, 0, c.width, c.height);
  }
  resize();
  window.addEventListener("resize", resize);

  setInterval(() => {
    ctx.fillStyle = "rgba(7, 3, 10, 0.14)";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.font = FS + "px 'Courier New', monospace";
    ctx.fillStyle = "rgba(255, 120, 175, .8)";
    for (let i = 0; i < cols; i++) {
      ctx.fillText(Math.random() < 0.5 ? "0" : "1", i * FS, drops[i] * FS);
      if (drops[i] * FS > c.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
  }, 75);
})();


/* =====================================================
   Background music
   ===================================================== */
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

// try to start as soon as the page opens (while it fades in from black);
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