/* NeoAxes library: a "Browse everything" panel on the main menu and on the NeoMind menu.
   Main menu: every political tradition and every figure. NeoMind menu: every school of thought and every thinker.
   It only reads MODEL, TRAD, NEO_MIND and the figures/ photos, and changes nothing else. Load it after neoaxes-photos.js. */
(function () {
  "use strict";
  var M = window.MODEL, T = window.TRAD, D = window.NEO_MIND, $app = document.getElementById("app");
  if (!$app || !M || !T) return;
  var slug = window.NeoFigSlug || function (n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function plain(n) { return String(n).replace(/\s*\([^)]*\)\s*$/, ""); }
  function byName(a, b) { return a.name.localeCompare(b.name); }

  /* ---------- the four lists ---------- */
  function politicalData() {
    var traditions = M.prototypes.map(function (p) { var t = T[p.id] || {}; return { name: p.name, desc: p.desc, m: t.m || [], f: t.f || [], pro: t.v, con: t.c }; }).sort(byName);
    var map = {};
    M.prototypes.forEach(function (p) { ((T[p.id] || {}).f || []).forEach(function (n) { (map[n] = map[n] || []).push(p.name); }); });
    var figures = Object.keys(map).map(function (n) { return { name: n, tags: map[n] }; }).sort(byName);
    return { a: { label: "Ideologies", items: traditions }, b: { label: "Figures", items: figures }, title: "Every ideology and figure" };
  }
  function mindData() {
    var schools = D.schools.map(function (s) { return { name: s.name, desc: s.d, m: [], f: s.who || [], pro: s.pro, con: s.con }; }).sort(byName);
    var map = {};
    D.schools.forEach(function (s) { (s.who || []).forEach(function (n) { (map[n] = map[n] || []).push(s.name); }); });
    var thinkers = Object.keys(map).map(function (n) { return { name: n, tags: map[n] }; }).sort(byName);
    return { a: { label: "Schools", items: schools }, b: { label: "Thinkers", items: thinkers }, title: "Every school and thinker" };
  }

  /* ---------- markup ---------- */
  function fig(n, small) {
    var pn = plain(n), w = pn.split(" ").filter(function (x) { return /^[A-ZÀ-Ž]/.test(x); }).map(function (x) { return x.charAt(0); });
    var ini = w.length > 1 ? w[0] + w[w.length - 1] : w.join("");
    return '<span class="lb-fig' + (small ? " sm" : "") + '" data-ini="' + esc(ini) + '"><img src="figures/thumbs/' + slug(pn) + '.jpg" data-s="' + slug(pn) + '" alt="" loading="lazy"></span>';
  }
  function itemHTML(it) {
    var h = '<details class="lb-it" data-q="' + esc((it.name + " " + (it.tags || it.f || []).join(" ")).toLowerCase()) + '"><summary>';
    if (it.tags) h += fig(it.name) + '<span class="lb-n">' + esc(it.name) + '<small>' + esc(it.tags.join(" · ")) + "</small></span>";
    else h += '<span class="lb-n">' + esc(it.name) + "</span>";
    h += "</summary><div class=\"lb-b\">";
    if (it.desc) h += "<p>" + esc(it.desc) + "</p>";
    if (it.m && it.m.length) h += '<p class="lb-k"><b>Movements and circles:</b> ' + it.m.map(esc).join("; ") + "</p>";
    if (it.f && it.f.length) h += '<ul class="lb-figs">' + it.f.map(function (n) { return '<li title="' + esc(n) + '">' + fig(n, true) + "<span>" + esc(n) + "</span></li>"; }).join("") + "</ul>";
    if (it.pro) h += '<p class="lb-k"><b>Supporters say:</b> ' + esc(it.pro) + "</p>";
    if (it.con) h += '<p class="lb-k"><b>Critics say:</b> ' + esc(it.con) + "</p>";
    return h + "</div></details>";
  }

  var host = null, last = null;
  function close() { if (!host) return; host.remove(); host = null; document.body.style.overflow = ""; document.removeEventListener("keydown", onKey, true); if (last && last.focus) last.focus(); }
  function onKey(e) { if (e.key === "Escape") { e.preventDefault(); close(); } }
  function open(kind, from) {
    var d = kind === "mind" ? mindData() : politicalData(), tab = "a"; last = from; close(); last = from;
    host = document.createElement("div"); host.className = "lb"; host.setAttribute("role", "dialog"); host.setAttribute("aria-modal", "true"); host.setAttribute("aria-label", d.title);
    function body() {
      var list = host.querySelector(".lb-list"); list.innerHTML = d[tab].items.map(function (it) { return itemHTML(it); }).join("");
      host.querySelector(".lb-count").textContent = d[tab].items.length + " " + d[tab].label.toLowerCase(); filter();
    }
    function filter() {
      var q = host.querySelector(".lb-q").value.trim().toLowerCase(), n = 0;
      host.querySelectorAll(".lb-it").forEach(function (el) { var ok = !q || el.dataset.q.indexOf(q) >= 0; el.hidden = !ok; if (ok) n++; });
      host.querySelector(".lb-none").hidden = n > 0;
    }
    host.innerHTML = '<div class="lb-card"><div class="lb-head"><h2>' + esc(d.title) + '</h2><button class="lb-x" type="button" aria-label="Close">×</button></div>' +
      '<div class="lb-tabs" role="tablist">' + ["a", "b"].map(function (k) { return '<button type="button" role="tab" data-t="' + k + '" aria-selected="' + (k === tab) + '">' + d[k].label + " (" + d[k].items.length + ")</button>"; }).join("") + "</div>" +
      '<input class="lb-q" type="search" placeholder="Search by name" aria-label="Search" autocomplete="off"><p class="lb-count"></p>' +
      '<div class="lb-list"></div><p class="lb-none" hidden>Nothing matches that.</p></div>';
    document.body.appendChild(host); document.body.style.overflow = "hidden"; body();
    host.addEventListener("click", function (e) {
      if (e.target === host || e.target.closest(".lb-x")) return close();
      var t = e.target.closest("[data-t]"); if (!t) return; tab = t.dataset.t;
      host.querySelectorAll("[data-t]").forEach(function (b) { b.setAttribute("aria-selected", b === t); }); body();
    });
    host.querySelector(".lb-q").addEventListener("input", filter);
    /* photos: thumbs first, then the full picture, then the initials */
    host.addEventListener("error", function (e) {
      var im = e.target; if (!im || im.tagName !== "IMG") return;
      if (!im.dataset.f) { im.dataset.f = "1"; im.src = "figures/" + im.dataset.s + ".jpg"; } else im.remove();
    }, true);
    document.addEventListener("keydown", onKey, true); host.querySelector(".lb-q").focus();
  }

  /* ---------- buttons on the two menus ---------- */
  function btn(kind, text) { return '<p class="lb-open"><button class="btn ghost" type="button" data-lib="' + kind + '">' + text + "</button></p>"; }
  function inject() {
    var it = $app.querySelector(".intro");
    if (it && document.body.dataset.screen === "intro" && !it.querySelector("[data-lib]")) {
      var c = it.querySelector(".codeopen"); if (c) c.insertAdjacentHTML("beforebegin", btn("political", "Browse all " + M.prototypes.length + " ideologies and their figures"));
    }
    var mh = $app.querySelector(".mn-home");
    if (mh && D && D.schools && !mh.querySelector("[data-lib]")) {
      var mc = mh.querySelector(".codeopen"); if (mc) mc.insertAdjacentHTML("beforebegin", btn("mind", "Browse all " + D.schools.length + " schools of thought and their thinkers"));
    }
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-lib]"); if (b) { e.preventDefault(); open(b.dataset.lib, b); } });
  new MutationObserver(inject).observe($app, { childList: true }); inject();

  var css = document.createElement("style");
  css.textContent =
    ".lb-open{margin:1.4rem 0 0}.lb{position:fixed;inset:0;z-index:50;background:rgba(3,4,10,.78);backdrop-filter:blur(6px);display:grid;place-items:center;padding:1rem;-webkit-user-select:none;user-select:none}" +
    ".lb input{-webkit-user-select:text;user-select:text}.lb-card{width:min(760px,100%);max-height:calc(100vh - 2rem);display:flex;flex-direction:column;background:#0a0c1a;border:1px solid var(--line);border-radius:22px;padding:1.1rem 1.2rem;box-shadow:0 30px 80px -20px #000}" +
    ".lb-head{display:flex;align-items:center;justify-content:space-between;gap:1rem}.lb-head h2{margin:0;font:700 1.35rem var(--font-display);letter-spacing:-.02em}.lb-x{font:inherit;font-size:1.6rem;line-height:1;color:var(--muted);background:none;border:0;cursor:pointer;padding:.1rem .5rem}.lb-x:hover{color:var(--ink)}" +
    ".lb-tabs{display:flex;gap:.4rem;margin:.9rem 0 .7rem}.lb-tabs button{font:500 .85rem var(--font-body);color:var(--muted);background:none;border:1px solid var(--line);border-radius:99px;padding:.4rem .9rem;cursor:pointer}.lb-tabs button[aria-selected=true]{color:#05060c;background:#EEF0FA;border-color:#EEF0FA}" +
    ".lb-q{font:inherit;color:var(--ink);background:rgba(255,255,255,.04);border:1px solid var(--line);border-radius:12px;padding:.6rem .8rem;width:100%;box-sizing:border-box}.lb-count{margin:.5rem 0 .3rem;font:500 var(--t-xs)/1 var(--font-mono);color:var(--muted);text-transform:uppercase;letter-spacing:.1em}" +
    ".lb-list{overflow:auto;overscroll-behavior:contain;min-height:0;flex:1;margin:0 -.4rem;padding:0 .4rem}.lb-it{border-bottom:1px solid var(--line)}.lb-it[hidden]{display:none}.lb-it summary{display:flex;align-items:center;gap:.7rem;cursor:pointer;padding:.65rem .2rem;list-style:none}.lb-it summary::-webkit-details-marker{display:none}" +
    ".lb-it summary:hover .lb-n{color:#fff}.lb-n{display:flex;flex-direction:column;font-weight:600}.lb-n small{font:400 .8rem var(--font-body);color:var(--muted)}.lb-b{padding:0 .2rem .9rem;color:#b9bfda;font-size:.92rem}.lb-b p{margin:.2rem 0 .6rem}.lb-k b{color:var(--ink);font-weight:600}" +
    ".lb-fig{position:relative;flex:none;width:2.4rem;height:2.4rem;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:rgba(160,170,220,.14);border:1px solid var(--line)}.lb-fig::after{content:attr(data-ini);font:600 .8rem var(--font-mono);color:var(--muted)}.lb-fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}.lb-fig.sm{width:1.9rem;height:1.9rem}" +
    ".lb-figs{list-style:none;margin:.3rem 0 .7rem;padding:0;display:flex;flex-wrap:wrap;gap:.4rem .9rem}.lb-figs li{display:flex;align-items:center;gap:.45rem;font-size:.85rem}.lb-none{color:var(--muted)}@media(max-width:560px){.lb{padding:.4rem}.lb-card{max-height:calc(100vh - .8rem);padding:1rem .9rem}}";
  document.head.appendChild(css);
})();
