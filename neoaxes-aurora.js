/* NeoAxes aurora layer. Add AFTER neoaxes-fx.js. It reads the app's state and never changes scoring.
   1. axis-coloured light behind the page that grows with your answers  2. an ink burst from every answer
   3. "Your orbit": every tradition as a dot, distance from the centre = distance from you  4. scores that count up */
(function () {
  "use strict";
  var N = window.__neoaxes, app = document.getElementById("app"); if (!N || !app) return;
  var st = N.state, M = N.MODEL, S = N.S, ITEMS = N.ITEMS, BY = N.BY, NA = M.axes.length, IDX = {}, PI = Math.PI;
  var calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), fine = !!(window.matchMedia && matchMedia("(pointer:fine)").matches);
  M.axes.forEach(function (a, i) { IDX[a.id] = i; });
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var link = document.createElement("link"); link.rel = "stylesheet"; link.href = "neoaxes-aurora.css"; document.head.appendChild(link);

  /* ---------- 1. aurora: one soft light per axis, brighter the more strongly you answer on it ---------- */
  var au = document.createElement("div"); au.id = "nx-aurora"; au.setAttribute("aria-hidden", "true");
  var blobs = M.axes.map(function (ax, i) {
    var b = document.createElement("i"), a = (-90 + i * 360 / NA) * PI / 180; b.className = "nx-blob";
    b.style.setProperty("--c", "var(--c-" + ax.id + ")"); b.style.setProperty("--x", (Math.cos(a) * 38).toFixed(1) + "vw"); b.style.setProperty("--y", (Math.sin(a) * 32).toFixed(1) + "vh"); au.appendChild(b); return b;
  });
  document.body.insertBefore(au, document.body.firstChild);
  function scores() {
    if (st.screen === "results" && st.result) return st.result.axes.map(function (a) { return a.score == null ? 0 : a.score; });
    if (st.screen !== "quiz") return null;
    var sum = M.axes.map(function () { return 0; }), cnt = sum.slice();
    ITEMS.forEach(function (it) { var r = st.answers[it.id]; if (r == null) return; var i = IDX[it.axis]; sum[i] += S.itemSignal(it, r); cnt[i]++; });
    return sum.map(function (s, i) { return cnt[i] ? s / cnt[i] : 0; });
  }
  function paint() {
    var sc = scores();
    blobs.forEach(function (b, i) { var v = sc ? Math.abs(sc[i]) : 0.12; b.style.setProperty("--o", (0.05 + 0.3 * v).toFixed(2)); b.style.setProperty("--s", (0.7 + 0.7 * v).toFixed(2)); });
  }

  /* ---------- 2. ink: each answer floods the screen with that axis's colour from where you pressed ---------- */
  var px = innerWidth / 2, py = innerHeight / 2, lastT = 0;
  addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
  addEventListener("pointerdown", function (e) { px = e.clientX; py = e.clientY; }, { passive: true });
  function ink(it, viaKey) {
    if (calm) return; var x = px, y = py, fan = app.querySelector(".nf-fan");
    if (viaKey && fan) { var r = fan.getBoundingClientRect(); x = r.left + r.width / 2; y = r.bottom; }
    var d = document.createElement("i"); d.className = "nx-ink"; d.style.left = x + "px"; d.style.top = y + "px"; d.style.setProperty("--c", "var(--c-" + it.axis + ")");
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1000);
  }
  function check(viaKey) {
    if (st.screen !== "quiz" || !st.last || st.last.t === lastT) return; lastT = st.last.t;
    if (st.last.v != null && BY[st.last.id]) ink(BY[st.last.id], viaKey); paint();
  }
  document.addEventListener("pointerup", function () { setTimeout(check, 0); });
  document.addEventListener("keydown", function () { setTimeout(function () { check(true); }, 0); });

  /* ---------- 3. orbit: you at the centre, each tradition at its distance from you ---------- */
  function openTrad(name) {
    var ds = app.querySelectorAll(".trad");
    for (var i = 0; i < ds.length; i++) {
      var tn = ds[i].querySelector(".tn");
      if (tn && tn.textContent === name) { ds[i].open = true; ds[i].scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); ds[i].classList.add("nx-flash"); (function (d) { setTimeout(function () { d.classList.remove("nx-flash"); }, 1600); })(ds[i]); return; }
    }
  }
  function orbit() {
    var res = app.querySelector(".results"); if (!res || res.querySelector(".nx-orbit") || !st.matches || !st.result) return;
    var ms = st.matches.filter(function (m) { return isFinite(m.dist); }); if (ms.length < 3) return;
    var far = Math.max.apply(null, ms.map(function (m) { return m.dist; })) || 1, wedge = 360 / NA, C = 250, h = '<svg viewBox="0 0 500 500" class="orb" role="group" aria-label="Traditions arranged by distance from you">';
    [55, 105, 155].forEach(function (r) { h += '<circle class="orb-ring" cx="' + C + '" cy="' + C + '" r="' + r + '"/>'; });
    M.axes.forEach(function (ax, i) {
      var a = (-90 + i * wedge) * PI / 180, cs = Math.cos(a);
      h += '<line class="orb-spoke" x1="' + C + '" y1="' + C + '" x2="' + (C + cs * 165).toFixed(1) + '" y2="' + (C + Math.sin(a) * 165).toFixed(1) + '"/>' +
        '<text class="orb-lab" x="' + (C + cs * 180).toFixed(1) + '" y="' + (C + Math.sin(a) * 180 + 3).toFixed(1) + '" text-anchor="' + (cs > 0.3 ? "start" : cs < -0.3 ? "end" : "middle") + '">' + esc(ax.name) + "</text>";
    });
    h += '<circle class="orb-halo" cx="' + C + '" cy="' + C + '" r="22"/><circle class="orb-you" cx="' + C + '" cy="' + C + '" r="6"/><text class="orb-yout" x="' + C + '" y="' + (C + 38) + '">You</text>';
    ms.forEach(function (m, k) {
      var g = m.gaps && m.gaps[0], ai = g ? IDX[g.axis] : 0, hs = 0, i;
      for (i = 0; i < m.id.length; i++) hs = (hs * 31 + m.id.charCodeAt(i)) % 997;
      var an = (-90 + ai * wedge + (hs / 997 - 0.5) * wedge * 0.8) * PI / 180, r = 34 + (m.dist / far) * 116, x = C + Math.cos(an) * r, y = C + Math.sin(an) * r, top = k < 3;
      h += '<circle class="orb-dot' + (top ? " top" : "") + '" tabindex="0" role="button" data-n="' + esc(m.name) + '" data-c="' + Math.round(m.closeness * 100) + '" data-a="' + esc(M.axes[ai].name) + '" aria-label="' + esc(m.name) + ", " + Math.round(m.closeness * 100) + '% close. Open its details" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (3 + m.closeness * 5).toFixed(1) + '" style="fill:var(--c-' + (g ? g.axis : M.axes[0].id) + ')"/>';
      if (top) h += '<text class="orb-nm" x="' + (x + (x > C ? 10 : -10)).toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="' + (x > C ? "start" : "end") + '">' + esc(m.name) + "</text>";
    });
    var sec = document.createElement("section"); sec.className = "panel nx-orbit";
    sec.innerHTML = "<h3>Your orbit</h3><p class=\"sub\">You are the centre. Each dot is a tradition: the closer to you, the closer to your views. Its colour and direction show the axis where you differ from it most. Hover or tap one, then click to open it.</p>" +
      '<div class="orb-wrap">' + h + '</svg><div class="orb-tip" aria-hidden="true"></div></div>';
    var panels = res.querySelectorAll(":scope > .panel"), before = null;
    panels.forEach(function (p) { var t = p.querySelector("h3"); if (!before && t && /The map/.test(t.textContent)) before = p; });
    res.insertBefore(sec, before);
    var wrap = sec.querySelector(".orb-wrap"), tip = sec.querySelector(".orb-tip"), svg = sec.querySelector(".orb");
    function show(d) {
      var r = d.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      tip.innerHTML = "<b>" + esc(d.getAttribute("data-n")) + "</b><span>" + d.getAttribute("data-c") + "% close · differs most on " + esc(d.getAttribute("data-a")) + "</span>";
      tip.style.left = (r.left + r.width / 2 - w.left) + "px"; tip.style.top = (r.top - w.top) + "px"; tip.classList.add("on");
    }
    wrap.addEventListener("pointerover", function (e) { var d = e.target.closest && e.target.closest(".orb-dot"); if (d) show(d); });
    wrap.addEventListener("focusin", function (e) { if (e.target.classList && e.target.classList.contains("orb-dot")) show(e.target); });
    wrap.addEventListener("pointerout", function () { tip.classList.remove("on"); });
    wrap.addEventListener("focusout", function () { tip.classList.remove("on"); });
    wrap.addEventListener("click", function (e) { var d = e.target.closest && e.target.closest(".orb-dot"); if (d) openTrad(d.getAttribute("data-n")); });
    wrap.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("orb-dot")) { e.preventDefault(); openTrad(e.target.getAttribute("data-n")); } });
    if (fine && !calm) {
      wrap.addEventListener("pointermove", function (e) { var r = wrap.getBoundingClientRect(); svg.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 10 + "deg"); svg.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 8 + "deg"); });
      wrap.addEventListener("pointerleave", function () { svg.style.setProperty("--rx", "0deg"); svg.style.setProperty("--ry", "0deg"); });
    }
  }

  /* ---------- 4. scores count up from zero ---------- */
  function countUp() {
    if (calm) return;
    app.querySelectorAll(".axhead em").forEach(function (el) {
      if (el.dataset.cu) return; el.dataset.cu = "1"; var to = parseInt(el.textContent, 10); if (isNaN(to)) return; var t0 = performance.now();
      (function tick(n) { var u = Math.min(1, (n - t0 - 300) / 900); u = u < 0 ? 0 : 1 - Math.pow(1 - u, 3); var v = Math.round(to * u); el.textContent = (v > 0 ? "+" : "") + v; if (u < 1) requestAnimationFrame(tick); })(t0);
    });
  }

  function run() { paint(); if (st.screen === "results") { orbit(); countUp(); } }
  new MutationObserver(run).observe(app, { childList: true }); run();
})();
