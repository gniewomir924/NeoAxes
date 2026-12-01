/* NeoMind: the philosophy test. Needs neoaxes-mind-data.js and neoaxes-mind-art.js.
   It plugs into the NeoAxes page without changing the political test: it adds one card to the intro screen. */
(function () {
  "use strict";
  var D = window.NEO_MIND, ART = window.NeoMindArt, $app = document.getElementById("app");
  if (!D || !ART) return;
  var AX = D.axes, Q = D.questions, SC = D.schools, NA = AX.length, KEY = "neoaxes.mind.v1", AIDX = {}, QB = {}, PI = Math.PI;
  AX.forEach(function (a, i) { AIDX[a.id] = i; });
  Q.forEach(function (q) { QB[q.id] = q; });
  var MODES = {
    full: { name: "Full reading", n: Q.length, min: 14, note: "Every thought experiment, three for each axis. The most accurate reading." },
    quick: { name: "Quick", n: Q.filter(function (q) { return q.quick; }).length, min: 4, note: "One thought experiment per axis. A first sketch with wider margins of error." }
  };
  var st = { mode: "full", order: [], idx: 0, answers: {}, perm: {}, result: null, fromCode: false, code: "", matches: [], title: null }, timer = null;

  /* ================= engine (no DOM) ================= */
  function clamp(x) { return Math.max(-1, Math.min(1, x)); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function subset(mode) { return Q.filter(function (q) { return mode === "full" || q.quick; }); }

  /** Every answer adds signals to one or more axes. The question's own axis counts fully, any other axis half.
      An answer with no weight on its own axis adds nothing there (it still counts half elsewhere). */
  var Z80 = 1.2816, PRIOR_N = 2;
  function isNum(x) { return typeof x === "number" && isFinite(x); }
  function validAnswer(k, q) { return typeof k === "number" && k % 1 === 0 && k >= 0 && k < q.o.length; }
  /** How far apart two different answers to one question typically sit on its axis (mean variance of the option weights).
      It anchors the margin of error when there are too few answers to measure your own spread. */
  var PRIOR = AX.map(function (a) {
    var vs = []; Q.forEach(function (q) {
      if (q.ax !== a.id) return; var w = q.o.map(function (o) { return o[2][a.id]; }).filter(isNum); if (w.length < 2) return;
      var m = w.reduce(function (x, y) { return x + y; }, 0) / w.length; vs.push(w.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / w.length);
    });
    return vs.length ? vs.reduce(function (x, y) { return x + y; }, 0) / vs.length : 0.4;
  });
  /** Score is the weighted mean. The 80% band is Z80 * sqrt(variance / effective n), where the variance blends the prior above
      with your own spread (unbiased, reliability-weighted), the prior counting as PRIOR_N answers. It treats answers as
      independent draws, so read it as a guide, not a guarantee. An axis needs at least one full-weight answer's worth of evidence. */
  function score(ans) {
    ans = ans && typeof ans === "object" ? ans : {};
    var per = AX.map(function () { return []; }), answered = 0;
    Q.forEach(function (q) {
      var k = Object.prototype.hasOwnProperty.call(ans, q.id) ? ans[q.id] : null; if (!validAnswer(k, q)) return; answered++;
      var w = q.o[k][2] || {};
      Object.keys(w).forEach(function (a) { if (AIDX[a] === undefined || !isNum(w[a])) return; per[AIDX[a]].push({ v: clamp(w[a]), s: a === q.ax ? 1 : 0.5, q: q.id }); });
    });
    var axes = per.map(function (L, ai) {
      var S = 0, SV = 0, S2 = 0, ss = 0, i, j, m, neff, df, sv, post, h, pair = null;
      L.forEach(function (x) { S += x.s; SV += x.s * x.v; S2 += x.s * x.s; });
      if (S < 1) return { score: null, lo: null, hi: null, n: L.length, mixed: false, pair: null };
      m = SV / S; L.forEach(function (x) { ss += x.s * (x.v - m) * (x.v - m); });
      neff = S * S / S2; df = Math.max(0, neff - 1); sv = S - S2 / S > 1e-9 ? ss / (S - S2 / S) : 0;
      post = (PRIOR_N * PRIOR[ai] + df * sv) / (PRIOR_N + df); h = Z80 * Math.sqrt(post / neff);
      for (i = 0; i < L.length && !pair; i++) for (j = i + 1; j < L.length; j++) if (L[i].s === 1 && L[j].s === 1 && Math.abs(L[i].v - L[j].v) >= 1.1) { pair = [L[i].q, L[j].q]; break; }
      return { score: clamp(m), lo: clamp(m - h), hi: clamp(m + h), n: L.length, mixed: !!pair, pair: pair };
    });
    return { axes: axes, answered: answered, total: Q.length };
  }
  function strength(x) { var a = Math.abs(x); return a < 0.15 ? "balanced" : a < 0.4 ? "slightly" : a < 0.7 ? "clearly" : "strongly"; }
  function leanText(a, ax) {
    if (a.score === null) return "Not enough answers";
    var w = strength(a.score);
    return w === "balanced" ? "Balanced between " + ax.L.toLowerCase() + " and " + ax.R.toLowerCase() : cap(w) + " " + (a.score < 0 ? ax.L : ax.R).toLowerCase();
  }
  /** How close you are to each school, over the axes where both you and the school take a stand.
      Half is distance (so a strong view does not match a mild one) and half is direction (so a mild, middling
      profile does not match everybody just by sitting near the center). */
  function match(res) {
    return SC.map(function (s) {
      var sum = 0, w = 0, dot = 0, na = 0, nb = 0, gaps = [];
      AX.forEach(function (ax, i) { var a = res.axes[i]; if (a.score === null || s.v[i] === null) return; var d = a.score - s.v[i]; sum += d * d; dot += a.score * s.v[i]; na += a.score * a.score; nb += s.v[i] * s.v[i]; w++; gaps.push({ axis: i, gap: d }); });
      if (w < 3) return null;
      gaps.sort(function (a, b) { return Math.abs(b.gap) - Math.abs(a.gap); });
      var dist = Math.max(0, 1 - Math.sqrt(sum / w) / 1.2), dir = na > 1e-9 && nb > 1e-9 ? (dot / Math.sqrt(na * nb) + 1) / 2 : 0.5;
      return { s: s, closeness: 0.5 * dist + 0.5 * dir, gaps: gaps.slice(0, 2) };
    }).filter(Boolean).sort(function (a, b) { return b.closeness - a.closeness; });
  }
  /** Two-word name: the pole of your strongest axis, then the pole of your second strongest. */
  function titleFor(res) {
    var r = [];
    res.axes.forEach(function (a, i) { if (a.score !== null) r.push({ i: i, s: a.score }); });
    r.sort(function (a, b) { return Math.abs(b.s) - Math.abs(a.s); });
    if (r.length < 2 || Math.abs(r[0].s) < 0.25) return { text: "Open Inquirer" };
    return { text: (r[0].s < 0 ? AX[r[0].i].adjL : AX[r[0].i].adjR) + " " + (r[1].s < 0 ? AX[r[1].i].nounL : AX[r[1].i].nounR) };
  }
  function encode(res) {
    return "NMD1-" + res.axes.map(function (a) { if (a.score === null) return "zz"; var n = Math.round((a.score + 1) * 100); return (n < 36 ? "0" : "") + n.toString(36); }).join("-");
  }
  function decode(code) {
    var m = new RegExp("^NMD1-((?:[0-9a-z]{2}-){" + (NA - 1) + "}[0-9a-z]{2})$", "i").exec(String(code || "").trim()); if (!m) return null;
    var g = m[1].toLowerCase().split("-"), axes = [], i;
    for (i = 0; i < NA; i++) {
      if (g[i] === "zz") { axes.push({ score: null, lo: null, hi: null, n: 0, mixed: false, pair: null }); continue; }
      var n = parseInt(g[i], 36); if (isNaN(n) || n > 200) return null;
      var s = n / 100 - 1; axes.push({ score: s, lo: s, hi: s, n: 0, mixed: false, pair: null });
    }
    return { axes: axes, answered: 0, total: Q.length };
  }
  function buildOrder(mode) {
    var by = {}, out = [], left = true;
    AX.forEach(function (a) { by[a.id] = shuffle(subset(mode).filter(function (q) { return q.ax === a.id; })); });
    while (left) {
      left = false; var ids = shuffle(AX.map(function (a) { return a.id; })), tail = out.length ? QB[out[out.length - 1]].ax : null;
      if (ids[0] === tail) ids.push(ids.shift());
      ids.forEach(function (id) { if (by[id].length) { out.push(by[id].shift().id); left = true; } });
    }
    return out;
  }

  /* ================= small helpers ================= */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(x) { return Math.round(x * 100); }
  function sgn(x) { return (x > 0 ? "+" : "") + Math.round(x * 100); }
  function col(i) { return "var(--c-" + AX[i].c + ")"; }
  function copy(text, done) {
    function fb() { var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }
  function setScreen(s) { unmountFlower(); document.body.dataset.screen = s; window.scrollTo(0, 0); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ mode: st.mode, order: st.order, idx: st.idx, answers: st.answers, perm: st.perm })); } catch (e) {} }
  function isInt(x) { return typeof x === "number" && x % 1 === 0; }
  /** Saved progress comes from localStorage, so nothing in it is trusted: the mode, order, position, answers and option shuffles are all checked. */
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem(KEY) || "null"); if (!d || typeof d !== "object" || !MODES[d.mode] || !Array.isArray(d.order)) return null;
      var ok = subset(d.mode).map(function (q) { return q.id; }), seen = {};
      if (d.order.length !== ok.length || !isInt(d.idx) || d.idx <= 0 || d.idx >= d.order.length) return null;
      for (var i = 0; i < d.order.length; i++) { var id = d.order[i]; if (!QB[id] || seen[id] || ok.indexOf(id) < 0) return null; seen[id] = 1; }
      var answers = {}, perm = {};
      if (d.answers && typeof d.answers === "object") Object.keys(d.answers).forEach(function (id) { if (seen[id] && validAnswer(d.answers[id], QB[id])) answers[id] = d.answers[id]; });
      if (d.perm && typeof d.perm === "object") Object.keys(d.perm).forEach(function (id) {
        var p = d.perm[id]; if (!seen[id] || !Array.isArray(p) || p.length !== QB[id].o.length) return;
        var ps = p.slice().sort(function (x, y) { return x - y; }); for (var j = 0; j < ps.length; j++) if (ps[j] !== j) return; perm[id] = p;
      });
      return { mode: d.mode, order: d.order, idx: d.idx, answers: answers, perm: perm };
    } catch (e) { return null; }
  }
  window.NeoMindEngine = { score: score, match: match, encode: encode, decode: decode, load: load, titleFor: titleFor };
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function permFor(q) { if (!st.perm[q.id]) st.perm[q.id] = shuffle([0, 1, 2, 3]); return st.perm[q.id]; }

  /* ================= the flower of ideas ================= */
  function petalPath(L) { var w = L * 0.36; return "M0 0C" + w * 0.95 + " " + -L * 0.28 + " " + w * 0.75 + " " + -L * 0.78 + " 0 " + -L + "C" + -w * 0.75 + " " + -L * 0.78 + " " + -w * 0.95 + " " + -L * 0.28 + " 0 0Z"; }
  function rad(v, R) { return R * (0.2 + 0.8 * (v + 1) / 2); }
  function flowerSVG(res) {
    var R = 86, h = '<svg viewBox="-165 -125 330 250" class="mn-flower" role="img" aria-label="Your eight axes drawn as a flower, one petal per axis">', i;
    [0.33, 0.66, 1].forEach(function (k) { h += '<circle r="' + R * k + '" class="mn-ring"/>'; });
    for (i = 0; i < NA; i++) {
      var a = res.axes[i], c = col(i), ang = i * 360 / NA, v = a.score === null ? 0 : a.score, L = rad(v, R), t = (ang - 0) * PI / 180, lx = (R + 13) * Math.sin(t), ly = -(R + 13) * Math.cos(t);
      h += '<g transform="rotate(' + ang + ')"><path d="M0 0V' + -R + '" class="mn-ring"/><g class="mn-pet" style="--i:' + i + '"><path d="' + petalPath(L) + '" fill="' + c + '" fill-opacity="' + (a.score === null ? 0.06 : 0.42) + '" stroke="' + c + '" stroke-width="1.4"/>' +
        (a.score !== null && a.hi > a.lo ? '<path class="mn-whisk" stroke="' + c + '" d="M0 ' + -rad(a.lo, R) + "V" + -rad(a.hi, R) + "M-3 " + -rad(a.lo, R) + "h6M-3 " + -rad(a.hi, R) + 'h6"/>' : "") + "</g></g>" +
        '<text class="mn-lab" x="' + lx.toFixed(1) + '" y="' + (ly + 2.5).toFixed(1) + '" text-anchor="' + (lx > 8 ? "start" : lx < -8 ? "end" : "middle") + '">' + esc(AX[i].name) + "</text>";
    }
    return h + '<circle r="4.5" class="mn-core"/></svg>';
  }
  function dotsHTML() {
    return st.order.map(function (id, i) {
      var q = QB[id], on = st.answers[id] != null, cur = i === st.idx;
      return '<i class="' + (on ? "on " : "") + (cur ? "cur" : "") + '" style="--c:' + col(AIDX[q.ax]) + '"></i>';
    }).join("");
  }

  /* ================= the same petals as the political test ================= */
  /* NeoBloom.drawFlower paints petal j in the j-th political palette colour, so values are handed over in palette
     order. Every NeoMind axis already uses one of those eight colours, so each axis keeps its own colour. */
  var PAL = ["ECON", "CULT", "LIB", "NAT", "ECOL", "INST", "TECH", "FORCE"], view = null, demoURL = null;
  var calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var PORD = PAL.map(function (c) { for (var i = 0; i < NA; i++) if (AX[i].c === c) return i; return -1; });
  function bloomOK() { return !!(window.NeoBloom && window.NeoBloom.drawFlower && NA === PAL.length && PORD.every(function (i) { return i >= 0; })); }
  function canHear() { return bloomOK() && !!window.NeoBloom.hear; }
  function byPalette(list) { return PORD.map(function (i) { return list[i]; }); }
  function bloomVals(res) { return byPalette(res.axes.map(function (a) { return a.score === null ? 0 : a.score; })); }
  function bloomDim(res) { return byPalette(res.axes.map(function (a) { return a.score === null; })); }
  function hexOf(c) { return (getComputedStyle(document.documentElement).getPropertyValue("--c-" + c) || "#ffffff").trim(); }
  function rgbaHex(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function strongest(res) { var b = 0; res.axes.forEach(function (a, i) { if (a.score !== null && (res.axes[b].score === null || Math.abs(a.score) > Math.abs(res.axes[b].score))) b = i; }); return b; }
  function easeBack(u) { u = Math.max(0, Math.min(1, u)); var x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; }
  /** The small flower on the intro card: the real petals, painted once into an image. */
  function entryFlower() {
    if (demoURL === null) {
      demoURL = "";
      if (bloomOK()) try { var c = document.createElement("canvas"); c.width = c.height = 360; window.NeoBloom.drawFlower(c.getContext("2d"), 180, 180, 140, bloomVals(demo()), { glow: true }); demoURL = c.toDataURL("image/png"); } catch (e) { demoURL = ""; }
    }
    return demoURL ? '<img src="' + demoURL + '" alt="" width="360" height="360">' : flowerSVG(demo());
  }
  function unmountFlower() {
    if (!view) return; cancelAnimationFrame(view.raf);
    window.removeEventListener("pointermove", view.mv); window.removeEventListener("pointerdown", view.dn); window.removeEventListener("mouseout", view.mo); view = null;
  }
  /** The living flower on the results screen: the political result's layered petals, bloom-in, breathing, glow and hover names. */
  function mountFlower(host, res) {
    unmountFlower(); if (!host || !bloomOK()) return false;
    var B = window.NeoBloom, cv = document.createElement("canvas"), ctx = cv.getContext("2d"), target = bloomVals(res), dim = bloomDim(res),
      names = byPalette(AX.map(function (a) { return a.name; })), tint = hexOf(AX[strongest(res)].c), cap = document.getElementById("mn-cap"),
      zero = target.map(function () { return 0; }), shown = -2, cur = calm ? target.slice() : zero.slice(), vel = zero.slice(),
      grow = target.map(function () { return calm ? 1 : 0; }), hv = zero.slice(), pulse = zero.slice(),
      v = { raf: 0, hot: -1, pin: -1, cx: 0, cy: 0, R: 1, rot: 0, t0: performance.now(), pulse: pulse };
    cv.className = "mn-fcv"; cv.setAttribute("aria-hidden", "true"); host.appendChild(cv);
    function pickAt(x, y) {
      var dx = x - v.cx, dy = y - v.cy, d = Math.hypot(dx, dy); if (d >= v.R * 1.15 || d <= v.R * 0.1) return -1;
      var deg = (Math.atan2(dy, dx) - v.rot) * 180 / PI + 90; deg = (deg % 360 + 360) % 360; return Math.round(deg / (360 / NA)) % NA;
    }
    function caption(j) {
      if (!cap) return;
      if (j < 0) { cap.innerHTML = "Move over the flower to read each axis, or tap a petal."; return; }
      var i = PORD[j], a = res.axes[i];
      cap.innerHTML = '<b style="color:' + col(i) + '">' + esc(AX[i].name) + "</b>" + esc(leanText(a, AX[i])) + (a.score !== null ? " <em>" + sgn(a.score) + "</em>" : "");
    }
    v.mv = function (e) { v.hot = pickAt(e.clientX, e.clientY); };
    v.dn = function (e) { if (e.target.closest && e.target.closest("button,a,input,select,textarea,label,summary")) return; v.pin = pickAt(e.clientX, e.clientY); if (v.pin >= 0) pulse[v.pin] = 1; };
    v.mo = function (e) { if (!e.relatedTarget) v.hot = -1; };
    window.addEventListener("pointermove", v.mv, { passive: true }); window.addEventListener("pointerdown", v.dn); window.addEventListener("mouseout", v.mo);
    function frame(now) {
      if (view !== v) return;
      if (!document.body.contains(host) || document.body.dataset.screen !== "mind-results") { unmountFlower(); return; }
      v.raf = requestAnimationFrame(frame);
      var rect = host.getBoundingClientRect(), W = rect.width, S = Math.round(W * 1.12), dpr = Math.min(2, window.devicePixelRatio || 1), t = calm ? 0 : now - v.t0, idx, i, gl;
      if (W < 10) return;
      if (cv.width !== Math.round(S * dpr)) cv.width = cv.height = Math.round(S * dpr);
      v.cx = rect.left + W / 2; v.cy = rect.top + rect.height / 2; v.R = W / 2 * 0.86; v.rot = calm ? 0 : Math.sin(t * 0.0002) * 0.05;
      idx = v.hot >= 0 ? v.hot : v.pin; if (idx !== shown) { shown = idx; caption(idx); }
      for (i = 0; i < NA; i++) {
        if (calm) { cur[i] = target[i]; grow[i] = 1; hv[i] = idx === i ? 1 : 0; }
        else { vel[i] = (vel[i] + (target[i] - cur[i]) * 0.045) * 0.84; cur[i] += vel[i]; grow[i] = easeBack((t - 120 - i * 85) / 1100); hv[i] += ((idx === i ? 1 : 0) - hv[i]) * 0.2; }
        pulse[i] *= 0.93;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S, S);
      gl = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gl.addColorStop(0, rgbaHex(tint, 0.2)); gl.addColorStop(1, rgbaHex(tint, 0));
      ctx.fillStyle = gl; ctx.fillRect(0, 0, S, S);
      B.drawFlower(ctx, S / 2, S / 2, v.R, cur, { pulse: pulse, dim: dim, hot: v.hot, hv: hv, rot: v.rot, grow: grow, names: names, t: t });
    }
    view = v; caption(-1); v.raf = requestAnimationFrame(frame); return true;
  }
  /** Plays the political test's eight notes, one per petal, and lights the petals in time. */
  function hear() {
    if (!canHear() || !st.result) return; window.NeoBloom.hear({ axes: byPalette(st.result.axes) });
    for (var j = 0; j < NA; j++) (function (k) { setTimeout(function () { if (view) view.pulse[k] = 1; }, 50 + k * 300); })(j);
    toast("Playing your flower");
  }

  /* ================= screens ================= */
  function entryHTML() {
    return '<p class="eyebrow mn-or">Also on NeoAxes</p><button class="mn-entry" data-mind="open"><span class="mn-e-fl">' + entryFlower() + '</span><span class="mn-e-t"><i class="tag">New</i><b>NeoMind</b><em>A philosophy test</em><span>' + Q.length + " thought experiments on the self, mind, freedom, knowledge, reality, right action, moral truth and meaning. See which of " + SC.length + " schools of thought you sit closest to.</span></span></button>";
  }
  function demo() { return { axes: AX.map(function (a, i) { return { score: Math.sin(i * 1.9 + 0.6) * 0.7, lo: 0, hi: 0 }; }) }; }

  function renderHome() {
    setScreen("mind"); document.title = "NeoMind: a philosophy test | NeoAxes"; var saved = load();
    $app.innerHTML = '<section class="mn-wrap mn-home"><p class="eyebrow">NeoAxes · the other test</p><h1 class="word">NeoMind</h1>' +
      "<p class=\"lede\">" + Q.length + " thought experiments about who you are, what is real and how to live. Each ends in four honest answers and none is the “right” one. Your choices place you on eight philosophical axes and among " + SC.length + " schools of thought.</p>" +
      '<div class="modes mn-modes" role="group" aria-label="Choose a reading length">' + ["full", "quick"].map(function (k) {
        var m = MODES[k]; return '<button class="mode' + (k === "full" ? " rec" : "") + '" data-mind="start" data-mode="' + k + '"><span class="mode-n">' + m.n + '</span><span class="mode-t">' + m.name + '</span><span class="mode-s">about ' + m.min + ' min</span><span class="mode-d">' + m.note + "</span>" + (k === "full" ? '<i class="tag">Recommended</i>' : "") + "</button>";
      }).join("") + "</div>" +
      (saved ? '<p class="resume"><button class="btn ghost" data-mind="resume">Resume your ' + MODES[saved.mode].name.toLowerCase() + " (" + saved.idx + " of " + saved.order.length + ' done)</button></p>' : "") +
      '<ul class="mn-axlist" aria-label="The eight axes">' + AX.map(function (a, i) { return '<li style="--c:' + col(i) + '"><i></i><b>' + esc(a.name) + "</b><span>" + esc(a.L) + " ↔ " + esc(a.R) + "</span></li>"; }).join("") + "</ul>" +
      '<ul class="facts"><li><b>No right answers.</b> Every option is a position real philosophers have defended. The test reads the pattern across your answers, not any single one.</li><li><b>Private by design.</b> Your answers never leave this device.</li><li><b>Honest about doubt.</b> Every axis shows a margin of error and flags where your answers pull both ways.</li></ul>' +
      '<p class="codeopen"><button class="link" data-mind="opencode">Have a result code? Open it</button> · <button class="link" data-action="home">Back to the political test</button></p></section>';
  }

  function startQuiz(mode) { wipe(); st.mode = mode; st.order = buildOrder(mode); st.idx = 0; st.answers = {}; st.perm = {}; st.result = null; st.fromCode = false; renderQuiz(); }
  function renderQuiz() {
    setScreen("mind-quiz"); var q = QB[st.order[st.idx]], ai = AIDX[q.ax], ax = AX[ai], p = permFor(q), total = st.order.length;
    document.title = "NeoMind · " + (st.idx + 1) + " of " + total;
    $app.innerHTML = '<section class="mn-wrap mn-quiz" style="--c:' + col(ai) + '"><div class="mn-top"><div class="mn-dots" aria-hidden="true">' + dotsHTML() + '</div><p class="count"><b>' + (st.idx + 1) + "</b> / " + total + "</p></div>" +
      '<p class="qaxis">' + esc(ax.name) + " · " + esc(ax.L) + " ↔ " + esc(ax.R) + "</p>" +
      '<figure class="mn-art">' + ART(q.id) + "<figcaption>Thought experiment " + (st.idx + 1) + " · " + esc(q.title) + "</figcaption></figure>" +
      '<p class="mn-scene">' + esc(q.s) + '</p><h2 class="statement mn-ask" id="stmt">' + esc(q.ask) + "</h2>" +
      '<details class="mn-why"><summary>Understand this question</summary><p>' + esc(q.why) + "</p></details>" +
      '<div class="mn-opts" role="radiogroup" aria-labelledby="stmt">' + p.map(function (k, pos) {
        return '<button type="button" class="mn-opt" role="radio" aria-checked="false" data-mind="pick" data-pos="' + pos + '"><span class="mn-k">' + "ABCD".charAt(pos) + '</span><span class="mn-ot">' + esc(q.o[k][0]) + "</span></button>";
      }).join("") + "</div>" +
      '<div class="qnav"><button class="btn ghost" data-mind="back"' + (st.idx === 0 ? " disabled" : "") + '>Back</button><button class="btn ghost" data-mind="skip">Skip</button><button class="btn ghost" data-mind="quit">Finish early</button></div><p class="hint">Keys: 1 to 4 to answer, S to skip, left arrow to go back.</p></section>';
    syncSel();
  }
  function syncSel() {
    var q = QB[st.order[st.idx]], cur = st.answers[q.id], p = permFor(q);
    [].forEach.call($app.querySelectorAll(".mn-opt"), function (b) { var on = cur != null && p[+b.dataset.pos] === cur; b.classList.toggle("sel", on); b.setAttribute("aria-checked", String(on)); });
  }
  function pick(pos) {
    if (document.body.dataset.screen !== "mind-quiz") return; var q = QB[st.order[st.idx]], p = permFor(q);
    if (pos == null) delete st.answers[q.id]; else st.answers[q.id] = p[pos];
    save(); syncSel(); clearTimeout(timer);
    timer = setTimeout(function () { if (st.idx + 1 >= st.order.length) finish(); else { st.idx++; save(); renderQuiz(); } }, pos == null ? 0 : 280);
  }
  function back() { if (st.idx === 0) return; clearTimeout(timer); st.idx--; save(); renderQuiz(); }
  function finish() { clearTimeout(timer); st.result = score(st.answers); st.fromCode = false; wipe(); renderResults(); }

  function splitBar(a, color) {
    if (a.score === null) return '<div class="split off"></div>';
    var lp = Math.round((1 - a.score) / 2 * 100), rp = 100 - lp;
    return '<div class="split" style="--c:' + color + ";--l:" + lp + "%;--lo:" + (a.lo + 1) / 2 * 100 + "%;--hi:" + (a.hi + 1) / 2 * 100 + '%"><i class="sg sl"><b' + (lp < 14 ? ' class="q"' : "") + ">" + lp + '%</b></i><i class="sg sr"><b' + (rp < 14 ? ' class="q"' : "") + ">" + rp + '%</b></i><i class="hatch"></i></div>';
  }
  function track(a, i) { return splitBar(a, col(i)); }
  function schoolList(ms, openFirst) {
    return ms.map(function (m, k) {
      var s = m.s, c = pct(m.closeness);
      return '<details class="trad"' + (openFirst && k === 0 ? " open" : "") + '><summary><span class="tn">' + esc(s.name) + '</span><span class="tbar"><i style="width:' + c + '%"></i></span><span class="tp">' + c + "%</span></summary><div class=\"tbody\"><p>" + esc(s.d) + "</p><p><b>Associated thinkers:</b></p>" + thinkerFigs(s.who) + "<p><b>What supporters emphasise:</b> " + esc(s.pro) + "</p><p><b>What critics say:</b> " + esc(s.con) + "</p>" +
        (m.gaps.length ? "<p><b>Biggest differences from you:</b> " + m.gaps.map(function (g) { var ax = AX[g.axis]; return esc(ax.name) + " (you are more " + (g.gap > 0 ? ax.R : ax.L).toLowerCase() + ")"; }).join(", ") + ".</p>" : "") + "</div></details>";
    }).join("");
  }
  /* portraits: figures/thumbs/<name>.jpg, then figures/<name>.jpg, then initials (same markup and fallback as the political lists) */
  function thinkerFigs(names) {
    var slug = window.NeoFigSlug || function (n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
    return '<ul class="figs">' + names.map(function (n) {
      var pn = String(n).replace(/\s*\([^)]*\)\s*$/, ""), w = pn.split(" ").filter(function (x) { return /^[A-ZÀ-Ž]/.test(x); }).map(function (x) { return x.charAt(0); });
      return '<li title="' + esc(n) + '"><span class="fig" data-ini="' + esc(w.length > 1 ? w[0] + w[w.length - 1] : w.join("")) + '"><img src="figures/thumbs/' + slug(pn) + '.jpg" alt="" loading="lazy" decoding="async"></span><span>' + esc(pn) + "</span></li>";
    }).join("") + "</ul>";
  }
  function summaryText() {
    var res = st.result; return "NeoMind: " + st.title.text + (st.matches[0] ? "\nClosest school: " + st.matches[0].s.name + " (" + pct(st.matches[0].closeness) + "% match)" : "") + "\n" + AX.map(function (ax, i) { return ax.name + ": " + leanText(res.axes[i], ax) + (res.axes[i].score !== null ? " (" + sgn(res.axes[i].score) + ")" : ""); }).join("\n") + "\nCode: " + st.code;
  }
  function renderResults() {
    setScreen("mind-results"); var res = st.result, ms = match(res), title = titleFor(res), code = encode(res), n8 = res.axes.filter(function (a) { return a.score !== null; }).length;
    st.matches = ms; st.title = title; st.code = code; document.title = "NeoMind · " + title.text;
    var nu = [];
    if (!st.fromCode) res.axes.forEach(function (a, i) { if (a.mixed) nu.push({ i: i, a: QB[a.pair[0]], b: QB[a.pair[1]] }); });
    function chosen(q) { return q.o[st.answers[q.id]]; }
    $app.innerHTML = '<section class="results mn-results"><div class="hero"><div class="hero-t"><p class="eyebrow">' + (st.fromCode ? "A shared result" : "Your reading · " + res.answered + " of " + res.total + " thought experiments") + '</p><h1 class="rtitle">' + esc(title.text) + "</h1>" +
      (ms.length ? '<p class="rsub">Closest school of thought: <b>' + esc(ms[0].s.name) + "</b>, a " + pct(ms[0].closeness) + "% match" + (n8 < NA ? " (using " + n8 + " of " + NA + " axes)" : "") + ".</p>" : '<p class="rsub">Not enough answers to place you yet. Answer more thought experiments for a reading.</p>') +
      '<div class="actions"><button class="btn primary" data-mind="card">Download flower card</button>' + (canHear() ? '<button class="btn" data-mind="hear">Hear your flower</button>' : "") + '<button class="btn" data-mind="copysummary">Copy summary</button><button class="btn ghost" data-mind="again">Take it again</button><button class="btn ghost" data-action="home">Political test</button></div><p class="toast" id="toast" role="status"></p>' + (bloomOK() ? '<p class="mn-cap" id="mn-cap" aria-live="polite"></p>' : "") + "</div>" +
      '<div class="res-flower" id="mn-flower" role="img" aria-label="Your eight axes drawn as a flower, one petal per axis">' + (bloomOK() ? "" : flowerSVG(res)) + "</div></div>" +
      '<div class="grid2"><section class="panel"><h3>Your eight axes</h3><p class="sub">Each bar splits 100% between the two ends. The hatched strip is the margin of error.</p><div class="axes">' + AX.map(function (ax, i) {
        var a = res.axes[i]; return '<div class="axrow" style="--c:' + col(i) + '"><div class="axhead"><b>' + esc(ax.name) + "</b><span>" + esc(leanText(a, ax)) + (a.score !== null ? " <em>" + sgn(a.score) + "</em>" : "") + "</span></div>" + track(a, i) + '<div class="poles"><span>' + esc(ax.L) + "</span><span>" + esc(ax.R) + "</span></div><p class=\"axnote\">" + (a.score === null ? "Needs an answer on this axis." : (a.mixed ? "Your answers pull both ways here, so this score averages opposing views. " : "") + (a.n ? "Based on " + a.n + (a.n === 1 ? " signal." : " signals.") : "")) + "</p></div>";
      }).join("") + "</div></section>" +
      '<section class="panel"><h3>Where you pull both ways</h3>' + (nu.length ? nu.map(function (x) {
        return '<div class="nuance" style="--c:' + col(x.i) + '"><b>' + esc(AX[x.i].name) + "</b><p>In “" + esc(x.a.title) + "” you chose <em>" + esc(chosen(x.a)[1]) + "</em>, but in “" + esc(x.b.title) + "” you chose <em>" + esc(chosen(x.b)[1]) + "</em>. Those positions point in opposite directions.</p></div>";
      }).join("") : '<p class="muted">' + (st.fromCode ? "Individual answers are not stored in a code, so this section is only available on your own device." : "Your answers are consistent within each axis. Nothing pulls hard in two directions.") + "</p>") +
      (st.fromCode ? "" : '<h3 class="h3b">Your answers, named</h3><ol class="mn-answers">' + Q.filter(function (q) { return st.answers[q.id] != null; }).map(function (q) { return '<li style="--c:' + col(AIDX[q.ax]) + '"><i></i><span>' + esc(q.title) + "</span><b>" + esc(chosen(q)[1]) + "</b></li>"; }).join("") + "</ol>") + "</section></div>" +
      (ms.length ? '<section class="panel"><h3>Closest schools of thought</h3><p class="sub">Matches are distances on the axes where both you and the school take a stand. They are not verdicts about who you are.</p>' + schoolList(ms.slice(0, 3), true) + '</section><section class="panel"><h3>All ' + ms.length + " schools</h3><p class=\"sub\">Closest first. Open one for its thinkers, its supporters and its critics.</p>" + schoolList(ms.slice(3), false) + "</section>" : "") +
      '<section class="panel"><h3>Share</h3><p class="sub">This code holds only your eight scores, never your answers.</p><div class="codebox"><code>' + esc(code) + '</code><button class="btn" data-mind="copycode">Copy</button></div>' +
      '<p class="muted">Each axis blends ' + (st.mode === "quick" ? "one" : "three") + " thought experiment" + (st.mode === "quick" ? "" : "s") + ", plus a half-weight signal from any other axis an answer touches. The band is an 80% margin from your own answers. Axes, weights and schools are the author’s design, a thinking tool and not a diagnosis. Virtue ethics sits at the center of the rules-and-outcomes axis because it rejects that split.</p></section></section>";
    mountFlower(document.getElementById("mn-flower"), res);
  }
  function toast(msg) { var t = document.getElementById("toast"); if (!t) return; t.textContent = msg; clearTimeout(t._h); t._h = setTimeout(function () { t.textContent = ""; }, 2600); }
  function openCode() {
    setScreen("mind"); document.title = "NeoMind · open a code";
    $app.innerHTML = '<section class="mn-wrap"><p class="eyebrow">Open a result</p><h1 class="word small">Paste a code</h1><div class="codebox"><input id="codein" placeholder="NMD1-…" autocomplete="off" spellcheck="false" aria-label="Result code"><button class="btn primary" data-mind="loadcode">Open</button></div><p class="err" id="codeerr" role="alert"></p><p><button class="link" data-mind="open">Back</button></p></section>';
    document.getElementById("codein").focus();
  }

  /* ================= share card (1080 x 1350 PNG) ================= */
  /** Fallback when the bloom layer is missing: plain flat petals. */
  function flatFlower(x, res) {
    var k = 330 / 86, i;
    x.save(); x.translate(540, 470); x.scale(k, k); x.lineWidth = 1 / k; x.strokeStyle = "rgba(170,180,230,.2)";
    [0.33, 0.66, 1].forEach(function (f) { x.beginPath(); x.arc(0, 0, 86 * f, 0, PI * 2); x.stroke(); });
    x.globalCompositeOperation = "lighter";
    for (i = 0; i < NA; i++) {
      var a = res.axes[i], h = hexOf(AX[i].c), p = new Path2D(petalPath(rad(a.score === null ? 0 : a.score, 86)));
      x.save(); x.rotate(i * 2 * PI / NA); x.fillStyle = rgbaHex(h, a.score === null ? 0.08 : 0.5); x.fill(p); x.strokeStyle = rgbaHex(h, 0.95); x.lineWidth = 2.2 / k; x.stroke(p); x.restore();
    }
    x.restore();
  }
  /** Same layout as the political card: glow tinted by the strongest axis, the real petals, title, closest school, eight bars, code. */
  /* the original plain card, kept as a fallback if neoaxes-card.js is missing or fails */
  function legacyCard() {
    var res = st.result, c = document.createElement("canvas"), x, tint = hexOf(AX[strongest(res)].c), bg, gl, fs;
    c.width = 1080; c.height = 1350; x = c.getContext("2d");
    bg = x.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, "#080a16"); bg.addColorStop(1, "#04050a"); x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
    gl = x.createRadialGradient(540, 470, 0, 540, 470, 560); gl.addColorStop(0, rgbaHex(tint, 0.22)); gl.addColorStop(1, rgbaHex(tint, 0)); x.fillStyle = gl; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#EEF0FA"; x.font = "800 40px Syne, system-ui, sans-serif"; x.textAlign = "left"; x.fillText("NeoMind", 70, 100);
    x.fillStyle = "#8E96B5"; x.font = "500 22px 'DM Mono', monospace"; x.textAlign = "right"; x.fillText("A PHILOSOPHY TEST · NEOAXES", 1010, 98);
    if (bloomOK()) window.NeoBloom.drawFlower(x, 540, 470, 330, bloomVals(res), { glow: true, dim: bloomDim(res) }); else flatFlower(x, res);
    x.textAlign = "center"; x.fillStyle = "#EEF0FA";
    fs = 84; x.font = "800 " + fs + "px Syne, system-ui, sans-serif"; while (x.measureText(st.title.text).width > 940 && fs > 40) { fs -= 4; x.font = "800 " + fs + "px Syne, system-ui, sans-serif"; }
    x.fillText(st.title.text, 540, 905); x.fillStyle = "#8E96B5"; x.font = "500 28px 'Instrument Sans', system-ui, sans-serif";
    if (st.matches[0]) x.fillText("Closest school: " + st.matches[0].s.name + " · " + pct(st.matches[0].closeness) + "% match", 540, 955);
    res.axes.forEach(function (a, j) {
      var cc = j % 2, row = Math.floor(j / 2), bx = 70 + cc * 480, by = 1015 + row * 62, w = 410, h = hexOf(AX[j].c);
      x.textAlign = "left"; x.fillStyle = "#C9CEE6"; x.font = "600 22px 'Instrument Sans', system-ui, sans-serif"; x.fillText(AX[j].name, bx, by);
      x.fillStyle = "rgba(160,170,220,.18)"; x.fillRect(bx, by + 14, w, 4);
      if (a.score !== null) { x.fillStyle = h; x.shadowColor = h; x.shadowBlur = 14; x.beginPath(); x.arc(bx + (a.score + 1) / 2 * w, by + 16, 9, 0, PI * 2); x.fill(); x.shadowBlur = 0; }
    });
    x.textAlign = "center"; x.fillStyle = "#8E96B5"; x.font = "500 20px 'DM Mono', monospace"; x.fillText(st.code, 540, 1300);
    c.toBlob(function (b) { var u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = "neomind-flower.png"; document.body.appendChild(l); l.click(); document.body.removeChild(l); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); }, "image/png");
  }
  /* the share card is drawn by neoaxes-card.js: named petals, closest school / thinker, and a key to every axis */
  function card() {
    var NC = window.NeoCard; if (!NC || !bloomOK()) return legacyCard();
    try {
      var res = st.result, ms = st.matches || [], top = ms[0]; if (!top) return legacyCard();
      var bigOf = function (v) { var b = 0; v.forEach(function (z, i) { if (Math.abs(z) > Math.abs(v[b])) b = i; }); return b; };
      var gap = function (m) { var g = m.gaps && m.gaps[0]; return g && AX[g.axis] ? "Differs most: " + AX[g.axis].name : ""; };
      var plainName = function (n) { return String(n).replace(/\s*\([^)]*\)\s*$/, ""); };
      var tint = hexOf(AX[bigOf(top.s.v)].c), tiles = [];
      tiles.push({ kind: "Closest school", name: top.s.name, note: gap(top), pct: top.closeness, vec: top.s.v, tint: tint });
      if (top.s.who && top.s.who.length) tiles.push({ kind: "Closest thinker", name: plainName(top.s.who[0]), note: "via " + top.s.name, initials: NC.initials(plainName(top.s.who[0])), tint: tint });
      if (ms[1]) tiles.push({ kind: "Runner-up school", name: ms[1].s.name, note: gap(ms[1]), pct: ms[1].closeness, vec: ms[1].s.v, tint: hexOf(AX[bigOf(ms[1].s.v)].c) });
      var lead = strongest(res), rd = NC.reading(res.axes[lead].score, AX[lead].adjL || AX[lead].L, AX[lead].adjR || AX[lead].R);
      var spec = {
        brand: "NeoMind", tag: "A PHILOSOPHY TEST · NEOAXES", title: st.title.text, code: st.code,
        subtitle: res.axes[lead].score === null ? "" : "Strongest pull: " + AX[lead].name + " · " + rd.text + (rd.n ? " (" + rd.n + ")" : ""),
        note: "A thinking tool, not a diagnosis. Thinkers are linked through your closest school, not measured one by one.",
        tint: hexOf(AX[lead].c),
        axes: AX.map(function (ax, i) { return { name: ax.name, left: ax.L, right: ax.R, adjLeft: ax.adjL, adjRight: ax.adjR, score: res.axes[i].score, color: hexOf(ax.c) }; }),
        petalOrder: PORD,
        flower: function (x, cx, cy, R) { window.NeoBloom.drawFlower(x, cx, cy, R, bloomVals(res), { glow: true, dim: bloomDim(res) }); },
        mini: function (x, cx, cy, R, v) { window.NeoBloom.drawFlower(x, cx, cy, R, byPalette(v), {}); },
        tiles: tiles
      };
      NC.download(spec, "neomind-flower.png").catch(function () { legacyCard(); });
    } catch (e) { legacyCard(); }
  }

  /* ================= events ================= */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-mind]"); if (!t) return; var a = t.getAttribute("data-mind");
    if (a === "open") renderHome();
    else if (a === "start") startQuiz(t.getAttribute("data-mode"));
    else if (a === "resume") { var d = load(); if (d) { st.mode = d.mode; st.order = d.order; st.idx = d.idx; st.answers = d.answers; st.perm = d.perm || {}; renderQuiz(); } }
    else if (a === "pick") pick(parseInt(t.getAttribute("data-pos"), 10));
    else if (a === "skip") pick(null);
    else if (a === "back") back();
    else if (a === "quit") { if (Object.keys(st.answers).length < 4) { wipe(); renderHome(); } else finish(); }
    else if (a === "again") { wipe(); renderHome(); }
    else if (a === "opencode") openCode();
    else if (a === "loadcode") { var r = decode(document.getElementById("codein").value); if (!r) { document.getElementById("codeerr").textContent = "That does not look like a NeoMind code. It should start with NMD1- and have eight groups."; return; } st.result = r; st.fromCode = true; st.answers = {}; renderResults(); }
    else if (a === "copycode") copy(st.code, function () { toast("Code copied"); t.textContent = "Copied"; setTimeout(function () { t.textContent = "Copy"; }, 1500); });
    else if (a === "copysummary") copy(summaryText(), function () { toast("Summary copied"); });
    else if (a === "card") card();
    else if (a === "hear") hear();
  });
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey || document.body.dataset.screen !== "mind-quiz") return;
    if (e.key >= "1" && e.key <= "4") pick(parseInt(e.key, 10) - 1);
    else if (e.key === "s" || e.key === "S") pick(null);
    else if (e.key === "ArrowLeft" || e.key === "Backspace") { e.preventDefault(); back(); }
  });

  /* ================= hook into the NeoAxes intro screen ================= */
  function inject() {
    if (!$app || document.body.dataset.screen !== "intro") return; var it = $app.querySelector(".intro"), host = it && it.querySelector(".modes");
    if (!host || it.querySelector(".mn-entry")) return; host.insertAdjacentHTML("afterend", entryHTML());
  }
  var css = document.createElement("style"); css.id = "mn-css";
  css.textContent =
    'body[data-screen^="mind"] #nx-bloom,body[data-screen^="mind"] #nx-tip{display:none}' +
    ".mn-wrap{max-width:760px;margin:0 auto;padding-top:clamp(.5rem,3vh,2rem)}.mn-home .lede{max-width:36em}.mn-modes{grid-template-columns:repeat(2,1fr)}" +
    ".mn-or{margin-top:2.2rem}.mn-entry{position:relative;display:grid;grid-template-columns:minmax(0,150px) 1fr;gap:1rem;align-items:center;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;padding:1rem 1.2rem;border-radius:20px;border:1px solid var(--line);background:linear-gradient(135deg,rgba(182,124,255,.1),rgba(38,211,224,.06) 55%,rgba(255,255,255,.02));backdrop-filter:blur(12px);transition:transform .25s,border-color .25s,box-shadow .25s}" +
    ".mn-entry:hover{transform:translateY(-3px);border-color:rgba(190,200,255,.5);box-shadow:0 12px 40px -12px rgba(182,124,255,.55)}.mn-e-fl svg{width:100%;height:auto;display:block}.mn-e-t{display:flex;flex-direction:column;gap:.2rem;position:relative}.mn-e-t .tag{position:static;align-self:flex-start;margin-bottom:.2rem}.mn-e-t b{font:800 1.9rem/1 var(--font-display);letter-spacing:-.04em}.mn-e-t em{font:500 var(--t-xs)/1.3 var(--font-mono);text-transform:uppercase;letter-spacing:.1em;color:var(--muted);font-style:normal}.mn-e-t span{font-size:.85rem;color:#aab1cf;margin-top:.35rem}" +
    ".mn-flower{width:100%;height:auto;display:block;overflow:visible}.mn-ring{fill:none;stroke:rgba(170,180,230,.17);stroke-width:1}.mn-core{fill:#fff}.mn-lab{font:500 7.6px var(--font-mono);fill:#8E96B5;text-transform:uppercase;letter-spacing:.05em}.mn-whisk{fill:none;stroke-width:1.6;stroke-linecap:round;filter:drop-shadow(0 0 3px currentColor)}" +
    ".mn-pet{filter:drop-shadow(0 0 5px rgba(180,190,255,.25))}@media(prefers-reduced-motion:no-preference){.mn-pet{animation:mnbloom .9s cubic-bezier(.2,.9,.3,1.1) backwards;animation-delay:calc(var(--i)*70ms)}@keyframes mnbloom{from{transform:scale(.1);opacity:0}}}" +
    ".mn-axlist{list-style:none;margin:2rem 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:.45rem .9rem}.mn-axlist li{display:grid;grid-template-columns:auto 1fr;column-gap:.5rem;align-items:baseline;font-size:.85rem}.mn-axlist i{width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);align-self:center;grid-row:span 2}.mn-axlist span{color:var(--muted);font:500 .68rem/1.3 var(--font-mono);text-transform:uppercase;letter-spacing:.04em}" +
    ".mn-top{display:flex;align-items:center;gap:1rem}.mn-dots{flex:1;display:flex;gap:5px}.mn-dots i{flex:1;height:5px;border-radius:9px;background:rgba(160,170,220,.16);transition:background .3s,box-shadow .3s}.mn-dots i.on{background:var(--c);opacity:.75}.mn-dots i.cur{background:var(--c);box-shadow:0 0 10px var(--c)}" +
    ".mn-art{margin:0 0 1.1rem;border:1px solid var(--line);border-radius:22px;overflow:hidden;background:radial-gradient(420px 170px at 50% 50%,color-mix(in srgb,var(--c) 16%,transparent),transparent 75%),rgba(255,255,255,.02)}" +
    ".mn-art svg{display:block;width:100%;height:auto;color:var(--c);filter:drop-shadow(0 0 7px color-mix(in srgb,var(--c) 45%,transparent))}.mn-art svg *{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}" +
    ".mn-art .st{fill:currentColor;stroke:none;opacity:.35}.mn-art .fillc{fill:currentColor;stroke:none}.mn-art .ghost{stroke-dasharray:5 5}.mn-art .dash{stroke-dasharray:3 7;opacity:.65}.mn-art .mono{stroke:#8E96B5}.mn-art .red{stroke:#FF4D5E;fill:#FF4D5E;fill-opacity:.35}.mn-art .glowbox{fill:currentColor;fill-opacity:.12}" +
    ".mn-art figcaption{padding:.55rem 1rem .7rem;font:500 var(--t-xs)/1.3 var(--font-mono);color:var(--muted);text-transform:uppercase;letter-spacing:.1em;border-top:1px solid var(--line)}" +
    "@media(prefers-reduced-motion:no-preference){.mn-art .scan{animation:mnscan 3.2s ease-in-out infinite alternate}@keyframes mnscan{from{transform:translateX(-12px);opacity:.3}to{transform:translateX(12px);opacity:1}}.mn-art .pulse{animation:mnrun 4s linear infinite}@keyframes mnrun{to{transform:translateX(512px)}}.mn-art .pulse2{animation:mnpulse 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes mnpulse{50%{transform:scale(1.14)}}.mn-art .gear{animation:mnspin 14s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes mnspin{to{transform:rotate(360deg)}}.mn-art .blink{animation:mnblink 4.5s ease-in-out infinite}@keyframes mnblink{0%,100%{opacity:1}50%{opacity:.25}}}" +
    ".mn-scene{margin:0 0 .8rem;font-size:1.02rem;color:#c9cee6;max-width:40em}.mn-ask{min-height:0;margin-bottom:.6rem}" +
    ".mn-why{margin:0 0 1.2rem}.mn-why summary{display:inline-block;cursor:pointer;color:#c9cee6;font-size:.9rem;text-decoration:underline;text-underline-offset:4px;list-style:none}.mn-why summary::-webkit-details-marker{display:none}.mn-why summary:hover{color:var(--ink)}.mn-why p{margin:.6rem 0 0;padding:.7rem .9rem;border-left:3px solid var(--c);color:#b9bfda;font-size:.9rem;background:rgba(255,255,255,.03);border-radius:0 12px 12px 0}" +
    ".mn-opts{display:grid;gap:.55rem}.mn-opt{display:grid;grid-template-columns:auto 1fr;gap:.9rem;align-items:center;text-align:left;font:inherit;color:inherit;cursor:pointer;padding:.95rem 1.1rem;border-radius:16px;border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.018));backdrop-filter:blur(10px);transition:transform .2s,border-color .2s,box-shadow .2s,background .2s}" +
    ".mn-opt:hover{transform:translateX(4px);border-color:color-mix(in srgb,var(--c) 70%,transparent);box-shadow:0 8px 30px -14px var(--c)}.mn-opt.sel{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,rgba(255,255,255,.03));box-shadow:0 0 0 1px var(--c),0 10px 34px -14px var(--c)}" +
    ".mn-k{display:grid;place-items:center;width:1.9rem;height:1.9rem;border-radius:50%;border:1px solid color-mix(in srgb,var(--c) 60%,transparent);font:500 .8rem var(--font-mono);color:var(--c)}.mn-opt.sel .mn-k{background:var(--c);color:#05060c}.mn-ot{font-size:1rem;line-height:1.4}" +
    ".mn-answers{list-style:none;margin:.8rem 0 0;padding:0;display:grid;gap:.5rem}.mn-answers li{display:grid;grid-template-columns:auto 1fr auto;gap:.6rem;align-items:baseline;font-size:.88rem;color:#b9bfda}.mn-answers i{width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c)}.mn-answers b{color:var(--ink);font-weight:600;text-align:right}" +
    ".mn-e-fl img{width:100%;height:auto;display:block}.mn-results .res-flower{position:relative}.mn-fcv{position:absolute;left:-6%;top:-6%;width:112%;height:112%;pointer-events:none}.mn-cap{margin:.9rem 0 0;min-height:2.7em;font-size:.9rem;color:#aab1cf}.mn-cap b{font:800 1rem var(--font-display);margin-right:.5rem}.mn-cap em{font:500 .8rem var(--font-mono);font-style:normal;color:var(--muted)}" +
    "@media(max-width:820px){.mn-modes{grid-template-columns:1fr}.mn-entry{grid-template-columns:96px 1fr}.mn-axlist{grid-template-columns:1fr}.mn-e-t b{font-size:1.5rem}}";
  document.head.appendChild(css);
  if ($app) { new MutationObserver(inject).observe($app, { childList: true }); inject(); }

  window.NeoMind = { open: renderHome, engine: { score: score, match: match, titleFor: titleFor, encode: encode, decode: decode, buildOrder: buildOrder, leanText: leanText } };
})();
