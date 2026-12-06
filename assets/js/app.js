/* Shared layout, language + theme switching, interactions. No dependencies. */
(function () {
  "use strict";

  const LANGS = ["kk", "ru", "en"];
  const LANG_LABELS = { kk: "ҚАЗ", ru: "РУС", en: "ENG" };
  const EMAIL = "m_shpanova@kbtu.kz";
  const PAGES = [
    { id: "home", href: "index.html" },
    { id: "education", href: "education.html" },
    { id: "projects", href: "projects.html" },
    { id: "life", href: "life.html" },
    { id: "contact", href: "contact.html" }
  ];
  const page = document.body.dataset.page || "home";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- storage helpers (storage may be blocked) ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  /* ---------- language ---------- */
  function detectLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(fromUrl)) return fromUrl;
    const saved = store.get("lang");
    if (LANGS.includes(saved)) return saved;
    const nav = (navigator.language || "").slice(0, 2).toLowerCase();
    return nav === "kk" ? "kk" : nav === "ru" ? "ru" : "en";
  }
  let lang = detectLang();
  const t = (key) => (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;

  /* ---------- decorative background ---------- */
  function buildBackground() {
    const aurora = document.createElement("div");
    aurora.className = "bg-aurora";
    aurora.setAttribute("aria-hidden", "true");
    aurora.innerHTML = "<span></span><span></span><span></span>";
    const grid = document.createElement("div");
    grid.className = "bg-grid";
    grid.setAttribute("aria-hidden", "true");
    const progress = document.createElement("div");
    progress.className = "progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.prepend(aurora, grid, progress);

    if (finePointer && !reduceMotion) {
      const glow = document.createElement("div");
      glow.className = "cursor-glow";
      glow.setAttribute("aria-hidden", "true");
      document.body.prepend(glow);
      let x = -500, y = -500, cx = x, cy = y;
      addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
      (function loop() {
        cx += (x - cx) * 0.12; cy += (y - cy) * 0.12;
        glow.style.left = cx + "px"; glow.style.top = cy + "px";
        requestAnimationFrame(loop);
      })();
    }

    const toTop = document.createElement("button");
    toTop.type = "button";
    toTop.className = "to-top";
    toTop.textContent = "↑";
    toTop.dataset.i18nAttr = "aria-label:nav.top;title:nav.top";
    toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
    document.body.append(toTop);

    const onScroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
      toTop.classList.toggle("show", scrollY > 600);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- header / footer ---------- */
  function buildHeader() {
    const header = document.createElement("header");
    header.className = "site-header";
    const links = PAGES.map(
      (p) => `<li><a href="${p.href}" data-i18n="nav.${p.id}"${p.id === page ? ' aria-current="page"' : ""}></a></li>`
    ).join("");
    const langs = LANGS.map(
      (l) => `<button type="button" class="lang-btn" data-lang="${l}" lang="${l}">${LANG_LABELS[l]}</button>`
    ).join("");
    header.innerHTML = `
      <a class="skip-link" href="#main" data-i18n="nav.skip"></a>
      <div class="container header-inner">
        <a class="brand" href="index.html"><span class="brand-dot" aria-hidden="true">M</span><span class="brand-name">Madina Shpanova</span></a>
        <nav id="site-nav" class="site-nav" data-i18n-attr="aria-label:nav.menu"><ul>${links}</ul></nav>
        <div class="lang-switch" role="group" data-i18n-attr="aria-label:nav.lang">${langs}</div>
        <button type="button" class="theme-btn" data-i18n-attr="aria-label:nav.theme;title:nav.theme"></button>
        <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="site-nav">
          <span class="menu-icon" aria-hidden="true"></span><span class="sr-only" data-i18n="nav.menu"></span>
        </button>
      </div>`;
    document.body.prepend(header);

    const toggle = header.querySelector(".menu-toggle");
    const nav = header.querySelector(".site-nav");
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
    header.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
    header.querySelector(".theme-btn").addEventListener("click", toggleTheme);
    paintThemeIcon();
  }

  function buildFooter() {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container footer-inner">
        <p>© 2026 Madina Shpanova · <a href="contact.html#privacy" data-i18n="footer.privacy"></a></p>
        <p class="muted" data-i18n="footer.made"></p>
      </div>`;
    document.body.append(footer);
  }

  /* ---------- theme ---------- */
  function currentTheme() { return document.documentElement.dataset.theme === "light" ? "light" : "dark"; }
  function paintThemeIcon() {
    const b = document.querySelector(".theme-btn");
    if (b) b.textContent = currentTheme() === "light" ? "☾" : "☀";
  }
  function toggleTheme() {
    const next = currentTheme() === "light" ? "dark" : "light";
    if (next === "light") document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next === "light" ? "#cfe3f7" : "#0b0d17");
    store.set("theme", next);
    paintThemeIcon();
  }

  /* ---------- translations ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
    document.title = t(`meta.${page}.title`);
    const desc = document.querySelector('meta[name="description"]');
    if (desc && I18N.en[`meta.${page}.desc`]) desc.setAttribute("content", t(`meta.${page}.desc`));
    document.querySelectorAll(".lang-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    // keep the language in internal links so it survives even without localStorage
    document.querySelectorAll('a[href*=".html"]').forEach((a) => {
      const url = new URL(a.getAttribute("href"), location.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set("lang", lang);
      a.setAttribute("href", url.pathname.split("/").pop() + url.search + url.hash);
    });
    restartRotator();
    document.querySelectorAll(".carousel").forEach((c) => c._update && c._update());
  }

  function setLang(next) {
    if (!LANGS.includes(next) || next === lang) return;
    lang = next;
    store.set("lang", lang);
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLang();
    clearFormErrors();
  }

  /* ---------- typing role rotator (home) ---------- */
  let rotTimer = null;
  function restartRotator() {
    const el = document.querySelector(".rotator .word");
    if (!el) return;
    clearTimeout(rotTimer);
    const words = t("home.roles").split("|");
    if (reduceMotion) { el.textContent = words[0]; return; }
    let w = 0, i = 0, deleting = false;
    (function tick() {
      const word = words[w];
      i += deleting ? -1 : 1;
      el.textContent = word.slice(0, i);
      let delay = deleting ? 28 : 55;
      if (!deleting && i === word.length) { deleting = true; delay = 1900; }
      else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      rotTimer = setTimeout(tick, delay);
    })();
  }

  /* ---------- card spotlight + 3D tilt ---------- */
  function initCards() {
    if (!finePointer) return;
    document.querySelectorAll(".card").forEach((card) => {
      const tilt = card.hasAttribute("data-tilt") && !reduceMotion;
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", px * 100 + "%");
        card.style.setProperty("--my", py * 100 + "%");
        if (tilt) card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
    // magnetic buttons
    if (!reduceMotion) document.querySelectorAll(".btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- images: placeholder when missing ---------- */
  function guardImages() {
    document.querySelectorAll("img").forEach((img) => {
      const fail = () => img.closest("figure, .media, .portrait")?.classList.add("img-missing");
      if (img.complete && img.naturalWidth === 0) fail();
      img.addEventListener("error", fail);
    });
  }

  /* ---------- lightbox (gallery + carousel), with prev/next and arrow keys ---------- */
  function initLightbox() {
    const triggers = [...document.querySelectorAll(".gallery button, .slide .zoom, .mini-gallery button, .pswipe .ps-slide:not(.ps-empty)")];
    if (!triggers.length) return;
    const box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-hidden", "true");
    box.innerHTML = `<button type="button" class="close" data-i18n-attr="aria-label:life.lightbox.close">✕</button>
      <button type="button" class="nav l" data-i18n-attr="aria-label:ncoc.prev">←</button>
      <img alt=""><button type="button" class="nav r" data-i18n-attr="aria-label:ncoc.next">→</button><p class="cap"></p>`;
    document.body.append(box);
    const img = box.querySelector("img"), cap = box.querySelector(".cap"), close = box.querySelector(".close");
    let group = [], idx = 0, opener = null;
    const show = (i) => {
      idx = (i + group.length) % group.length;
      const src = group[idx].querySelector("img");
      img.src = src.currentSrc || src.src; img.alt = src.alt; cap.textContent = src.alt;
      box.querySelectorAll(".nav").forEach((n) => (n.hidden = group.length < 2));
    };
    const hide = () => { box.classList.remove("open"); box.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; opener && opener.focus(); };
    triggers.forEach((btn) => btn.addEventListener("click", () => {
      if (btn.closest(".img-missing")) return;
      const parent = btn.closest(".gallery, .carousel-track, .mini-gallery, .pswipe");
      group = [...parent.querySelectorAll(".gallery button, .slide .zoom, .mini-gallery button, .pswipe .ps-slide:not(.ps-empty)")].filter((b) => !b.closest(".img-missing"));
      opener = btn;
      show(group.indexOf(btn));
      box.classList.add("open"); box.removeAttribute("aria-hidden"); document.body.style.overflow = "hidden"; close.focus();
    }));
    close.addEventListener("click", hide);
    box.querySelector(".nav.l").addEventListener("click", () => show(idx - 1));
    box.querySelector(".nav.r").addEventListener("click", () => show(idx + 1));
    box.addEventListener("click", (e) => { if (e.target === box) hide(); });
    let sx = null;
    box.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    });
    addEventListener("keydown", (e) => {
      if (!box.classList.contains("open")) return;
      if (e.key === "Escape") hide();
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "ArrowLeft") show(idx - 1);
    });
  }

  /* ---------- swipe carousel: native scroll-snap + buttons, dots, mouse drag, keys ---------- */
  function initCarousels() {
    document.querySelectorAll(".carousel").forEach((car) => {
      const track = car.querySelector(".carousel-track");
      const slides = [...track.querySelectorAll(".slide")];
      const prev = car.querySelector(".prev"), next = car.querySelector(".next"), dots = car.querySelector(".dots");
      const go = (i) => {
        i = Math.max(0, Math.min(slides.length - 1, i));
        track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      };
      const current = () => {
        let best = 0, dist = Infinity;
        slides.forEach((sl, k) => { const d = Math.abs(sl.offsetLeft - slides[0].offsetLeft - track.scrollLeft); if (d < dist) { dist = d; best = k; } });
        return best;
      };
      dots.innerHTML = slides.map((_, i) => `<button type="button" data-i="${i}"></button>`).join("");
      const dotBtns = [...dots.children];
      dotBtns.forEach((d) => d.addEventListener("click", () => go(+d.dataset.i)));
      const update = () => {
        const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
        const i = atEnd ? slides.length - 1 : current();
        dotBtns.forEach((d, k) => {
          d.setAttribute("aria-current", String(k === i));
          d.setAttribute("aria-label", `${t("ncoc.goto")} ${k + 1} / ${slides.length}`);
        });
        prev.disabled = track.scrollLeft < 4;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      };
      prev.addEventListener("click", () => go(current() - 1));
      next.addEventListener("click", () => go(current() + 1));
      track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
      track.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
        if (e.key === "ArrowLeft") { e.preventDefault(); prev.click(); }
      });
      // mouse drag on desktop (touch already swipes natively)
      let down = false, startX = 0, startLeft = 0, moved = false;
      track.addEventListener("pointerdown", (e) => {
        if (e.pointerType !== "mouse") return;
        down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft;
      });
      addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 5) { moved = true; track.classList.add("dragging"); }
        if (moved) track.scrollLeft = startLeft - dx;
      });
      addEventListener("pointerup", () => {
        if (!down) return;
        down = false;
        if (moved) {
          track.classList.remove("dragging");
          go(current());
          // swallow the click that follows a drag so the lightbox does not open
          const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
          track.addEventListener("click", swallow, true);
          setTimeout(() => track.removeEventListener("click", swallow, true), 0);
        }
      });
      addEventListener("resize", update);
      update();
      car._update = update;
    });
  }

  /* ---------- contact form (validation + mailto) ---------- */
  function clearFormErrors() {
    document.querySelectorAll(".field-error").forEach((e) => (e.textContent = ""));
    document.querySelectorAll("[aria-invalid]").forEach((e) => e.removeAttribute("aria-invalid"));
    const s = document.getElementById("form-status");
    if (s) s.textContent = "";
  }
  function initForm() {
    const copy = document.querySelector(".copy-btn");
    if (copy) copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(EMAIL); copy.textContent = t("contact.copied"); }
      catch (e) { copy.textContent = EMAIL; }
      setTimeout(() => { copy.textContent = t("contact.copy"); }, 1800);
    });
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      clearFormErrors();
      const name = form.elements.name.value.trim();
      const message = form.elements.message.value.trim();
      let firstBad = null;
      if (name.length < 2) {
        document.getElementById("name-error").textContent = t("contact.err.name");
        form.elements.name.setAttribute("aria-invalid", "true");
        firstBad = form.elements.name;
      }
      if (message.length < 10) {
        document.getElementById("message-error").textContent = t("contact.err.message");
        form.elements.message.setAttribute("aria-invalid", "true");
        firstBad = firstBad || form.elements.message;
      }
      if (firstBad) { firstBad.focus(); return; }
      document.getElementById("form-status").textContent = t("contact.ok");
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(t("contact.subject") + ": " + name)}&body=${encodeURIComponent(message)}`;
    });
  }

  /* ---------- reveal on scroll with stagger ---------- */
  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    items.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 5) * 0.08 + "s");
    });
    if (!("IntersectionObserver" in window) || reduceMotion) { items.forEach((i) => i.classList.add("visible")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    items.forEach((i) => io.observe(i));
  }

  /* ---------- swipeable photos inside interest panels ---------- */
  function initPanelSwipes() {
    document.querySelectorAll(".photo-panel").forEach((panel) => {
      const track = panel.querySelector(".pswipe");
      const slides = [...track.children];
      const dots = panel.querySelector(".ps-dots");
      if (slides.length < 2) { dots.remove(); panel.closest(".spread")?.classList.add("single"); return; }
      dots.innerHTML = slides.map(() => "<i></i>").join("");
      const update = () => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
      };
      track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
      track.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          track.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
      let down = false, sx = 0, sl = 0, moved = false;
      track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
      addEventListener("pointermove", (e) => {
        if (!down) return;
        if (Math.abs(e.clientX - sx) > 5) { moved = true; track.classList.add("dragging"); }
        if (moved) track.scrollLeft = sl - (e.clientX - sx);
      });
      addEventListener("pointerup", () => {
        if (!down) return; down = false;
        if (!moved) return;
        track.classList.remove("dragging");
        track.scrollTo({ left: Math.round(track.scrollLeft / track.clientWidth) * track.clientWidth, behavior: "smooth" });
        const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
        track.addEventListener("click", swallow, true);
        setTimeout(() => track.removeEventListener("click", swallow, true), 0);
      });
      update();
    });
  }

  buildBackground();
  buildHeader();
  buildFooter();
  initLightbox();
  initCarousels();
  initPanelSwipes();
  applyLang();
  guardImages();
  initForm();
  initCards();
  initReveal();
})();
