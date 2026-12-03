const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Photos: all "sheng" first, then all "marites" ---------- */
// Any file that isn't found in /images is skipped automatically,
// so you can add sheng1.jpg, sheng2.jpg ... later without changing the code.
const PHOTOS = [
  ...Array.from({ length: 15 }, (_, i) => `images/sheng${i + 1}.jpg`),
  ...Array.from({ length: 11 }, (_, i) => `images/marites${i + 1}.jpg`)
];

const ROTATIONS = [-5, 3, -3, 5, -2, 4, -6, 2, -4, 6];
const SHIFTS    = [0, 18, 6, 26, 10, 0, 22, 8];   // px nudge toward the center
const TAPES     = [-5, 4, -2, 6, -7, 3];

const gallery = document.getElementById("gallery");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.18 });

PHOTOS.forEach((src, i) => {
  const shot = document.createElement("div");
  shot.className = "shot";

  const frame = document.createElement("figure");
  frame.className = "polaroid";
  frame.style.setProperty("--rot", ROTATIONS[i % ROTATIONS.length] + "deg");
  frame.style.setProperty("--shift", SHIFTS[i % SHIFTS.length] + "px");
  frame.style.setProperty("--tape", TAPES[i % TAPES.length] + "deg");

  const img = new Image();
  img.src = src;
  img.alt = "A memory together";
  img.decoding = "async";
  img.onerror = () => shot.remove(); // missing file: skip it (alternation keeps working)

  frame.appendChild(img);
  shot.appendChild(frame);
  gallery.appendChild(shot);
  observer.observe(frame);
});

/* ---------- Intro: type, then fade black -> baby pink ---------- */
const intro = document.getElementById("intro");
const typed = document.getElementById("typed");
const TEXT = "let's look back";

function finishIntro() {
  intro.classList.add("to-pink");
  setTimeout(() => {
    intro.classList.add("done");
    document.body.classList.remove("locked");
  }, 1500);
  setTimeout(() => intro.remove(), 3000);
}

if (reduceMotion) {
  intro.remove();
  document.body.classList.remove("locked");
} else {
  let i = 0;
  setTimeout(function type() {
    typed.textContent = TEXT.slice(0, ++i);
    if (i < TEXT.length) {
      setTimeout(type, 110 + Math.random() * 70);
    } else {
      setTimeout(finishIntro, 1400); // let the full text sit for a moment
    }
  }, 900);
}

/* ---------- Cute glowing stickers ---------- */
const STICKERS = ["✨", "💖", "🎀", "🌸", "⭐", "🦋", "🍓", "🧸", "🫧", "💗", "🌷", "☁️"];
const pick = (n) => STICKERS[n % STICKERS.length];

// 1) stickers "stuck" on the corners of the polaroids
document.querySelectorAll(".polaroid").forEach((frame, i) => {
  const left = i % 2 === 0;               // alternate sides
  const s = document.createElement("span");
  s.className = "sticker";
  s.style.setProperty("--d", (i % 5) * 0.4 + "s");
  s.style.setProperty("--r", (left ? -14 : 14) + "deg");
  s.style[left ? "left" : "right"] = "-16px";
  s.style.top = "-22px";
  s.innerHTML = `<i>${pick(i * 3)}</i>`;
  frame.appendChild(s);

  if (i % 2 === 1) {                      // a second, smaller one in the white strip
    const t = document.createElement("span");
    t.className = "sticker";
    t.style.setProperty("--d", (i % 4) * 0.5 + "s");
    t.style.setProperty("--r", "-8deg");
    t.style[left ? "right" : "left"] = "14px";
    t.style.bottom = "10px";
    t.style.fontSize = "1.6rem";
    t.innerHTML = `<i>${pick(i * 3 + 5)}</i>`;
    frame.appendChild(t);
  }
});

// 2) soft floaters in the background
const bg = document.createElement("div");
bg.id = "bgStickers";
bg.setAttribute("aria-hidden", "true");
document.body.appendChild(bg);

const COUNT = window.innerWidth < 600 ? 10 : 18;
for (let i = 0; i < COUNT; i++) {
  const s = document.createElement("span");
  s.className = "sticker";
  s.textContent = pick(i * 5 + 2);
  s.style.left = Math.random() * 94 + "%";
  s.style.top = Math.random() * 90 + "%";
  s.style.fontSize = 18 + Math.random() * 20 + "px";
  s.style.setProperty("--d", -Math.random() * 9 + "s");
  bg.appendChild(s);
}

