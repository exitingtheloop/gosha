import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = window.matchMedia("(pointer: coarse)").matches;

/* ── data (single source) ───────────────────────────────────────────── */
const CONTRACT = "6JCSfMz7xpeCB9WZhCHPgvhpb88xHujk2M7XWivGpump";
const CA_LIVE = CONTRACT !== "TBD" && CONTRACT.length > 8;
const SOCIALS = { x: "https://x.com/i/communities/1978529765356081346", tt: "https://www.tiktok.com/@raven.gosha4" };
const shortCA = CA_LIVE ? `${CONTRACT.slice(0, 4)}…${CONTRACT.slice(-4)}` : "CA soon";
document.querySelectorAll("[data-ca-short]").forEach((e) => (e.textContent = shortCA));
document.querySelectorAll("[data-soc]").forEach((a) => {
  const u = SOCIALS[a.dataset.soc];
  if (u && u !== "#") a.href = u;
});

const nf = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const nfFull = new Intl.NumberFormat("en");

/* ── toast (also the notification storm) ────────────────────────────── */
function toast(msg, kind) {
  const el = document.createElement("div");
  el.textContent = msg;
  Object.assign(el.style, {
    position: "fixed", top: "auto", right: "1.2rem", zIndex: "10001",
    padding: "0.8rem 1rem", maxWidth: "78vw",
    background: kind === "note" ? "#0e0e14" : "#c6ff3a",
    color: kind === "note" ? "#fdfdfb" : "#07070a",
    border: kind === "note" ? "1px solid rgba(255,255,255,0.1)" : "none",
    fontFamily: "Inter, sans-serif", fontWeight: "600", fontSize: "0.84rem",
    borderRadius: "12px", opacity: "0", transform: "translateX(30px)",
    transition: "opacity .3s ease, transform .3s cubic-bezier(.2,.9,.2,1)",
    boxShadow: "0 10px 40px rgba(0,0,0,.5)", pointerEvents: "none",
  });
  document.body.appendChild(el);
  const stack = document.querySelectorAll(".gtoast");
  el.classList.add("gtoast");
  el.style.bottom = 1.2 + stack.length * 3.4 + "rem";
  requestAnimationFrame(() => { el.style.opacity = "1"; el.style.transform = "translateX(0)"; });
  setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translateX(30px)"; setTimeout(() => el.remove(), 350); }, 2600);
}

/* ── flash engine ───────────────────────────────────────────────────── */
const flashEl = document.getElementById("flash");
let lastFlash = 0;
function flash(strong) {
  if (reduced) return;
  const now = performance.now();
  if (now - lastFlash < 800) return;
  lastFlash = now;
  gsap.timeline()
    .set(flashEl, { opacity: 0 })
    .to(flashEl, { opacity: strong ? 0.9 : 0.55, duration: 0.06, ease: "power2.out" })
    .to(flashEl, { opacity: 0, duration: strong ? 0.35 : 0.22, ease: "power2.in" });
}

/* ── hearts ─────────────────────────────────────────────────────────── */
const heartsEl = document.getElementById("hearts");
function spawnHearts(x, y, n) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    const h = document.createElement("div");
    h.className = "heart " + (i % 3 === 0 ? "g" : i % 3 === 1 ? "" : "w");
    heartsEl.appendChild(h);
    gsap.set(h, { x, y, scale: 0.5 + Math.random() * 0.7, opacity: 1 });
    gsap.to(h, {
      x: x + (Math.random() - 0.5) * 180,
      y: y - 160 - Math.random() * 220,
      rotation: (Math.random() - 0.5) * 90,
      opacity: 0, duration: 1 + Math.random() * 0.8, ease: "power1.out",
      onComplete: () => h.remove(),
    });
  }
}

