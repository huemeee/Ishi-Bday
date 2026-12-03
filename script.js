const btn = document.getElementById("startBtn");
const FLOWERS = ["🌸", "🌷", "🌼", "🌺", "💮", "🌻"];
const MAIN_PAGE = "main.html"; // change this to your main page file

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function releaseFlowers() {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const count = 45;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "flower";
    el.textContent = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
    el.style.fontSize = 18 + Math.random() * 26 + "px";
    document.body.appendChild(el);

    // start somewhere along the button, burst upward/outward, then drift down
    const startX = cx + (Math.random() - 0.5) * rect.width * 0.8;
    const dx = (Math.random() - 0.5) * window.innerWidth * 0.9;
    const peak = -(120 + Math.random() * window.innerHeight * 0.55);
    const fall = window.innerHeight * 0.5 + Math.random() * 200;
    const spin = (Math.random() - 0.5) * 720;
    const duration = 1500 + Math.random() * 900;

    el.animate(
      [
        { transform: `translate(${startX}px, ${cy}px) scale(.3) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${startX + dx * 0.6}px, ${cy + peak}px) scale(1) rotate(${spin * 0.6}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${startX + dx}px, ${cy + fall}px) scale(.9) rotate(${spin}deg)`, opacity: 0 }
      ],
      { duration, delay: Math.random() * 250, easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" }
    ).onfinish = () => el.remove();
  }
}

btn.addEventListener("click", () => {
  btn.disabled = true;

  if (reduceMotion) {
    window.location.href = MAIN_PAGE;
    return;
  }

  releaseFlowers();

  const fade = document.createElement("div");
  fade.className = "fade-out";
  document.body.appendChild(fade);

  setTimeout(() => fade.classList.add("show"), 1500);
  setTimeout(() => { window.location.href = MAIN_PAGE; }, 2100);
});

/* Falling girly snow */
(function makeSnow() {
  if (reduceMotion) return;
  const snow = document.getElementById("snow");
  const ITEMS = ["🤍", "💖", "✨", "🌸", "🎀", "🩷"];
  const COUNT = window.innerWidth < 600 ? 28 : 50;

  for (let i = 0; i < COUNT; i++) {
    const el = document.createElement("span");
    el.textContent = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    el.style.left = Math.random() * 100 + "%";
    el.style.fontSize = 12 + Math.random() * 20 + "px";
    el.style.setProperty("--sway", (Math.random() - 0.5) * 120 + "px");
    el.style.animationDuration = 7 + Math.random() * 8 + "s";
    el.style.animationDelay = -Math.random() * 15 + "s"; // start mid-fall, no empty screen
    snow.appendChild(el);
  }
})();