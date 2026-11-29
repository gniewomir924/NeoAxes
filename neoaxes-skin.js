/* NeoAxes skin: replaces the five answer dots with a dial, and draws a sigil that forms as you answer.
   Scoring, items and model are untouched. Load after the main script: <script src="neoaxes-skin.js"></script> */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;
  var app = document.getElementById("app"), st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS, BY = {};
  ITEMS.forEach(function (i) { BY[i.id] = i; });
  var WORDS = ["Strongly disagree", "Disagree", "Neutral or unsure", "Agree", "Strongly agree"];
  var C = 160, R = 118, sync = null, liveHost = null, liveUp = null;

  var css = document.createElement("style");
  css.textContent =
    ".quiz.nx{position:relative}" +
    ".quiz.nx .answers,.quiz.nx .ends,.quiz.nx .caption{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    ".nx-stage{--c:var(--accent);display:grid;grid-template-columns:minmax(0,320px) minmax(0,190px);gap:clamp(20px,5vw,56px);align-items:center;margin-top:clamp(20px,4vw,40px)}" +
    ".nx-dial{position:relative;width:100%;max-width:320px;aspect-ratio:1}" +
    ".nx-dial svg{width:100%;height:100%;display:block;overflow:visible;touch-action:none;cursor:grab;user-select:none}" +
    ".nx-stage.drag .nx-dial svg{cursor:grabbing}" +
    ".nx-trk{fill:none;stroke:var(--line);stroke-width:14;stroke-linecap:round}" +
    ".nx-fill{fill:none;stroke:var(--c);stroke-width:14;stroke-linecap:round}" +
    ".nx-notch{fill:var(--surface);stroke:var(--muted);stroke-width:2}" +
    ".nx-notch.on{fill:var(--c);stroke:var(--c)}" +
    ".nx-num{font:500 12px var(--font-mono);fill:var(--muted);text-anchor:middle}" +
    ".nx-knob{fill:var(--bg);stroke:var(--c);stroke-width:5;filter:drop-shadow(0 2px 5px rgb(0 0 0/.3))}" +
    ".nx-stage.set .nx-knob{fill:var(--c)}" +
    ".nx-read{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;text-align:center;pointer-events:none;padding:0 22%}" +
    ".nx-read b{font:700 1.5rem/1.1 var(--font-display);letter-spacing:-.02em;text-wrap:balance}" +
    ".nx-read span{font-size:var(--t-xs);color:var(--muted);margin-top:6px;min-height:1.2em}" +
    ".nx-side{max-width:190px}.nx-cap{font-size:var(--t-sm);color:var(--muted);margin-top:10px}" +
    ".nx-sig{width:100%;height:auto;display:block;overflow:visible}" +
    ".nx-hero{display:grid;grid-template-columns:minmax(0,400px) minmax(0,1fr);gap:clamp(20px,4vw,48px);align-items:center;margin-bottom:clamp(18px,3vw,32px)}" +
    ".nx-name{font:800 clamp(2rem,6vw,3.6rem)/.95 var(--font-display);letter-spacing:-.035em;font-stretch:85%;margin:6px 0 14px}" +
    "@media(max-width:860px){.nx-hero,.nx-stage{grid-template-columns:minmax(0,1fr)}.nx-dial{margin:0 auto}.nx-side{margin:0 auto;max-width:160px}}" +
    "@media(prefers-reduced-motion:no-preference){.nx-kg{transition:transform .2s cubic-bezier(.3,1.4,.5,1)}.nx-stage.drag .nx-kg{transition:none}" +
    ".nx-fill{transition:d .2s}.nx-sig path{transition:d .6s cubic-bezier(.2,.8,.2,1),opacity .4s}}";
  document.head.appendChild(css);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function xy(th, r) { var a = th * Math.PI / 180; return [C + r * Math.sin(a), C - r * Math.cos(a)]; }
  function arc(a, b) {
    if (Math.abs(b - a) < 0.5) return "";
    var p = xy(a, R), q = xy(b, R);
    return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + "A" + R + " " + R + " 0 " + (b - a > 180 ? 1 : 0) + " 1 " + q[0].toFixed(1) + " " + q[1].toFixed(1);
  }

  /* ---------- sigil: one petal per axis; length = position between its poles, dashed ring = centre ---------- */
  function petal(c, R0, i, s) {
    var ph = (-90 + i * 60) * Math.PI / 180, r = R0 * (0.6 + 0.4 * s);
    function pt(rr, a) { return (c + rr * Math.cos(a)).toFixed(1) + " " + (c + rr * Math.sin(a)).toFixed(1); }
    return "M" + c + " " + c + "Q" + pt(r * 0.62, ph - 0.55) + " " + pt(r, ph) + "Q" + pt(r * 0.62, ph + 0.55) + " " + c + " " + c + "Z";
  }
  function buildSigil(host, size, labels) {
    var c = size / 2, R0 = size * (labels ? 0.31 : 0.42), h = '<svg class="nx-sig" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Your sigil: one petal per axis">';
    h += '<circle cx="' + c + '" cy="' + c + '" r="' + R0 + '" style="fill:none;stroke:var(--line);stroke-width:1.5"/>';
    h += '<circle cx="' + c + '" cy="' + c + '" r="' + R0 * 0.6 + '" style="fill:none;stroke:var(--muted);stroke-width:1;stroke-dasharray:3 5"/>';
    AX.forEach(function (ax, i) {
      h += '<path data-i="' + i + '" d="' + petal(c, R0, i, 0) + '" style="fill:var(--c-' + ax.id + ');stroke:var(--c-' + ax.id + ');fill-opacity:.6;stroke-width:2;stroke-linejoin:round"/>';
      if (labels) {
        var a = (-90 + i * 60) * Math.PI / 180, cs = Math.cos(a);
        h += '<text x="' + (c + R0 * 1.14 * cs).toFixed(1) + '" y="' + (c + R0 * 1.14 * Math.sin(a) + 4).toFixed(1) + '" text-anchor="' + (cs > 0.3 ? "start" : cs < -0.3 ? "end" : "middle") + '" style="fill:var(--muted);font-family:sans-serif;font-size:12px">' + esc(ax.name) + "</text>";
      }
    });
    host.insertAdjacentHTML("afterbegin", h + "</svg>");
    var paths = host.querySelectorAll("path");
    return function (sc) {
      sc.forEach(function (a, i) {
        var d = petal(c, R0, i, a.s), p = paths[i];
        p.setAttribute("d", d); p.style.d = "path('" + d + "')";
        p.style.opacity = a.n ? String(0.45 + 0.55 * Math.min(1, a.n / 6)) : "0.25";
        p.style.fillOpacity = a.n ? ".6" : "0";
        p.style.strokeDasharray = a.n ? "" : "3 4";
      });
    };
  }
  function live() {
    return AX.map(function (ax) {
      var sum = 0, n = 0;
      ITEMS.forEach(function (it) { var r = st.answers[it.id]; if (it.axis === ax.id && r != null) { sum += S.itemSignal(it, r); n++; } });
      return { s: n ? sum / n : 0, n: n };
    });
  }
  function setLive() { if (liveUp) liveUp(live()); }

  /* ---------- quiz: dial ---------- */
  function dialHTML() {
    var h = '<div class="nx-dial"><svg viewBox="0 0 320 320" aria-hidden="true"><path class="nx-trk" d="' + arc(-120, 120) + '"/><path class="nx-fill"/>';
    for (var v = 1; v <= 5; v++) {
      var th = (v - 3) * 60, p = xy(th, R), n = xy(th, R + 28);
      h += '<circle class="nx-notch" data-v="' + v + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6"/><text class="nx-num" x="' + n[0].toFixed(1) + '" y="' + (n[1] + 4).toFixed(1) + '">' + v + "</text>";
    }
    return h + '<g class="nx-kg"><circle class="nx-knob" r="17"/></g></svg><div class="nx-read"><b></b><span></span></div></div>';
  }

  function wireDial(stage, stmt) {
    var svg = stage.querySelector("svg"), kg = stage.querySelector(".nx-kg"), fill = stage.querySelector(".nx-fill"),
      word = stage.querySelector(".nx-read b"), hint = stage.querySelector(".nx-read span"), notches = stage.querySelectorAll(".nx-notch"),
      drag = false, locked = false, val = 3;
    function setV(v, final) {
      var th = (v - 3) * 60, p = xy(th, R), k = Math.round(v);
      kg.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
      fill.setAttribute("d", arc(Math.min(0, th), Math.max(0, th))); fill.style.d = "path('" + fill.getAttribute("d") + "')";
      word.textContent = WORDS[k - 1];
      hint.textContent = final ? "" : "Release to answer";
      notches.forEach(function (n) { n.classList.toggle("on", final && +n.dataset.v === k); });
      stmt.style.fontWeight = String(500 + Math.round(Math.abs(v - 3) * 100)); /* intensity only, not direction */
    }
    function idle() { stage.classList.remove("set"); setV(3, true); word.textContent = "Drag the dial"; hint.textContent = "or tap a notch, or press 1 to 5"; notches.forEach(function (n) { n.classList.remove("on"); }); stmt.style.fontWeight = ""; }
    function pos(e) {
      var r = svg.getBoundingClientRect(), k = 320 / r.width, dx = (e.clientX - r.left) * k - C, dy = (e.clientY - r.top) * k - C;
      return { d: Math.hypot(dx, dy), th: Math.atan2(dx, -dy) * 180 / Math.PI };
    }
    svg.addEventListener("pointerdown", function (e) {
      if (locked) return;
      var p = pos(e); if (p.d < 44 || Math.abs(p.th) > 150) return;
      drag = true; svg.setPointerCapture(e.pointerId); stage.classList.add("drag");
      val = 3 + clamp(p.th, -120, 120) / 60; setV(val, false);
    });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; val = 3 + clamp(pos(e).th, -120, 120) / 60; setV(val, false); });
    svg.addEventListener("pointerup", function () {
      if (!drag) return; drag = false; stage.classList.remove("drag"); locked = true; stage.classList.add("set");
      var v = Math.round(val); setV(v, true);
      var b = app.querySelector('.answer[data-v="' + v + '"]'); if (b) b.click(); /* hands off to the original handler */
      setLive();
    });
    svg.addEventListener("pointercancel", function () { drag = false; stage.classList.remove("drag"); if (!locked) idle(); });
    sync = function () {
      var v = st.answers[st.order[st.idx]];
      if (v) { locked = true; stage.classList.add("set"); setV(v, true); }
    };
    idle(); sync();
  }

  function enhanceQuiz() {
    var quiz = app.querySelector(".quiz"); if (!quiz || quiz.querySelector(".nx-stage")) return;
    var it = BY[st.order[st.idx]], stmt = quiz.querySelector(".statement");
    quiz.classList.add("nx");
    var stage = document.createElement("div"); stage.className = "nx-stage"; stage.style.setProperty("--c", "var(--c-" + it.axis + ")");
    stage.innerHTML = dialHTML() + '<div class="nx-side"><p class="nx-cap">Your sigil takes shape as you answer. Each petal is one axis.</p></div>';
    stmt.insertAdjacentElement("afterend", stage);
    if (!liveHost) { liveHost = document.createElement("div"); liveUp = buildSigil(liveHost, 240, false); }
    var side = stage.querySelector(".nx-side"); side.insertBefore(liveHost, side.firstChild);
    wireDial(stage, stmt); setLive();
  }

  /* ---------- results: sigil hero ---------- */
  function enhanceResults() {
    var grid = app.querySelector(".res-grid"); if (!grid || app.querySelector(".nx-hero")) return;
    var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode), top = S.match(MODEL, res)[0];
    var hero = document.createElement("section"); hero.className = "nx-hero panel";
    hero.innerHTML = '<div class="nx-art"></div><div><p class="note">Closest tradition</p><p class="nx-name">' + esc(top.name) + "</p>" +
      '<p class="note">Petal length shows where you sit between an axis\'s two poles. Past the dashed ring is the right-hand pole, inside it is the left-hand one. Faint dashed petals had too few answers.</p>' +
      '<p style="margin-top:16px"><button class="btn small" data-nx="save">Save sigil as SVG</button></p></div>';
    grid.parentNode.insertBefore(hero, grid);
    buildSigil(hero.querySelector(".nx-art"), 420, true)(res.axes.map(function (a) { return { s: a.score == null ? 0 : a.score, n: a.score == null ? 0 : a.n }; }));
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest('[data-nx="save"]')) return;
    var cs = getComputedStyle(document.documentElement), svg = app.querySelector(".nx-hero svg").cloneNode(true);
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    var x = new XMLSerializer().serializeToString(svg).replace(/var\((--[\w-]+)\)/g, function (m, n) { return cs.getPropertyValue(n).trim() || "#888"; })
      .replace(/<svg[^>]*>/, function (m) { return m + '<rect width="100%" height="100%" fill="' + cs.getPropertyValue("--bg").trim() + '"/>'; });
    var a = document.createElement("a"), u = URL.createObjectURL(new Blob([x], { type: "image/svg+xml" }));
    a.href = u; a.download = "neoaxes-sigil.svg"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  });

  document.addEventListener("keydown", function () { setTimeout(function () { if (st.screen === "quiz") { if (sync) sync(); setLive(); } }, 0); });
  function run() { if (st.screen === "quiz") enhanceQuiz(); else if (st.screen === "results") enhanceResults(); }
  new MutationObserver(run).observe(app, { childList: true });
  run();
})();