/* ── count up + idle drift ──────────────────────────────────────────── */
function fmt(v, full) { return full ? nfFull.format(Math.round(v)) : nf.format(Math.round(v)); }
function countUp(el) {
  const target = +el.dataset.count;
  const full = el.dataset.format !== "compact";
  const o = { v: 0 };
  gsap.to(o, { v: target, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = fmt(o.v, full)) });
  const drift = +el.dataset.drift;
  if (drift && !reduced) {
    let cur = target;
    setInterval(() => { cur += drift; el.textContent = fmt(cur, full); }, 1000);
  }
}
function initCounters() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    if (reduced) { el.textContent = fmt(+el.dataset.count, el.dataset.format !== "compact"); return; }
    ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => countUp(el) });
  });
}

/* ── watching pill (random walk) ────────────────────────────────────── */
function initWatching() {
  const el = document.querySelector("[data-watch]");
  let v = 3742;
  setInterval(() => {
    v += Math.round((Math.random() - 0.45) * 90);
    v = Math.max(3200, Math.min(4200, v));
    el.textContent = nfFull.format(v);
  }, 2600);
}

/* ── smooth scroll ──────────────────────────────────────────────────── */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length > 1 && document.querySelector(a.getAttribute("href"))) {
      e.preventDefault();
      lenis.scrollTo(a.getAttribute("href"), { offset: -40, duration: 1.2 });
    }
  });
}

/* ── reticle cursor ─────────────────────────────────────────────────── */
if (!coarse) {
  const r = document.getElementById("reticle");
  gsap.set(r, { xPercent: -50, yPercent: -50 });
  const xT = gsap.quickTo(r, "x", { duration: 0.2, ease: "power3" });
  const yT = gsap.quickTo(r, "y", { duration: 0.2, ease: "power3" });
  window.addEventListener("mousemove", (e) => { xT(e.clientX); yT(e.clientY); });
  window.addEventListener("mouseover", (e) => r.classList.toggle("hover", !!e.target.closest("a,button")));
}

/* ── nav condense ───────────────────────────────────────────────────── */
const nav = document.getElementById("nav");
window.addEventListener("scroll", () => nav.classList.toggle("nav--scrolled", window.scrollY > 60), { passive: true });

/* ── marquees ───────────────────────────────────────────────────────── */
function initMarquees() {
  if (reduced) return;
  document.querySelectorAll("[data-marquee]").forEach((row, i) => {
    gsap.to(row, { xPercent: -50, repeat: -1, duration: 24 + i * 6, ease: "none" });
  });
}

