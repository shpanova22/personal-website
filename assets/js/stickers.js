/* Original decorative stickers drawn in SVG (stars, paper clips, push pins, washi tape) + macOS-style window chrome, folders and dock. */
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let uid = 0;
  const STAR = "M50 4 L62 36 L96 38 L69 59 L79 93 L50 73 L21 93 L31 59 L4 38 L38 36 Z";
  const KINDS = {
    gold:   ["#fff4b8", "#f2c94c", "#b8860b"],
    silver: ["#ffffff", "#c9ced6", "#7d8590"],
    pink:   ["#ffd6e7", "#ff8fbf", "#d94f8c"],
    denim:  ["#cfe1f7", "#7fa8d8", "#3e6aa3"],
    purple: ["#e6d4ff", "#a77bf3", "#6a3fc0"],
    mint:   ["#d6fff1", "#5fd3b0", "#1f8f73"]
  };
  function star(kind, stitched) {
    const [a, b, c] = KINDS[kind]; const id = "g" + (++uid);
    return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
      <path d="${STAR}" fill="url(#${id})" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>
      ${stitched ? `<path d="${STAR}" transform="translate(50 50) scale(.78) translate(-50 -50)" fill="none" stroke="${a}" stroke-width="2.4" stroke-dasharray="4 4" stroke-linejoin="round"/>` : `<path d="M50 14 L57 36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`}
    </svg>`;
  }
  const CLIP = `<svg viewBox="0 0 40 110" aria-hidden="true" focusable="false"><path d="M28 30 V88 a12 12 0 0 1 -24 0 V20 a8 8 0 0 1 16 0 V82" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>`;
  const PIN = (col) => `<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false"><ellipse cx="30" cy="18" rx="20" ry="12" fill="${col}"/><rect x="20" y="18" width="20" height="22" rx="5" fill="${col}"/><ellipse cx="30" cy="42" rx="24" ry="9" fill="${col}"/><ellipse cx="24" cy="14" rx="7" ry="4" fill="#fff" opacity=".55"/><path d="M30 50 L30 78" stroke="#9aa1aa" stroke-width="4" stroke-linecap="round"/></svg>`;

  function sticker(html, cls, style) {
    const el = document.createElement("span");
    el.className = "sticker " + cls; el.setAttribute("aria-hidden", "true");
    el.innerHTML = html; Object.assign(el.style, style); return el;
  }
  const kinds = Object.keys(KINDS);
  const rnd = (a, b) => a + Math.random() * (b - a);

  // stars scattered in the page background
  function scatterStars() {
    const layer = document.createElement("div"); layer.className = "star-layer"; layer.setAttribute("aria-hidden", "true");
    const n = innerWidth < 700 ? 7 : 14;
    for (let i = 0; i < n; i++) {
      const s = sticker(star(kinds[i % kinds.length], i % 2 === 0), "bg-star", {
        left: rnd(2, 94) + "%", top: rnd(3, 85) + "%", width: rnd(26, 58) + "px",
        transform: `rotate(${rnd(-30, 30)}deg)`, animationDelay: rnd(0, 6) + "s"
      });
      layer.append(s);
    }
    document.body.append(layer);
  }

  // window chrome on cards, clips/pins/tape on photos and certificates
  function decorate() {
    document.querySelectorAll(".card").forEach((c) => {
      if (c.querySelector(":scope > .win-bar")) return;
      const bar = document.createElement("div"); bar.className = "win-bar"; bar.setAttribute("aria-hidden", "true");
      bar.innerHTML = "<i></i><i></i><i></i>"; c.prepend(bar);
    });
    document.querySelectorAll(".photo-panel").forEach((p, i) => {
      p.append(sticker(i % 2 ? PIN(["#ff8fbf", "#e8433a", "#5fd3b0", "#2b2b2b"][i % 4]) : CLIP, i % 2 ? "pin" : "clip", {}));
    });
    document.querySelectorAll(".cert, .slide.shot").forEach((c, i) => {
      c.append(sticker("", "tape" + (i % 2 ? " tape-r" : ""), {}));
    });
    document.querySelectorAll(".page-head, .hero").forEach((h, i) => {
      h.append(sticker(star(kinds[(i + 1) % kinds.length], true), "head-star", {}));
      h.append(sticker(star(kinds[(i + 3) % kinds.length], false), "head-star s2", {}));
    });
  }

  // macOS-like dock with links to the main pages
  function dock() {
    const items = [["index.html", "🏠", "nav.home"], ["education.html", "🎓", "nav.education"], ["projects.html", "💻", "nav.projects"], ["life.html", "♟️", "nav.life"], ["contact.html", "✉️", "nav.contact"]];
    const page = document.body.dataset.page;
    const nav = document.createElement("nav"); nav.className = "dock";
    nav.setAttribute("data-i18n-attr", "aria-label:nav.menu");
    nav.innerHTML = items.map(([h, e, k]) => `<a href="${h}" data-i18n-attr="aria-label:${k};title:${k}"${h.startsWith(page === "home" ? "index" : page) ? ' aria-current="page"' : ""}><span aria-hidden="true">${e}</span></a>`).join("");
    document.body.append(nav);
  }

  dock();
  scatterStars();
  decorate();
  if (reduce) document.documentElement.classList.add("no-float");
})();