/* ---------- Field: full-page night theme + a living particle sigil behind everything ---------- */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;
  var st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS;

  var f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400..800&display=swap"; document.head.appendChild(f);
  var css = document.createElement("style");
  css.textContent =
    'html:root:root{--bg:#05060c;--surface:rgba(12,14,28,.62);--ink:#EEF0FA;--muted:#8E96B5;--line:rgba(160,170,220,.2);--accent:#F2F3FF;--accent-ink:#05060c;' +
    '--c-ECON:#FF6A3D;--c-CULT:#B67CFF;--c-LIB:#26D3E0;--c-NAT:#FFC53D;--c-ECOL:#43E07A;--c-INST:#5B8CFF;--font-display:"Syne","Arial Narrow",system-ui,sans-serif;color-scheme:dark}' +
    "#nx-field{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}" +
    '@media(max-width:860px){#nx-field{opacity:.4}}body[data-nx="results"] #nx-field{opacity:.5}' +
    ".bar{border-bottom:0}.brand{font-family:var(--font-display);font-weight:800}.progress{background:transparent}" +
    ".intro{grid-template-columns:minmax(0,1fr)}.intro>section{max-width:620px}.intro>aside{display:none}" +
    ".intro h1{font-family:var(--font-display);font-size:clamp(3.6rem,12vw,8.5rem);font-weight:800;font-stretch:100%;letter-spacing:-.05em;line-height:.82}" +
    ".res-head h1,.match.first h3,.nx-name{font-family:var(--font-display);font-stretch:100%;font-weight:800;letter-spacing:-.04em}" +
    ".statement{font-family:var(--font-display);font-size:clamp(1.6rem,4vw,2.8rem);letter-spacing:-.025em;font-stretch:100%;line-height:1.1}" +
    ".quiz{max-width:640px}.panel{background:var(--surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-radius:10px}" +
    ".nx-side,.nx-art{display:none}.nx-stage{grid-template-columns:minmax(0,320px)}.nx-hero{grid-template-columns:minmax(0,1fr)}";
  document.head.appendChild(css);

  var cv = document.createElement("canvas"); cv.id = "nx-field"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext("2d"), W, H, wide, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); wide = W > 860; }
  addEventListener("resize", size); size();

  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  var P = [], COUNT = W < 600 ? 360 : 640, cur = AX.map(function () { return { s: 0, n: 0 }; }), mouse = { x: -999, y: -999 };
  for (var k = 0; k < COUNT; k++) P.push({ a: k % 6, o: gauss(), u: Math.random(), v: 0.04 + Math.random() * 0.06, ph: Math.random() * 6.28, x: 0, y: 0, snap: 1 });
  addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  var cs = getComputedStyle(document.documentElement), cols = AX.map(function (a) { return cs.getPropertyValue("--c-" + a.id).trim(); });

  function targets(t) {
    if (st.screen === "quiz") return AX.map(function (ax) {
      var sum = 0, n = 0;
      ITEMS.forEach(function (it) { var r = st.answers[it.id]; if (it.axis === ax.id && r != null) { sum += S.itemSignal(it, r); n++; } });
      return { s: n ? sum / n : 0, n: n };
    });
    if (st.screen === "results") {
      var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode);
      return res.axes.map(function (a) { return a.score == null ? { s: 0, n: 0 } : { s: a.score, n: a.n }; });
    }
    return AX.map(function (_, i) { return { s: 0.65 * Math.sin(t * 0.00018 + i * 1.25), n: 6 }; });
  }

  var last = 0;
  function frame(t) {
    var dt = Math.min(50, t - last); last = t;
    document.body.dataset.nx = st.screen;
    var tg = targets(t);
    cur.forEach(function (c, i) { c.s += (tg[i].s - c.s) * 0.06; c.n += (tg[i].n - c.n) * 0.08; });
    var ox = wide ? W * 0.68 : W * 0.5, oy = H * 0.5, rmax = Math.min(W * (wide ? 0.3 : 0.46), H * 0.42);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.fillStyle = "rgba(5,6,12,0.2)"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(160,170,220,0.07)"; g.setLineDash([3, 6]); g.beginPath(); g.arc(ox, oy, rmax * 0.6, 0, 6.283); g.stroke(); g.setLineDash([]);
    g.globalCompositeOperation = "lighter";
    for (var i = 0; i < P.length; i++) {
      var p = P[i], c = cur[p.a], phi = (-90 + 60 * p.a) * Math.PI / 180, rr = rmax * (0.6 + 0.4 * c.s);
      if (!reduce) { p.u += p.v * dt / 1000 * 4; if (p.u > 1) { p.u -= 1; p.snap = 1; } }
      var u = p.u, along = rr * (0.1 + 0.9 * u), w = rr * 0.3 * Math.sin(Math.PI * Math.pow(u, 0.7)) * p.o;
      var tx = ox + Math.cos(phi) * along - Math.sin(phi) * w + Math.sin(t * 0.001 + p.ph) * 4;
      var ty = oy + Math.sin(phi) * along + Math.cos(phi) * w + Math.cos(t * 0.0013 + p.ph) * 4;
      var dx = tx - mouse.x, dy = ty - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { var push = (120 - d) * 0.5; tx += dx / d * push; ty += dy / d * push; }
      if (p.snap) { p.x = tx; p.y = ty; p.snap = 0; } else { p.x += (tx - p.x) * 0.2; p.y += (ty - p.y) * 0.2; }
      g.globalAlpha = (0.25 + 0.75 * Math.min(1, c.n / 6)) * (0.35 + 0.65 * Math.sin(Math.PI * u));
      g.fillStyle = cols[p.a]; g.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