/* ── clip UI + the feed signature ───────────────────────────────────── */
const RAVEN = '<svg viewBox="0 0 100 100"><use href="#raven"/></svg>';
function boxLast(cap) {
  const parts = cap.split(" ");
  const last = parts.pop();
  return parts.join(" ") + " <b>" + last + "</b>";
}
function buildClips() {
  const clips = [...document.querySelectorAll(".clip")];
  const VIEWS = [27300000, 24000000, 15600000, 332700, 247000, 3664]; // real per-clip views
  clips.forEach((clip, i) => {
    const v = VIEWS[i] || 100000;
    clip.dataset.likes = Math.round(v * 0.14);
    clip.dataset.comments = Math.round(v * 0.006);
    clip.dataset.shares = Math.round(v * 0.02);
    clip.dataset.saves = Math.round(v * 0.03);
    clip.innerHTML = `
      <div class="clip__bg"><img src="./clips/gosha-${i + 1}.jpg" onerror="this.onerror=null;this.src='./gosha.jpg'" alt="" style="object-position:50% 42%" /><div class="clip__tint"></div></div>
      <div class="clip__top"><span class="dot-av"><img src="./gosha.jpg" alt="" /></span><b>@gosha</b><svg class="check"><use href="#check"/></svg><span class="clip__follow">follow</span></div>
      <div class="clip__cap">${clip.dataset.cap}</div>
      <div class="clip__sound">&#9835; original sound - gosha</div>
      <div class="clip__rail">
        <div class="clip__act like"><span class="ic">&#10084;</span><b data-r="likes">0</b></div>
        <div class="clip__act"><span class="ic">&#128172;</span><b data-r="comments">0</b></div>
        <div class="clip__act"><span class="ic">&#8631;</span><b data-r="shares">0</b></div>
        <div class="clip__act"><span class="ic">&#9733;</span><b data-r="saves">0</b></div>
      </div>`;
  });
  // progress dots
  const dots = document.createElement("div");
  dots.className = "feed__pct";
  dots.innerHTML = clips.map((_, i) => `<i class="${i === 0 ? "on" : ""}"></i>`).join("");
  document.querySelector(".phone").appendChild(dots);
  return clips;
}
function rollClip(clip) {
  clip.querySelectorAll("[data-r]").forEach((b) => {
    const target = +clip.dataset[b.dataset.r];
    const o = { v: target * 0.6 };
    gsap.to(o, { v: target, duration: 0.7, ease: "power2.out", onUpdate: () => (b.textContent = nf.format(Math.round(o.v))) });
  });
}
function initFeed() {
  const clips = buildClips();
  const N = clips.length;
  const reel = document.getElementById("reel");
  const dots = document.querySelectorAll(".feed__pct i");
  const stamp = document.getElementById("stamp");
  let cur = -1;
  const onClip = (idx) => {
    if (idx === cur) return;
    cur = idx;
    dots.forEach((d, i) => d.classList.toggle("on", i === idx));
    rollClip(clips[idx]);
    const likeIc = clips[idx].querySelector(".like .ic");
    if (likeIc) { const b = likeIc.getBoundingClientRect(); spawnHearts(b.left + b.width / 2, b.top + b.height / 2, 12); }
    flash(idx >= N - 2);
    if (idx === N - 1) {
      gsap.fromTo(stamp, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" });
      gsap.to(stamp, { opacity: 0, delay: 1, duration: 0.5 });
    }
  };

  if (reduced) {
    clips.forEach((c) => rollClip(c));
    return;
  }
  onClip(0);
  gsap.to(reel, {
    yPercent: -100 * (N - 1), ease: "none",
    scrollTrigger: {
      trigger: ".feed__pin", start: "top top", end: () => "+=" + N * window.innerHeight,
      pin: true, scrub: 0.5, anticipatePin: 1,
      snap: { snapTo: 1 / (N - 1), duration: 0.25, ease: "power2.inOut" },
      onUpdate: (self) => onClip(Math.round(self.progress * (N - 1))),
    },
  });
}

/* ── viral wall ─────────────────────────────────────────────────────── */
const POSTS = [
  { n: "not your bird", h: "@corvidcrasher", v: true, b: "the pig toy video rewired my brain. 27.3M of us watched it. GOSHA.", l: 84200, r: 3100 },
  { n: "flock leader", h: "@earlycaw", v: false, b: '"bring me some more money" is the best financial advice on this app.', l: 210000, r: 9400 },
  { n: "menace intern", h: "@spotted.daily", v: true, b: "what a distinguished gentleman. no bird has ever been this unbothered.", l: 51000, r: 1800 },
  { n: "down bad", h: "@feed.hostage", v: false, b: "came for one clip, stayed for a raven that eats eggs like a king. it is 3am.", l: 128000, r: 6200 },
  { n: "the timeline", h: "@viraldaily", v: true, b: "5.1M likes, 103.7K obsessed, and he follows exactly FOUR accounts. iconic.", l: 340000, r: 15000 },
  { n: "stan account", h: "@goshahive", v: false, b: '"fine ill do it my self" he said, and then he did it. king behavior.', l: 76000, r: 2900 },
];
function initPosts() {
  const wrap = document.getElementById("posts");
  wrap.innerHTML = POSTS.map((p) => `
    <div class="post reveal">
      <div class="post__head">
        <div class="post__av"></div>
        <div>
          <div class="post__name">${p.n}${p.v ? '<svg class="check"><use href="#check"/></svg>' : ""}</div>
          <div class="post__handle">${p.h}</div>
        </div>
      </div>
      <p class="post__body">${p.b}</p>
      <div class="post__foot"><span>&#10084; <b>${nf.format(p.l)}</b></span><span>&#8631; <b>${nf.format(p.r)}</b></span></div>
    </div>`).join("");
}

/* ── reveals + spotted ──────────────────────────────────────────────── */
function initReveals() {
  if (reduced) return;
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, { y: 40, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  const stamp = document.getElementById("spottedStamp");
  ScrollTrigger.create({
    trigger: ".spotted", start: "top 70%", once: true,
    onEnter: () => { gsap.from(stamp, { scale: 1.6, autoAlpha: 0, rotate: -4, duration: 0.5, ease: "back.out(2)" }); flash(true); },
  });
  // section-entry flashes
  ["#viral", "#meet", "#buy"].forEach((s) =>
    ScrollTrigger.create({ trigger: s, start: "top 72%", once: true, onEnter: () => flash(false) })
  );
  // notification storm
  const notes = ["gosha just hit 10M", "@earlycaw shared your clip", "new stitch from @goshahive", "you are going viral", "the flock is up right now"];
  ScrollTrigger.create({
    trigger: "#join", start: "top 80%", once: true,
    onEnter: () => notes.forEach((m, i) => setTimeout(() => toast(m, "note"), i * 500)),
  });
}

/* ── ca copy + socials + tap hearts ─────────────────────────────────── */
async function copyCA() {
  if (!CA_LIVE) { toast("$GOSHA drops soon. stay loud."); return; }
  try { await navigator.clipboard.writeText(CONTRACT); }
  catch (e) { const t = document.createElement("textarea"); t.value = CONTRACT; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
  flash(true);
  toast("CA copied. go paparazzi it on pump.fun");
}
document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", copyCA));
document.querySelectorAll("[data-soc]").forEach((a) =>
  a.addEventListener("click", (e) => { if (SOCIALS[a.dataset.soc] === "#") { e.preventDefault(); toast("socials dropping soon. caw."); } })
);
document.querySelectorAll("[data-tap]").forEach((el) =>
  el.addEventListener("pointerdown", (e) => spawnHearts(e.clientX, e.clientY, 8))
);

/* ── sound toggle (visual; wire real audio later) ───────────────────── */
const sound = document.getElementById("sound");
let muted = true;
sound.classList.add("muted");
sound.addEventListener("click", () => { muted = !muted; sound.classList.toggle("muted", muted); if (!muted) flash(false); });

/* ── phone clock ────────────────────────────────────────────────────── */
function tickClock() {
  const el = document.getElementById("phoneClock");
  if (!el) return;
  const set = () => { const d = new Date(); el.textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")}`; };
  set(); setInterval(set, 30000);
}

/* ── boot ───────────────────────────────────────────────────────────── */
function start() {
  initCounters();
  initWatching();
  initMarquees();
  initFeed();
  initPosts();
  initReveals();
  tickClock();
  document.getElementById("watching").hidden = false;
  document.getElementById("sound").hidden = false;
  ScrollTrigger.refresh();
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

const pre = document.getElementById("pre");
let done = false;
function finishPre() {
  if (done) return; done = true;
  start();
  gsap.to(pre, { yPercent: -100, duration: 0.8, ease: "power4.inOut", onComplete: () => (pre.style.display = "none") });
  // hard fallback: the loader can never trap the user, even if rAF is throttled
  setTimeout(() => (pre.style.display = "none"), 1200);
}
if (reduced) { pre.style.display = "none"; start(); }
else {
  setTimeout(finishPre, 2600); // guaranteed
  gsap.timeline()
    .to(".pre__buffer", { opacity: 0.4, repeat: 3, yoyo: true, duration: 0.35 }, 0)
    .add(() => flash(true), 1.5)
    .to("#preSpotted", { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)", startAt: { scale: 1.5 } }, 1.55)
    .to(".pre__spin, .pre__buffer", { opacity: 0, duration: 0.3 }, 1.6)
    .add(finishPre, 2.3);
}