/* ---------- Letter beside the last photo ---------- */
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Caveat:wght@500&display=swap";
document.head.appendChild(fontLink);

const LETTER = [
  "Years have passed and somehow things don’t feel the same anymore. But why? Because we’ve grown. We’ve become better versions of ourselves and learned from everything we’ve been through. We’ve learned to handle things differently and I think that’s what makes everything so beautiful.",
  "Everything feels new yet so familiar. It’s like getting to know each other all over again but this time with a deeper understanding of who we’ve become. We’ve seen each other grow and have been there through different versions of ourselves. And somehow we’re still here.",
  "I think that’s one of the most beautiful things about growing together. Knowing that even as time changes us there’s still a part of us that feels like home to one another.",
  "I’ll forever be grateful that I got to find you in this lifetime. And if life ever gives me another chance in another lifetime or in a million different versions of this world I hope our paths cross again. I’ll always find my way back to you."
];

// wait until every photo has loaded or been skipped, so we attach to the true last photo
window.addEventListener("load", () => {
  const shots = document.querySelectorAll("#gallery .shot");
  const last = shots[shots.length - 1];
  if (!last) return;

  last.classList.add("has-letter");

  const letter = document.createElement("article");
  letter.className = "letter";
  letter.innerHTML = LETTER.map((t) => `<p>${t}</p>`).join("");

  const s = document.createElement("span");
  s.className = "sticker";
  s.setAttribute("aria-hidden", "true");
  s.textContent = "💌";
  letter.appendChild(s);

  last.appendChild(letter);
  observer.observe(letter);
});

/* ---------- Sparkly "click me" button ---------- */
const ctaFont = document.createElement("link");
ctaFont.rel = "stylesheet";
ctaFont.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,400&display=swap";
document.head.appendChild(ctaFont);

const cta = document.createElement("div");
cta.className = "cta";
cta.innerHTML = `
  <button class="cta-btn" id="clickMe" type="button">click me
    <i class="spark" style="top:-14px;left:8%;--s:1.4rem;--d:0s">✦</i>
    <i class="spark" style="top:-18px;right:14%;--s:1rem;--d:.5s">✧</i>
    <i class="spark" style="bottom:-16px;left:20%;--s:1.1rem;--d:1s">✧</i>
    <i class="spark" style="bottom:-14px;right:6%;--s:1.5rem;--d:1.5s">✦</i>
    <i class="spark" style="top:30%;left:-22px;--s:1.2rem;--d:.8s">✨</i>
    <i class="spark" style="top:35%;right:-22px;--s:1.2rem;--d:1.3s">✨</i>
  </button>`;
document.getElementById("lane").insertBefore(cta, document.querySelector(".end-space"));
observer.observe(cta);

const SPARKS = ["✨", "⭐", "💖", "🌸"];

function sparkleBurst(btn) {
  if (reduceMotion) return;
  const r = btn.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 36; i++) {
    const el = document.createElement("span");
    el.className = "burst";
    el.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
    el.style.fontSize = 14 + Math.random() * 22 + "px";
    document.body.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const dist = 80 + Math.random() * 180;
    const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist;
    el.animate([
      { transform: `translate(${cx}px, ${cy}px) scale(.2) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${cx + dx}px, ${cy + dy}px) scale(1.1) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(${cx + dx * 1.2}px, ${cy + dy * 1.2 + 40}px) scale(.4) rotate(540deg)`, opacity: 0 }
    ], { duration: 1100 + Math.random() * 700, easing: "ease-out", fill: "both" }).onfinish = () => el.remove();
  }
}

const MESSAGE_PAGE = "message.html"; // change this if your message page has a different name

document.getElementById("clickMe").addEventListener("click", (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  stopMusic(1200);   // let the song fade out as we leave the page

  if (reduceMotion) {
    window.location.href = MESSAGE_PAGE;
    return;
  }

  sparkleBurst(btn);

  // fade to baby pink, then go to the message page
  const fade = document.createElement("div");
  fade.className = "page-fade";
  document.body.appendChild(fade);
  setTimeout(() => fade.classList.add("show"), 1100);
  setTimeout(() => { window.location.href = MESSAGE_PAGE; }, 1800);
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

// 1) try to start right away (same moment "let's look back" starts typing)
// 2) browsers sometimes block that, so if it fails we start on her first tap / key press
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