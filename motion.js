// Motion layer: scroll reveals, hero parallax, word-by-word highlights, counters,
// college carousel, segmented-control indicator, sheet-style dialog exit.
// Respects prefers-reduced-motion: content is shown immediately, nothing moves on scroll.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rtl = () => document.documentElement.dir === "rtl";

  // ---------- word splitting (hero title + scroll-highlight statements) ----------
  let highlights = [];
  function split(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((word, i) => {
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = word;
      s.style.setProperty("--i", i);
      el.append(s);
      if (i < words.length - 1) el.append(" ");
    });
  }
  function splitAll() {
    $$("[data-split], [data-highlight]").forEach(split);
    highlights = $$("[data-highlight]").map((el) => ({ el, words: $$(".w", el), lit: -1 }));
    if (reduce) highlights.forEach((h) => h.words.forEach((w) => w.classList.add("lit")));
  }
  function updateHighlights(vh) {
    if (reduce) return;
    highlights.forEach((h) => {
      const r = h.el.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.32));
      const n = Math.round(p * h.words.length);
      if (n === h.lit) return;
      h.words.forEach((w, i) => w.classList.toggle("lit", i < n));
      h.lit = n;
    });
  }

  // ---------- count-up numbers ----------
  function countUp(el) {
    const to = Number(el.dataset.count);
    const from = Number(el.dataset.from || 0);
    if (reduce) return void (el.textContent = to);
    const t0 = performance.now();
    const dur = 1600;
    const tick = (now) => {
      const p = clamp((now - t0) / dur);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // ease-out-expo
      el.textContent = Math.round(from + (to - from) * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---------- list "intro" choreography inside the portal ----------
  function introduce(el) {
    if (!el) return;
    el.classList.add("seen");
    if (reduce) return;
    el.classList.remove("intro");
    void el.offsetWidth; // restart animations
    el.classList.add("intro");
    clearTimeout(el._introTimer);
    el._introTimer = setTimeout(() => el.classList.remove("intro"), 1800);
  }

  // ---------- scroll reveals ----------
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        io.unobserve(el);
        el.classList.add("in");
        if (el.hasAttribute("data-stagger")) setTimeout(() => el.classList.add("done"), 1700);
        $$("[data-count]", el).forEach(countUp);
        if (el.id === "calendar") introduce(el);
      }),
    { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
  );
  $$("[data-stagger]").forEach((el) => [...el.children].forEach((c, i) => c.style.setProperty("--i", i)));
  $$("[data-reveal], [data-stagger], #calendar").forEach((el) => io.observe(el));

  // ---------- segmented control indicator ----------
  const tabs = $(".tabs");
  const indicator = $(".tab-indicator");
  function moveIndicator(instant) {
    const active = $(".tab.active", tabs);
    if (!active || !indicator) return;
    if (instant) indicator.style.transition = "none";
    indicator.style.width = active.offsetWidth + "px";
    indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    if (instant) {
      void indicator.offsetWidth;
      indicator.style.transition = "";
    }
  }
  const lists = { schedule: "#calendar", absences: "#absence-list", contact: "#prof-list" };
  tabs.addEventListener("click", (e) => {
    const t = e.target.closest(".tab");
    if (!t) return;
    moveIndicator(false);
    introduce($(lists[t.dataset.tab]));
  });

  // ---------- college carousel ----------
  const car = $(".carousel");
  const [prev, next] = $$(".carousel-nav .circle-btn");
  function updateCarNav() {
    const max = car.scrollWidth - car.clientWidth;
    const x = Math.abs(car.scrollLeft);
    prev.disabled = x < 4;
    next.disabled = x > max - 4;
  }
  [prev, next].forEach((b) =>
    b.addEventListener("click", () => {
      const step = car.firstElementChild.offsetWidth + 20;
      car.scrollBy({ left: step * Number(b.dataset.dir) * (rtl() ? -1 : 1), behavior: reduce ? "auto" : "smooth" });
    })
  );
  car.addEventListener("scroll", updateCarNav, { passive: true });

  // ---------- pointer spotlight ----------
  $$(".spot").forEach((el) =>
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    })
  );

  // ---------- sheet dialog: animated exit ----------
  const dlg = $("#class-dialog");
  if (dlg && !reduce) {
    const nativeClose = HTMLDialogElement.prototype.close;
    dlg.close = function () {
      if (!this.open || this.classList.contains("closing")) return;
      this.classList.add("closing");
      setTimeout(() => {
        this.classList.remove("closing");
        nativeClose.call(this);
      }, 200);
    };
    dlg.addEventListener("cancel", (e) => {
      e.preventDefault();
      dlg.close();
    });
  }

  // ---------- mobile menu: also close when tapping the page ----------
  document.addEventListener("click", (e) => {
    const links = $(".nav-links");
    if (links.classList.contains("open") && !e.target.closest(".site-header")) {
      links.classList.remove("open");
      $(".menu-toggle").setAttribute("aria-expanded", "false");
    }
  });

  // ---------- scroll-linked frame ----------
  const hero = $(".hero");
  const heroInner = $(".hero-inner");
  const aurora = $(".aurora");
  const cue = $(".scroll-cue");
  const progress = $(".scroll-progress");
  const header = $(".site-header");
  const tileWrap = $(".tiles");
  const tiles = $$("[data-speed]");
  let ticking = false;

  function frame() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle("scrolled", y > 8);
    updateHighlights(vh);
    if (reduce) return;

    // Hero: content recedes (scale + fade), aurora moves slower (parallax depth)
    const hh = hero.offsetHeight;
    if (y <= hh) {
      const p = y / hh;
      heroInner.style.transform = `translate3d(0, ${p * 110}px, 0) scale(${1 - p * 0.08})`;
      heroInner.style.opacity = String(clamp(1 - p * 1.4));
      aurora.style.transform = `translate3d(0, ${p * 200}px, 0) scale(${1 + p * 0.15})`;
      cue.style.opacity = String(clamp(1 - p * 5));
    }

    // Campus tiles: counter-moving parallax relative to the grid's centre
    const r = tileWrap.getBoundingClientRect();
    if (r.bottom > -200 && r.top < vh + 200) {
      const d = r.top + r.height / 2 - vh / 2;
      tiles.forEach((t) => {
        const shift = clamp(d * Number(t.dataset.speed), -44, 44); // keep drift subtle on any screen size
        t.style.transform = `translate3d(0, ${shift}px, 0)`;
      });
    }
  }
  const requestFrame = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frame);
    }
  };
  addEventListener("scroll", requestFrame, { passive: true });
  addEventListener("resize", () => {
    moveIndicator(true);
    updateCarNav();
    requestFrame();
  });

  // ---------- language switch: re-split words, re-measure ----------
  document.addEventListener("yu:lang", () => {
    splitAll();
    moveIndicator(true);
    updateCarNav();
    requestFrame();
  });

  // ---------- init ----------
  splitAll();
  moveIndicator(true);
  updateCarNav();
  frame();
  if (reduce) $$("[data-reveal], [data-stagger], #calendar").forEach((el) => el.classList.add("in", "seen", "done"));
  if (document.fonts) document.fonts.ready.then(() => moveIndicator(true));
})();
