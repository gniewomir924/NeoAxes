/* NeoAxes bloom: a living, playable flower (one layered petal per axis). Pollen, sparks, sound, what-if bending, share card, replay.
   v3: particle swarm that reacts to the cursor, whole-flower drift + momentum, hold-to-attract vortex, present during the quiz.
   v2: bloom-in, parallax depth, petal wake physics, sector wedge + curved axis names, aura profile, radar comet, ripples, core burst, spin, cursor ribbon. */
(function () {
  "use strict";
  var N = window.__neoaxes; if (!N) return;
  var st = N.state, M = N.MODEL, S = N.S, ITEMS = N.ITEMS, BY = N.BY, NA = M.axes.length, TWO = Math.PI * 2, PI = Math.PI;
  var cv = document.getElementById("nx-bloom"), ctx = cv.getContext("2d"), tip = document.getElementById("nx-tip");
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cs = getComputedStyle(document.documentElement);
  var COL = M.axes.map(function (a) { return (cs.getPropertyValue("--c-" + a.id) || "#ffffff").trim(); });
  var RGB = COL.map(function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; });
  function rgba(i, a) { var c = RGB[i]; return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  var W = 0, H = 0, DPR = 1, T0 = performance.now();
  function zeros() { return M.axes.map(function () { return 0; }); }
  var cur = zeros(), vel = zeros(), pulse = zeros(), lean = zeros(), parts = [], sparks = [], flash = 0;
  var pl = null, mouse = { x: -999, y: -999 }, hot = -1, lastT = 0, replayAns = null, rep = null;
  var drag = null, bend = null, lastPt = { x: 0, y: 0, t: 0 }, lastNote = 0;
  /* v2 state: wake physics, hover easing, bloom-in, parallax, ripples, spin, cursor ribbon */
  var CORE = 0.1, names = M.axes.map(function (a) { return a.name; });
  var wob = zeros(), wobv = zeros(), hv = zeros(), grow = M.axes.map(function () { return 1; }), par = { x: 0, y: 0 };
  var trail = [], shocks = [], waves = [], pm = { x: -999, y: -999 };
  var spinAng = 0, spinV = 0, rotTot = 0, born = 0, lastScr = null, nextWave = 3600, coreWas = false;
  /* v3 state: the swarm, whole-flower motion, hold-to-attract */
  var SN = 0, sx, sy, svx, svy, shu, shv, sph, sup, skd, sax, nearIx = new Int16Array(72), geoOut = [], hold = null, orb = { x: -999, y: -999 };
  var fo = { x: 0, y: 0 }, fv = { x: 0, y: 0 }, pv = { x: 0, y: 0 };
  var QUIZ_A = 0.3, UI = "button,a,input,select,textarea,label,.nf,.panel";

  /* ---------- ambient layers: cursor spotlight, film grain, what-if card ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#nx-spot{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(480px circle at var(--mx,70%) var(--my,40%),rgba(150,160,255,.11),transparent 62%)}" +
    "#nx-grain{position:fixed;inset:-60px;z-index:6;pointer-events:none;opacity:.06;mix-blend-mode:overlay;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")}" +
    "@media(prefers-reduced-motion:no-preference){#nx-grain{animation:nxg 1s steps(5) infinite}@keyframes nxg{0%{transform:translate(0,0)}25%{transform:translate(-18px,12px)}50%{transform:translate(14px,-20px)}75%{transform:translate(-10px,-8px)}100%{transform:translate(0,0)}}}" +
    "#nx-whatif{position:fixed;z-index:7;left:50%;bottom:max(22px,env(safe-area-inset-bottom));transform:translate(-50%,16px);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;width:min(420px,90vw);padding:.8rem 1rem;border-radius:16px;border:1px solid var(--line);border-top:3px solid var(--c,#fff);background:rgba(8,10,22,.88);backdrop-filter:blur(14px);text-align:center}" +
    "#nx-whatif.on{opacity:1;transform:translate(-50%,0)}#nx-whatif b{display:block;font:800 1.05rem var(--font-display);color:var(--c,#fff)}#nx-whatif span{display:block;font-size:.85rem;margin-top:.25rem;color:var(--text,#eef0fa)}#nx-whatif small{display:block;margin-top:.2rem;font:500 .68rem var(--font-mono);color:var(--muted);letter-spacing:.06em}";
  document.head.appendChild(css);
  var spot = document.createElement("div"); spot.id = "nx-spot"; spot.setAttribute("aria-hidden", "true"); document.body.insertBefore(spot, document.body.firstChild);
  if (!calm) { var gr = document.createElement("div"); gr.id = "nx-grain"; gr.setAttribute("aria-hidden", "true"); document.body.appendChild(gr); }
  var wi = document.createElement("div"); wi.id = "nx-whatif"; wi.setAttribute("aria-hidden", "true"); document.body.appendChild(wi);

  function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  addEventListener("resize", resize); resize();

  /* ---------- the flower ---------- */
  function petal(c, L, w) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.2, -w * 1.1, L * 0.66, -w * 1.15, L, 0); c.bezierCurveTo(L * 0.66, w * 1.15, L * 0.2, w * 1.1, 0, 0); }
  function lg(c, L, col, a0, a1, a2) { var g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, rgba(col, a0)); g.addColorStop(0.55, rgba(col, a1)); g.addColorStop(1, rgba(col, a2)); return g; }
  function easeBack(u) { u = Math.max(0, Math.min(1, u)); var x = u - 1; return 1 + 2.70158 * x * x * x + 1.70158 * x * x; }
  function isLive() { return st.screen === "intro" || st.screen === "results"; }

  /** Text bent along the dial. Upper half reads clockwise, lower half counter-clockwise so it is never upside down. */
  function arcText(c, txt, ang, rad, size, col) {
    var bottom = Math.sin(ang) > 0.12, str = txt.toUpperCase(), gap = size * 0.18, ws = [], tot = 0, i;
    c.font = "500 " + size + "px 'DM Mono', monospace"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = col;
    for (i = 0; i < str.length; i++) { ws.push(c.measureText(str.charAt(i)).width + gap); tot += ws[i]; }
    var r = bottom ? rad + size * 0.8 : rad, span = tot / r, a = bottom ? ang + span / 2 : ang - span / 2;
    for (i = 0; i < str.length; i++) {
      var half = ws[i] / 2 / r * (bottom ? -1 : 1); a += half;
      c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.rotate(a + (bottom ? -PI / 2 : PI / 2)); c.fillText(str.charAt(i), 0, 0); c.restore();
      a += half;
    }
  }

  /** A soft glowing blob through the petal tips: the overall shape of your profile. */
  function aura(c, geo, n, rot, off) {
    var pts = geo.map(function (g) { return { x: Math.cos(g.ang) * g.L * 0.94, y: Math.sin(g.ang) * g.L * 0.94 }; });
    function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
    c.save(); c.translate(off.x, off.y);
    var m0 = mid(pts[n - 1], pts[0]); c.beginPath(); c.moveTo(m0.x, m0.y);
    for (var i = 0; i < n; i++) { var m1 = mid(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i].x, pts[i].y, m1.x, m1.y); }
    c.closePath(); c.fillStyle = "rgba(255,255,255,.035)"; c.fill();
    if (c.createConicGradient) { var cg = c.createConicGradient(-PI / 2 + rot, 0, 0); for (var j = 0; j <= n; j++) cg.addColorStop(j / n, rgba(j % n, 0.8)); c.strokeStyle = cg; } else c.strokeStyle = "rgba(255,255,255,.45)";
    c.lineWidth = 1.4; c.stroke(); c.restore();
  }

  /** Seven layers per petal; its length shows where you sit between the two poles. */
  function drawFlower(c, cx, cy, R, vals, o) {
    o = o || {}; var n = vals.length, t = o.t || 0, step = TWO / n, rot = o.rot || 0, pls = o.pulse || [], dim = o.dim || [], ln = o.lean || [], wb = o.wob || [], gr = o.grow || [], hvv = o.hv || null, par = o.par || { x: 0, y: 0 };
    c.save(); c.translate(cx, cy); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    /* dial: rings, spokes, tick crown */
    c.lineWidth = 1;
    [0.33, 0.66, 1].forEach(function (k) { c.strokeStyle = "rgba(170,180,230," + (k === 1 ? 0.22 : 0.1) + ")"; c.beginPath(); c.arc(0, 0, R * k, 0, TWO); c.stroke(); });
    c.strokeStyle = "rgba(170,180,230,.1)";
    for (var i = 0; i < n; i++) { var sa = -PI / 2 + i * step + rot; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(sa) * R, Math.sin(sa) * R); c.stroke(); }
    c.strokeStyle = "rgba(170,180,230,.2)";
    for (var s = 0; s < n * 6; s++) { var ta = -PI / 2 + s / (n * 6) * TWO + rot, r1 = R * (s % 6 === 0 ? 1.11 : 1.07); c.beginPath(); c.moveTo(Math.cos(ta) * R * 1.04, Math.sin(ta) * R * 1.04); c.lineTo(Math.cos(ta) * r1, Math.sin(ta) * r1); c.stroke(); }
    /* radar comet: circles the dial and takes the colour of the petal it passes */
    if (!o.plain && t && !calm) {
      var head = -PI / 2 + rot + t * 0.0006, sIdx = ((Math.round((head + PI / 2 - rot) / step) % n) + n) % n; c.lineWidth = 2.2;
      for (var sq = 0; sq < 26; sq++) { c.strokeStyle = rgba(sIdx, 0.55 * (1 - sq / 26)); c.beginPath(); c.arc(0, 0, R, head - (sq + 1) * 0.03, head - sq * 0.03); c.stroke(); }
      c.lineWidth = 1;
    }
    /* axis names bent along the dial: all on the intro, the hovered one elsewhere */
    if (!o.plain && o.names) for (var lb = 0; lb < n; lb++) {
      var lh = hvv ? hvv[lb] || 0 : 0, la = o.lblAll ? 0.34 + 0.66 * lh : lh; if (la < 0.04) continue;
      c.save(); c.globalAlpha *= Math.min(1, la); arcText(c, o.names[lb], -PI / 2 + lb * step + rot, R * 1.2, Math.max(10, Math.min(13, R * 0.045)), rgba(lb, 1)); c.restore();
    }
    c.globalCompositeOperation = o.plain ? "source-over" : "lighter";
    /* sector wedge under the hovered petal */
    if (!o.plain && hvv) for (var hw = 0; hw < n; hw++) {
      var hh = hvv[hw] || 0; if (hh < 0.02) continue;
      c.save(); c.rotate(-PI / 2 + hw * step + rot);
      var wg = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.12); wg.addColorStop(0, rgba(hw, 0)); wg.addColorStop(1, rgba(hw, 0.2 * hh));
      c.fillStyle = wg; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * 1.12, -step / 2, step / 2); c.closePath(); c.fill();
      c.strokeStyle = rgba(hw, 0.75 * hh); c.lineWidth = 2; c.setLineDash([2, 7]); c.lineDashOffset = -t * 0.02; c.beginPath(); c.arc(0, 0, R * 1.15, -step / 2, step / 2); c.stroke(); c.setLineDash([]);
      c.restore();
    }
    var geo = [];
    for (var j = 0; j < n; j++) {
      var v = vals[j], p = pls[j] || 0, hj = hvv ? hvv[j] || 0 : (o.hot === j ? 1 : 0), breathe = o.plain ? 0 : Math.sin(t * 0.0012 + j * 1.1) * 0.016;
      var L = R * (0.2 + 0.8 * (v + 1) / 2) * (1 + breathe) * (gr[j] == null ? 1 : gr[j]);
      var ang = -PI / 2 + j * step + rot + (ln[j] || 0) + (wb[j] || 0) + (o.plain ? 0 : Math.sin(t * 0.0009 + j * 1.3) * 0.022);
      geo.push({ L: L, w: L * 0.34, ang: ang });
    }
    if (o.geoOut) for (var gq = 0; gq < n; gq++) o.geoOut[gq] = geo[gq];
    /* back whorl: the wide, faint layer behind everything (drifts against the cursor for depth) */
    for (var b = 0; b < n; b++) { var gb = geo[b]; c.save(); c.translate(-par.x, -par.y); c.rotate(gb.ang); petal(c, gb.L * 0.88, gb.w * 1.4); c.fillStyle = lg(c, gb.L, b, 0.0, 0.07, dim[b] ? 0.03 : 0.14); c.fill(); c.restore(); }
    /* side petals */
    for (var sd = 0; sd < n; sd++) { var gs = geo[sd]; [-1, 1].forEach(function (sg) { c.save(); c.translate(-par.x * 0.45, -par.y * 0.45); c.rotate(gs.ang + sg * 0.38); petal(c, gs.L * 0.64, gs.w * 0.8); c.fillStyle = lg(c, gs.L * 0.64, sd, 0.0, 0.1, dim[sd] ? 0.05 : 0.26); c.fill(); c.strokeStyle = rgba(sd, dim[sd] ? 0.1 : 0.34); c.lineWidth = 0.8; c.stroke(); c.restore(); }); }
    if (!o.plain) aura(c, geo, n, rot, { x: -par.x * 0.2, y: -par.y * 0.2 });
    /* main petals */
    for (var m = 0; m < n; m++) {
      var g = geo[m], p2 = pls[m] || 0, d = dim[m], hl = !o.plain && (p2 > 0.04 || o.hot === m || o.glow);
      c.save(); c.rotate(g.ang);
      petal(c, g.L, g.w); c.fillStyle = lg(c, g.L, m, 0.03, d ? 0.1 : 0.36, d ? 0.2 : 0.78 + 0.2 * p2);
      if (hl) { c.shadowColor = COL[m]; c.shadowBlur = 14 + 34 * p2 + (o.hot === m ? 16 : 0); } c.fill(); c.shadowBlur = 0;
      c.strokeStyle = rgba(m, d ? 0.3 : 0.95); c.lineWidth = o.lw || 1.3; c.stroke();
      /* veins */
      c.lineWidth = 0.9; c.strokeStyle = rgba(m, d ? 0.12 : 0.34);
      c.beginPath(); c.moveTo(g.L * 0.06, 0); c.lineTo(g.L * 0.88, 0); c.stroke();
      [-1, 1].forEach(function (sg) { c.beginPath(); c.moveTo(g.L * 0.1, 0); c.quadraticCurveTo(g.L * 0.45, sg * g.w * 0.55, g.L * 0.8, sg * g.w * 0.3); c.stroke(); });
      if (!o.plain && !d) {
        /* tip glow */
        var tg = c.createRadialGradient(g.L, 0, 0, g.L, 0, R * (0.1 + 0.08 * p2)); tg.addColorStop(0, rgba(m, 0.7)); tg.addColorStop(1, rgba(m, 0)); c.fillStyle = tg; c.beginPath(); c.arc(g.L, 0, R * 0.18, 0, TWO); c.fill();
        /* a spark runs up each petal's midrib */
        if (t) { var u = (t * 0.00035 + m * 0.37) % 1, sx = g.L * u; c.fillStyle = "rgba(255,255,255," + (0.8 * Math.sin(PI * u)) + ")"; c.beginPath(); c.arc(sx, 0, 1.8 + 1.4 * p2, 0, TWO); c.fill(); }
      }
      c.restore();
    }
    /* core, light streak and orbiting stamens (the nearest layer: shifts with the cursor) */
    c.save(); c.translate(par.x * 0.6, par.y * 0.6);
    var cg = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.16); cg.addColorStop(0, "rgba(255,255,255,.98)"); cg.addColorStop(0.35, "rgba(255,255,255,.35)"); cg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = cg; c.beginPath(); c.arc(0, 0, R * 0.16, 0, TWO); c.fill();
    if (!o.plain) {
      var sg2 = c.createLinearGradient(-R * 0.9, 0, R * 0.9, 0); sg2.addColorStop(0, "rgba(255,255,255,0)"); sg2.addColorStop(0.5, "rgba(255,255,255," + (0.3 + 0.3 * (o.flash || 0)) + ")"); sg2.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = sg2; c.fillRect(-R * 0.9, -0.9, R * 1.8, 1.8);
    }
    if (!o.plain) for (var k = 0; k < 16; k++) { var sa2 = k / 16 * TWO + t * 0.00028 * (k % 2 ? 1 : -1), sr = R * (0.1 + 0.035 * Math.sin(t * 0.002 + k)); c.fillStyle = rgba(k % n, 0.85); c.beginPath(); c.arc(Math.cos(sa2) * sr, Math.sin(sa2) * sr, 1.5, 0, TWO); c.fill(); }
    c.restore();
    c.restore();
  }

  function liveValues(t) {
    var res = st.result, ans = replayAns || st.answers, out = [], dim = [];
    for (var i = 0; i < NA; i++) {
      var v = 0, d = false;
      if (st.screen === "results" && res && !replayAns) { v = res.axes[i].score; d = v === null; if (d) v = 0; }
      else if (st.screen === "intro" || (st.screen === "results" && !res)) v = calm ? 0.3 : Math.sin(t * 0.00045 + i * 1.7) * 0.4 + Math.sin(t * 0.00021 + i * 0.9) * 0.25;
      else { var s = 0, k = 0; for (var q = 0; q < ITEMS.length; q++) { var it = ITEMS[q]; if (it.axis !== M.axes[i].id) continue; var r = ans[it.id]; if (r == null) continue; s += S.itemSignal(it, r); k++; } v = k ? s / k : 0; }
      out.push(v); dim.push(d);
    }
    return { v: out, dim: dim };
  }
  function place() {
    var mob = W < 820, scr = st.screen;
    if (scr === "results") {
      var el = document.getElementById("res-flower");
      if (el) { var r = el.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: Math.min(r.width, r.height) / 2 * 0.86, a: 1, snap: true }; }
    }
    if (scr === "intro") return mob ? { cx: W / 2, cy: H * 0.3, R: Math.min(W * 0.4, H * 0.2), a: 0.6 } : { cx: W * 0.74, cy: H * 0.5, R: Math.min(W * 0.3, H * 0.4), a: 1 };
    return { cx: W / 2, cy: H * 0.46, R: Math.min(W, H) * 0.46, a: QUIZ_A };
  }
  /** Where petal i's tip really is on screen: rotation, spin, lean, sway and bloom-in included. */
  function tipPos(i, p) { var L = p.R * (0.2 + 0.8 * (cur[i] + 1) / 2) * 1.02 * grow[i], an = -PI / 2 + i * TWO / NA + rotTot + lean[i] + wob[i]; return { x: p.cx + Math.cos(an) * L, y: p.cy + Math.sin(an) * L }; }
  /** Which petal sits under a screen point (-1 for none or the core). */
  function pickAt(x, y) {
    if (!pl || !isLive()) return -1; var dx = x - pl.cx, dy = y - pl.cy, d = Math.hypot(dx, dy);
    if (d >= pl.R * 1.15 || d <= pl.R * CORE) return -1;
    var deg = (Math.atan2(dy, dx) - rotTot) * 180 / PI + 90; deg = (deg % 360 + 360) % 360; return Math.round(deg / (360 / NA)) % NA;
  }
  function spawn(i, p) {
    if (calm || parts.length > 200) return; var n = 12 + Math.floor(Math.random() * 8), ang = -PI / 2 + i * TWO / NA, tp = tipPos(i, p);
    for (var k = 0; k < n; k++) { var a = ang + (Math.random() - 0.5) * 1.1, sp = 0.5 + Math.random() * 2; parts.push({ x: tp.x, y: tp.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, i: i, r: 1 + Math.random() * 2.2 }); }
  }
  function launch(i) {
    if (calm) { pulse[i] = 1; return; }
    var from = Date.now() - lastPt.t < 500 ? { x: lastPt.x, y: lastPt.y } : { x: W / 2, y: H * 0.86 };
    sparks.push({ x0: from.x, y0: from.y, i: i, t0: performance.now(), dur: 520, k: Math.abs(((st.last && st.last.v) || 3) - 3) });
  }
  /** A pulse that travels petal to petal. mode 0 goes around the flower, mode 1 spreads out both ways from petal o. */
  function ripple(o, mode, p, gap, snd) {
    waves.push({ t0: performance.now() - T0, o: o, mode: mode, p: p, gap: gap, f: [] });
    if (snd && !calm && audio()) for (var i = 0; i < NA; i++) { if (i === o) continue; var cd = Math.min((i - o + NA) % NA, (o - i + NA) % NA); note(i, cur[i], 0.14, ac.currentTime + 0.03 + cd * gap / 1000); }
  }
  function shock(x, y, i, delay) { if (calm || !pl) return; shocks.push({ x: x, y: y, i: i, t0: performance.now() + (delay || 0), dur: 1000, max: pl.R * 1.5 }); }
  /** Click the core: the whole flower rings out, spins and showers pollen. */
  function burst() {
    if (!pl) return; flash = Math.min(1, flash + 0.7); ripple(0, 0, 1, 60, false);
    if (!calm) {
      blast(pl.cx, pl.cy, 9); spinV += (Math.random() < 0.5 ? -1 : 1) * 0.14; shock(pl.cx, pl.cy, -1, 0); shock(pl.cx, pl.cy, -1, 140);
      for (var b = 0; b < 36 && parts.length < 320; b++) { var a = b / 36 * TWO + Math.random() * 0.2, sp = 1 + Math.random() * 3.2; parts.push({ x: pl.cx, y: pl.cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, i: b % NA, r: 1 + Math.random() * 2 }); }
    }
    if (audio()) { var t0 = ac.currentTime + 0.03; for (var i = 0; i < NA; i++) note(i, cur[i], 0.7, t0 + i * 0.06); }
  }

  /* ---------- the swarm: a cloud of light that forms the flower, flows along its petals and reacts to everything ---------- */
  function swarmInit() {
    SN = calm ? 0 : (W < 820 ? 900 : 2200);
    sx = new Float32Array(SN); sy = new Float32Array(SN); svx = new Float32Array(SN); svy = new Float32Array(SN);
    shu = new Float32Array(SN); shv = new Float32Array(SN); sph = new Float32Array(SN); sup = new Float32Array(SN); skd = new Uint8Array(SN); sax = new Uint8Array(SN);
    var n0 = Math.floor(SN * 0.82), n1 = Math.floor(SN * 0.09);
    for (var i = 0; i < SN; i++) {
      shu[i] = Math.random(); shv[i] = Math.random() * 2 - 1; sup[i] = shu[i];
      if (i < n0) { skd[i] = 0; sph[i] = Math.random() * TWO; sax[i] = Math.min(NA - 1, Math.floor(i * NA / n0)); }
      else if (i < n0 + n1) { skd[i] = 1; sph[i] = (i - n0) / n1 * TWO; sax[i] = Math.floor(sph[i] / TWO * NA) % NA; }
      else { skd[i] = 2; sph[i] = (i - n0 - n1) / (SN - n0 - n1) * TWO; sax[i] = Math.floor(sph[i] / TWO * NA) % NA; }
      sx[i] = (pl ? pl.cx : W / 2) + (Math.random() - 0.5) * 8; sy[i] = (pl ? pl.cy : H / 2) + (Math.random() - 0.5) * 8;
    }
  }
  /** Radial shove: everything within reach flies outward, the flower itself is nudged away. */
  function blast(x, y, s) {
    if (!SN || !pl) return;
    for (var i = 0; i < SN; i++) {
      var dx = sx[i] - x, dy = sy[i] - y, d = Math.sqrt(dx * dx + dy * dy) + 1;
      if (d < 340) { var f = Math.pow(1 - d / 340, 1.4) * s; svx[i] += dx / d * f + (Math.random() - 0.5) * f * 0.3; svy[i] += dy / d * f + (Math.random() - 0.5) * f * 0.3; }
    }
    var fd = Math.hypot(pl.cx - x, pl.cy - y) + 1; if (false) { fv.x += (pl.cx - x) / fd * Math.min(3, s * 0.5); fv.y += (pl.cy - y) / fd * Math.min(3, s * 0.5); }
  }
  /** pa: how present the swarm is (full on the intro and results, softer behind the quiz). na: axis nearest the cursor. */
  function swarmStep(t, pa, na) {
    if (!sx) swarmInit(); if (!SN) return;
    var cx = pl.cx, cy = pl.cy, R = pl.R, hasM = mouse.x > -900, RAD = Math.max(130, Math.min(270, R * 0.72)), RAD2 = RAD * RAD, HR = RAD * 1.9, NR2 = RAD2 * 0.8, lastA = -1, nc = 0;
    ctx.lineCap = "round";
    for (var i = 0; i < SN; i++) {
      var kd = skd[i], a = sax[i], hx, hy, al, k0, damp, x = sx[i], y = sy[i], vx = svx[i], vy = svy[i];
      if (kd === 0) {
        /* sap: points flow up each petal from the core to the tip */
        var u = (shu[i] + t * 0.0001 * (0.6 + sph[i] * 0.12)) % 1, g = geoOut[a];
        if (g) { var hw = g.w * 1.05 * Math.sin(PI * Math.pow(u, 0.78)), al0 = u * g.L, ca = Math.cos(g.ang), sa = Math.sin(g.ang); hx = cx + ca * al0 - sa * shv[i] * hw; hy = cy + sa * al0 + ca * shv[i] * hw; } else { hx = cx; hy = cy; }
        if (u < sup[i]) { x = hx; y = hy; vx = 0; vy = 0; } sup[i] = u;
        al = Math.sin(PI * u); k0 = 0.045; damp = 0.88;
      } else {
        /* a rainbow ring around the dial and a loose drifting dust cloud */
        var ar = sph[i] + t * (kd === 1 ? 0.00012 : 0.00004) + (kd === 1 ? rotTot : 0), rr = kd === 1 ? R * (1.03 + 0.2 * shu[i]) : R * (0.25 + shu[i]);
        hx = cx + Math.cos(ar) * rr; hy = cy + Math.sin(ar) * rr;
        al = kd === 1 ? 0.7 : 0.4; k0 = kd === 1 ? 0.03 : 0.006; damp = kd === 1 ? 0.92 : 0.95;
      }
      if (hold) k0 *= 0.15;
      vx += (hx - x) * k0; vy += (hy - y) * k0;
      vx += Math.sin(y * 0.011 + t * 0.0006 + sph[i]) * 0.035; vy += Math.cos(x * 0.011 + t * 0.0005 + sph[i]) * 0.035;
      if (hasM) {
        var dx = x - mouse.x, dy = y - mouse.y, d2 = dx * dx + dy * dy;
        if (hold) {
          /* holding the mouse down: a vortex pulls the swarm in */
          var hd = Math.sqrt(d2) + 0.5; if (hd < HR) { var hf = (1 - hd / HR) * Math.min(1, hd / 24); vx += (-dx / hd * 2.6 - dy / hd * 1.4) * hf; vy += (-dy / hd * 2.6 + dx / hd * 1.4) * hf; }
        } else if (d2 < RAD2) {
          /* moving the cursor: particles are pushed away, dragged along and swirled */
          var d = Math.sqrt(d2) + 0.5, f = 1 - d / RAD; f *= f; vx += dx / d * f * 3.2 + pv.x * f * 0.12 - dy / d * f * 0.12; vy += dy / d * f * 3.2 + pv.y * f * 0.12 + dx / d * f * 0.12;
        }
      }
      vx *= damp; vy *= damp; var sp2 = vx * vx + vy * vy; if (sp2 > 256) { var sc = 16 / Math.sqrt(sp2); vx *= sc; vy *= sc; sp2 = 256; }
      x += vx; y += vy; sx[i] = x; sy[i] = y; svx[i] = vx; svy[i] = vy;
      var spd = Math.sqrt(sp2), pp = pulse[a], alpha = Math.min(1, (0.28 + spd * 0.16) * al * pa * (1 + pp * 0.9)), size = (kd === 0 ? 1.8 : 1) + Math.min(2.4, spd * 0.35) + pp * 1.2;
      if (alpha < 0.02) continue;
      if (a !== lastA) { ctx.fillStyle = COL[a]; ctx.strokeStyle = COL[a]; lastA = a; }
      ctx.globalAlpha = alpha;
      /* every 5th petal particle is a white sparkle so it reads against its own colour */
      if (kd === 0 && i % 5 === 0) { ctx.fillStyle = ctx.strokeStyle = "#ffffff"; ctx.globalAlpha = Math.min(1, al * pa * 1.2); size += 0.6; lastA = -1; }
      if (spd > 1.8) { ctx.lineWidth = size * 0.8; ctx.beginPath(); ctx.moveTo(x - vx * 2.5, y - vy * 2.5); ctx.lineTo(x, y); ctx.stroke(); } else ctx.fillRect(x - size / 2, y - size / 2, size, size);
      if (hasM && nc < 72 && (x - mouse.x) * (x - mouse.x) + (y - mouse.y) * (y - mouse.y) < NR2) nearIx[nc++] = i;
    }
    ctx.globalAlpha = 1;
    /* constellation: threads between neighbouring particles around the cursor */
    if (nc > 1) {
      ctx.lineWidth = 0.7; var drawn = 0;
      for (var p = 0; p < nc && drawn < 140; p++) for (var q = p + 1; q < nc && drawn < 140; q++) {
        var ia = nearIx[p], ib = nearIx[q], ex = sx[ia] - sx[ib], ey = sy[ia] - sy[ib], e2 = ex * ex + ey * ey;
        if (e2 < 1700) { ctx.strokeStyle = "rgba(215,222,255," + ((1 - Math.sqrt(e2) / 41) * 0.35 * pa).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(sx[ia], sy[ia]); ctx.lineTo(sx[ib], sy[ib]); ctx.stroke(); drawn++; }
      }
    }
    /* a light that follows the cursor with a little lag */
    if (hasM) {
      if (orb.x < -900) { orb.x = mouse.x; orb.y = mouse.y; } orb.x += (mouse.x - orb.x) * 0.28; orb.y += (mouse.y - orb.y) * 0.28;
      var orad = 20 + Math.min(26, Math.hypot(pv.x, pv.y) * 1.2) + (hold ? 14 + 6 * Math.sin(t * 0.02) : 0), og = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orad);
      og.addColorStop(0, rgba(na, hold ? 0.55 : 0.32)); og.addColorStop(1, rgba(na, 0)); ctx.fillStyle = og; ctx.fillRect(orb.x - orad, orb.y - orad, orad * 2, orad * 2);
    } else orb.x = -999;
  }

  /* ---------- frame ---------- */
  /* ---------- the test background: a few petals drifting down ---------- */
  var drift = [], lastFall = 0;
  function newPetal(top, ai) {
    var big = W < 820 ? 0.8 : 1;
    return { x: Math.random() * W, y: top ? -20 - Math.random() * 60 : Math.random() * H, s: (7 + Math.random() * 10) * big, v: 14 + Math.random() * 20, ph: Math.random() * TWO, sw: 14 + Math.random() * 26, sp: 0.35 + Math.random() * 0.5,
      rot: Math.random() * TWO, rv: (Math.random() - 0.5) * 0.9, c: ai == null ? Math.floor(Math.random() * NA) : ai, a: 0.24 + Math.random() * 0.22 };
  }
  function fall(t) {
    var dt = Math.min(0.05, Math.max(0, (t - lastFall) / 1000)); lastFall = t; if (calm) dt = 0;
    var want = W < 820 ? 12 : 24; while (drift.length < want) drift.push(newPetal(false));
    if (st.last && st.last.t !== lastT) { /* answering a question lets one more petal go, in that axis' colour */
      lastT = st.last.t; var ai = -1; M.axes.forEach(function (a, x) { if (BY[st.last.id] && a.id === BY[st.last.id].axis) ai = x; });
      if (ai >= 0 && !calm) { var np = newPetal(true, ai); np.a = 0.4; np.s *= 1.25; drift.push(np); }
    }
    if (drift.length > want + 6) drift.splice(0, drift.length - want - 6);
    for (var d = 0; d < drift.length; d++) {
      var q = drift[d]; q.y += q.v * dt; q.ph += q.sp * dt; q.rot += q.rv * dt;
      if (q.y > H + 30) { drift[d] = newPetal(true); q = drift[d]; if (drift.length > want) { drift.splice(d, 1); d--; continue; } }
      var px = q.x + Math.sin(q.ph) * q.sw;
      ctx.save(); ctx.translate(px, q.y); ctx.rotate(q.rot + Math.sin(q.ph * 1.3) * 0.5); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(q.ph * 0.8)));
      petal(ctx, q.s * 2.2, q.s * 0.5); var g = ctx.createLinearGradient(0, 0, q.s * 2.2, 0); g.addColorStop(0, rgba(q.c, q.a * 0.3)); g.addColorStop(1, rgba(q.c, q.a));
      ctx.fillStyle = g; ctx.fill(); ctx.restore();
    }
  }
  function frame(now) {
    var t = now - T0; ctx.clearRect(0, 0, W, H);
    if (st.screen === "quiz") { fall(t); lastScr = "quiz"; requestAnimationFrame(frame); return; } /* during the test there is no flower, only a few petals drifting down */
    var target = place();
    /* the whole flower moves: it drifts toward the cursor, is carried by its momentum and shoved by clicks, then springs home */
    var bdx = mouse.x - target.cx, bdy = mouse.y - target.cy, p2 = !calm && mouse.x > -900 ? Math.max(0, 1 - Math.hypot(bdx, bdy) / (target.R * 2.4)) : 0, lim = target.R * 0.25;
    fv.x = (fv.x + 0 - fo.x * 0.05) * 0.88; fv.y = (fv.y +  0 - fo.y * 0.05) * 0.88;
    fo.x = Math.max(-lim, Math.min(lim, fo.x + fv.x)); fo.y = Math.max(-lim, Math.min(lim, fo.y + fv.y));
    target.cx += bdx * 0.09 * p2 + fo.x; target.cy += bdy * 0.09 * p2 + fo.y; target.R *= 1 + 0.06 * p2;
    if (!pl) pl = { cx: target.cx, cy: target.cy, R: target.R, a: target.a };
    var k = calm ? 1 : 0.085;
    if (target.snap) { pl.cx = target.cx; pl.cy = target.cy; pl.R += (target.R - pl.R) * k; pl.a += (target.a - pl.a) * k; }
    else { pl.cx += (target.cx - pl.cx) * k; pl.cy += (target.cy - pl.cy) * k; pl.R += (target.R - pl.R) * k; pl.a += (target.a - pl.a) * k; }
    var live = isLive();
    /* bloom-in: petals unfurl one by one whenever the intro or the result opens */
    if (st.screen !== lastScr) { lastScr = st.screen; if (!calm && live) born = t; }
    for (var gi = 0; gi < NA; gi++) grow[gi] = calm ? 1 : easeBack((t - born - 120 - gi * 85) / 1100);
    var lv = liveValues(t); if (bend) lv.v[bend.i] = bend.v;
    for (var i = 0; i < NA; i++) {
      if (calm) cur[i] = lv.v[i]; else { vel[i] = (vel[i] + (lv.v[i] - cur[i]) * 0.045) * 0.84; cur[i] += vel[i]; }
      pulse[i] *= 0.93;
    }
    if (st.last && st.last.t !== lastT) { lastT = st.last.t; var ai = -1; M.axes.forEach(function (a, x) { if (BY[st.last.id] && a.id === BY[st.last.id].axis) ai = x; }); if (ai >= 0 && st.last.v != null) launch(ai); }
    flash *= 0.94;
    /* pointer geometry, velocity, spin */
    var dx0 = mouse.x - pl.cx, dy0 = mouse.y - pl.cy, md = Math.hypot(dx0, dy0), prox = !calm ? Math.max(0, 1 - md / (pl.R * 1.7)) : 0, ma = Math.atan2(dy0, dx0);
    var pvx = 0, pvy = 0; if (mouse.x > -900 && pm.x > -900) { pvx = mouse.x - pm.x; pvy = mouse.y - pm.y; } pm.x = mouse.x; pm.y = mouse.y;
    pv.x = pvx; pv.y = pvy;
    var angV = md > 8 ? (pvx * -Math.sin(ma) + pvy * Math.cos(ma)) / md : 0;
    if (calm) { spinAng = 0; spinV = 0; }
    else { var home = Math.round(spinAng / TWO) * TWO; spinV = (spinV + (home - spinAng) * 0.006) * 0.965; spinAng += spinV; if (Math.abs(spinV) < 0.0003 && Math.abs(home - spinAng) < 0.002) { spinAng -= home; spinV = 0; } }
    var rot = (calm || st.screen === "quiz" ? 0 : Math.sin(t * 0.0002) * 0.05) + spinAng; rotTot = rot;
    /* ripples travelling from petal to petal; an idle one now and then invites a touch */
    for (var wv = waves.length - 1; wv >= 0; wv--) {
      var wave = waves[wv], left = 0;
      for (var wj = 0; wj < NA; wj++) {
        if (wave.f[wj]) continue; left++;
        var dly = (wave.mode === 1 ? Math.min((wj - wave.o + NA) % NA, (wave.o - wj + NA) % NA) : (wj - wave.o + NA) % NA) * wave.gap;
        if (t - wave.t0 >= dly) { wave.f[wj] = 1; pulse[wj] = Math.max(pulse[wj], wave.p); left--; }
      }
      if (!left) waves.splice(wv, 1);
    }
    if (!calm && st.screen === "intro" && drag === null && prox < 0.25 && !waves.length && t > nextWave) { ripple(Math.floor(Math.random() * NA), 0, 0.55, 110, false); nextWave = t + 5200 + Math.random() * 3200; }
    /* aurora: three drifting colour pools from the strongest axes */
    var ord = cur.map(function (v, ix) { return [Math.abs(v), ix]; }).sort(function (x, y) { return y[0] - x[0]; });
    ctx.globalCompositeOperation = "lighter";
    for (var au = 0; au < 3; au++) {
      var ax0 = ord[au][1], ph = t * 0.00013 + au * 2.1, bx = pl.cx + Math.cos(ph) * pl.R * 1.1, by = pl.cy + Math.sin(ph * 1.3) * pl.R * 0.7, br = pl.R * (1.5 - au * 0.2);
      var ag = ctx.createRadialGradient(bx, by, 0, bx, by, br); ag.addColorStop(0, rgba(ax0, (0.13 - au * 0.03) * Math.min(1, pl.a + 0.2) + flash * 0.05)); ag.addColorStop(1, rgba(ax0, 0));
      ctx.fillStyle = ag; ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    ctx.globalCompositeOperation = "source-over";
    /* petals lean toward the cursor and sway in its wake */
    for (var l = 0; l < NA; l++) {
      var an = -PI / 2 + l * TWO / NA, df = ma - an - rotTot; df = Math.atan2(Math.sin(df), Math.cos(df)); lean[l] += (df * 0 * prox - lean[l]) * 0.12;
      var kick = !calm && md > pl.R * 0.25 && md < pl.R * 1.35 ? angV * Math.exp(-df * df / 0.35) * 0.9 : 0;
      wobv[l] = (wobv[l] - wob[l] * 0.06) * 0.9; wob[l] = Math.max(-0.4, Math.min(0.4, wob[l] + wobv[l]));
    }
    /* what is under the cursor: a petal, or the core */
    var h = -1; if (live) h = drag !== null ? drag : pickAt(mouse.x, mouse.y);
    var coreNow = live && drag === null && mouse.x > -900 && md < pl.R * CORE;
    for (var hi = 0; hi < NA; hi++) hv[hi] += ((h === hi ? 1 : 0) - hv[hi]) * (calm ? 1 : 0.2);
    var tpx = !calm && mouse.x > -900 ? Math.max(-1, Math.min(1, dx0 / (pl.R * 2))) : 0, tpy = !calm && mouse.x > -900 ? Math.max(-1, Math.min(1, dy0 / (pl.R * 2))) : 0;
    par.x += (tpx * 0 - par.x) * 0.08; par.y += (tpy *  0 - par.y) * 0.08;
    var nearAxis = ((Math.round((ma - rotTot + PI / 2) / (TWO / NA)) % NA) + NA) % NA;
    drawFlower(ctx, pl.cx, pl.cy, pl.R, cur, { alpha: Math.min(1, pl.a + flash * (st.screen === "quiz" ? 0.08 : 0.3)), pulse: pulse, dim: lv.dim, hot: h, hv: hv, rot: rot, lean: lean, wob: wob, grow: grow, par: par, names: live ? names : null, lblAll: st.screen === "intro" && pl.R >= 110, flash: flash, geoOut: geoOut, t: t });
    /* ambient pollen, drawn to the cursor when near */
    if (!calm && parts.length < 70 && Math.random() < 0.2) { var a = Math.random() * TWO, i2 = Math.floor(Math.random() * NA); parts.push({ x: pl.cx + Math.cos(a) * pl.R * Math.random(), y: pl.cy + Math.sin(a) * pl.R * Math.random(), vx: (Math.random() - 0.5) * 0.3, vy: -0.1 - Math.random() * 0.3, life: 0.8, i: i2, r: 0.8 + Math.random() * 1.4 }); }
    ctx.globalCompositeOperation = "lighter";
    swarmStep(t, Math.min(1, 0.35 + pl.a * 0.9), nearAxis);
    /* cursor ribbon: a fading comet tail tinted by the petal you are nearest to */
    if (!calm && mouse.x > -900 && md < pl.R * 2.2 && (!trail.length || Math.hypot(mouse.x - trail[trail.length - 1].x, mouse.y - trail[trail.length - 1].y) > 3)) trail.push({ x: mouse.x, y: mouse.y, c: nearAxis, l: 1 });
    for (var tq = trail.length - 1; tq >= 0; tq--) { var tr0 = trail[tq]; tr0.l -= 0.05; if (tr0.l <= 0) { trail.splice(tq, 1); continue; } ctx.fillStyle = rgba(tr0.c, tr0.l * 0.4); ctx.beginPath(); ctx.arc(tr0.x, tr0.y, 1 + 5 * tr0.l, 0, TWO); ctx.fill(); }
    /* shockwaves from clicks */
    for (var sk = shocks.length - 1; sk >= 0; sk--) {
      var sh = shocks[sk], su = (now - sh.t0) / sh.dur; if (su >= 1) { shocks.splice(sk, 1); continue; } if (su < 0) continue;
      var se = 1 - Math.pow(1 - su, 3); ctx.strokeStyle = sh.i >= 0 ? rgba(sh.i, (1 - su) * 0.6) : "rgba(220,226,255," + (1 - su) * 0.5 + ")"; ctx.lineWidth = 0.8 + 3 * (1 - su); ctx.beginPath(); ctx.arc(sh.x, sh.y, 6 + se * sh.max, 0, TWO); ctx.stroke();
    }
    /* the core breathes when you hover it */
    if (coreNow) { var cp = 0.5 + 0.5 * Math.sin(t * 0.008); ctx.strokeStyle = "rgba(235,238,255," + (0.18 + 0.3 * cp) + ")"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(pl.cx, pl.cy, pl.R * CORE * (0.8 + 0.3 * cp), 0, TWO); ctx.stroke(); }
    for (var p = parts.length - 1; p >= 0; p--) {
      var q = parts[p]; if (live && !calm) { var mx = mouse.x - q.x, my = mouse.y - q.y, mdist = Math.hypot(mx, my); if (mdist < 220 && mdist > 4) { q.vx += mx / mdist * 0.03; q.vy += my / mdist * 0.03; } }
      q.x += q.vx; q.y += q.vy; q.vx *= 0.985; q.vy *= 0.985; q.life -= 0.012; if (q.life <= 0) { parts.splice(p, 1); continue; }
      ctx.fillStyle = rgba(q.i, q.life * 0.8 * Math.min(1, pl.a + 0.3)); ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TWO); ctx.fill();
    }
    /* sparks: a comet flies from your answer to its petal */
    for (var sp = sparks.length - 1; sp >= 0; sp--) {
      var s = sparks[sp], u = (now - s.t0) / s.dur; if (u >= 1) { sparks.splice(sp, 1); pulse[s.i] = 1; flash = Math.min(1, flash + 0.6); spawn(s.i, pl); var lp = tipPos(s.i, pl); blast(lp.x, lp.y, 3 + (s.k || 0) * 1.2); shock(lp.x, lp.y, s.i, 0); ripple(s.i, 1, 0.45, 90, false); continue; }
      var e = u * u * (3 - 2 * u), tp = tipPos(s.i, pl), mxp = (s.x0 + tp.x) / 2 + (s.y0 - tp.y) * 0.18, myp = (s.y0 + tp.y) / 2 - Math.abs(s.x0 - tp.x) * 0.2;
      for (var tr = 0; tr < 7; tr++) {
        var uu = Math.max(0, e - tr * 0.035), x = (1 - uu) * (1 - uu) * s.x0 + 2 * (1 - uu) * uu * mxp + uu * uu * tp.x, y = (1 - uu) * (1 - uu) * s.y0 + 2 * (1 - uu) * uu * myp + uu * uu * tp.y;
        ctx.fillStyle = rgba(s.i, 0.9 - tr * 0.12); ctx.beginPath(); ctx.arc(x, y, 4.5 - tr * 0.5, 0, TWO); ctx.fill();
      }
    }
    /* bend handle: a live ring on the tip you are dragging, a dashed neutral line and the value */
    if (drag !== null && bend) {
      var hp = tipPos(drag, pl), pu = Math.sin(t * 0.012);
      ctx.strokeStyle = rgba(drag, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hp.x, hp.y, 11 + 2 * pu, 0, TWO); ctx.stroke();
      ctx.strokeStyle = rgba(drag, 0.35); ctx.beginPath(); ctx.arc(hp.x, hp.y, 20 + 4 * pu, 0, TWO); ctx.stroke();
      ctx.setLineDash([3, 6]); ctx.strokeStyle = "rgba(190,200,255,.28)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(pl.cx, pl.cy, pl.R * 0.6, 0, TWO); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "#ffffff"; ctx.font = "700 12px 'DM Mono', monospace"; ctx.textAlign = "left"; ctx.fillText((bend.v > 0 ? "+" : "") + Math.round(bend.v * 100), hp.x + 18, hp.y - 16);
    }
    ctx.globalCompositeOperation = "source-over";
    /* hover label (only where the flower is the main thing on screen) */
    if (h !== hot) { hot = h; tip.classList.toggle("on", h >= 0); document.documentElement.style.cursor = h >= 0 && !drag ? "pointer" : ""; if (h >= 0) { var ax = M.axes[h], r = st.result && st.screen === "results" && st.result.axes[h].score !== null ? st.result.axes[h] : null; tip.style.setProperty("--c", COL[h]); tip.innerHTML = "<b>" + ax.name + "</b><span>" + ax.left + " ↔ " + ax.right + "</span>" + (r ? "<em>" + (r.score < 0 ? "You lean " + ax.left.toLowerCase() : "You lean " + ax.right.toLowerCase()) + " (" + (r.score > 0 ? "+" : "") + Math.round(r.score * 100) + ")</em>" : "<small>" + ax.blurb + "</small>") + (st.screen === "results" ? "<small>Click to hear it. Drag to bend it.</small>" : "<small>Click to hear it.</small>"); } }
    if (coreNow !== coreWas) { coreWas = coreNow; if (coreNow) { tip.style.setProperty("--c", "#ffffff"); tip.innerHTML = "<b>The core</b><span>All eight axes at once</span><small>Click to play your whole flower and spin it.</small>"; tip.classList.add("on"); } else if (h < 0) tip.classList.remove("on"); document.documentElement.style.cursor = coreNow || h >= 0 ? "pointer" : ""; }
    if (h >= 0) { var an2 = -PI / 2 + h * TWO / NA + rotTot, Lp = pl.R * (0.2 + 0.8 * (cur[h] + 1) / 2) + 14, tx = Math.min(W - 250, Math.max(10, pl.cx + Math.cos(an2) * Lp)), ty = Math.min(H - 150, Math.max(70, pl.cy + Math.sin(an2) * Lp)); tip.style.transform = "translate(" + tx + "px," + ty + "px)"; }
    else if (coreNow) tip.style.transform = "translate(" + Math.min(W - 250, pl.cx + pl.R * 0.14) + "px," + Math.min(H - 150, pl.cy + pl.R * 0.14) + "px)";
    requestAnimationFrame(frame);
  }

  /* ---------- pointer: spotlight, play petals, bend them ---------- */
  var ORIG = null;
  function whatIf() {
    var res = st.result; if (!res || drag === null || !bend) { wi.classList.remove("on"); return; }
    ORIG = ORIG || S.match(M, res)[0];
    var fake = { axes: res.axes.map(function (a, i) { return i === drag ? Object.assign({}, a, { score: bend.v }) : a; }) }, top = S.match(M, fake)[0], ax = M.axes[drag];
    wi.style.setProperty("--c", COL[drag]);
    wi.innerHTML = "<b>What if you were more " + (bend.v < 0 ? ax.left : ax.right).toLowerCase() + "?</b><span>" + ax.name + " " + (bend.v > 0 ? "+" : "") + Math.round(bend.v * 100) + " &rarr; closest tradition: " + top.name + "</span><small>" + (top.id === ORIG.id ? "SAME AS YOUR RESULT" : "YOUR RESULT: " + ORIG.name.toUpperCase()) + "</small>";
    wi.classList.add("on");
  }
  function bendFrom(e) { var d = Math.hypot(e.clientX - pl.cx, e.clientY - pl.cy) / pl.R; bend = { i: drag, v: Math.max(-1, Math.min(1, (d - 0.2) / 0.8 * 2 - 1)) }; }
  addEventListener("pointermove", function (e) {
    if (hold && e.buttons === 0) release(); /* never leave the vortex stuck if a pointer-up was lost */
    mouse.x = e.clientX; mouse.y = e.clientY; spot.style.setProperty("--mx", e.clientX + "px"); spot.style.setProperty("--my", e.clientY + "px");
    if (drag !== null && pl) { bendFrom(e); whatIf(); var now = performance.now(); if (now - lastNote > 140) { lastNote = now; note(drag, bend.v, 0.5); } }
  }, { passive: true });
  addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
  addEventListener("mouseout", function (e) { if (!e.relatedTarget) mouse.x = mouse.y = -999; });
  addEventListener("pointerdown", function (e) {
    lastPt = { x: e.clientX, y: e.clientY, t: Date.now() };
    if (!pl || (e.target.closest && e.target.closest(UI))) return;
    mouse.x = e.clientX; mouse.y = e.clientY;
    var hh = pickAt(e.clientX, e.clientY);
    if (hh < 0) { if (isLive() && Math.hypot(e.clientX - pl.cx, e.clientY - pl.cy) <= pl.R * CORE) { burst(); return; } blast(e.clientX, e.clientY, 5); shock(e.clientX, e.clientY, -1, 0); hold = { t0: performance.now() }; return; }
    pulse[hh] = 1; spawn(hh, pl); flash = Math.min(1, flash + 0.4); note(hh, cur[hh], 1);
    blast(e.clientX, e.clientY, 3.5); shock(e.clientX, e.clientY, hh, 0); ripple(hh, 1, 0.5, 100, true);
    drag = hh; ORIG = null; bendFrom(e); whatIf();
  });
  /* the wheel spins the flower; it settles back to its home position */
  addEventListener("wheel", function (e) {
    if (calm || !pl || !isLive() || Math.hypot(e.clientX - pl.cx, e.clientY - pl.cy) > pl.R * 1.25) return;
    spinV += Math.max(-0.08, Math.min(0.08, e.deltaY * 0.0004));
  }, { passive: true });
  function release() { if (hold) { var secs = Math.min(1.5, (performance.now() - hold.t0) / 1000); blast(mouse.x, mouse.y, 4 + secs * 5); shock(mouse.x, mouse.y, -1, 0); hold = null; } if (drag === null) return; drag = null; bend = null; wi.classList.remove("on"); }
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  addEventListener("blur", release);
  requestAnimationFrame(frame);

  /* ---------- sound: each axis is one note; pitch and loudness follow your score ---------- */
  var ac = null, STEPS = [0, 2, 4, 7, 9, 12, 14, 16];
  function audio() { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = ac || new AC(); if (ac.state === "suspended") ac.resume(); return ac; }
  function note(i, s, gain, at) {
    if (!audio()) return; s = s == null ? 0 : s; var f = 196 * Math.pow(2, (STEPS[i % STEPS.length] + Math.round(s * 4)) / 12), t0 = at || ac.currentTime + 0.01, vol = (0.05 + 0.1 * (0.3 + Math.abs(s))) * (gain == null ? 1 : gain);
    [["sine", 1, 1], ["triangle", 2, 0.25]].forEach(function (w) {
      var o = ac.createOscillator(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
      o.type = w[0]; o.frequency.value = f * w[1]; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol * w[2], t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.3);
      o.connect(g); if (pan) { pan.pan.value = (i / (NA - 1)) * 2 - 1; g.connect(pan); pan.connect(ac.destination); } else g.connect(ac.destination);
      o.start(t0); o.stop(t0 + 1.4);
    });
  }
  function hear(res) {
    if (!res || !audio()) return; var now = ac.currentTime + 0.05;
    res.axes.forEach(function (a, i) {
      var t0 = now + i * 0.3; note(i, a.score, 1, t0);
      setTimeout(function () { pulse[i] = 1; flash = Math.min(1, flash + 0.3); spawn(i, pl || place()); }, (t0 - ac.currentTime) * 1000);
    });
  }

  /* ---------- replay: watch your answers build the flower ---------- */
  function stopReplay() { if (!rep) return; clearInterval(rep.h); replayAns = null; var o = document.getElementById("nx-replay"); if (o) o.remove(); rep = null; }
  function replay() {
    if (rep || !st.order.length) return; var o = document.createElement("div"); o.id = "nx-replay"; o.setAttribute("role", "status");
    o.innerHTML = '<p class="rp-n"></p><p class="rp-s"></p><p class="rp-a"></p><button class="btn ghost" type="button">Stop</button>'; document.body.appendChild(o);
    o.querySelector("button").addEventListener("click", stopReplay);
    var i = 0, total = st.order.length, gap = Math.max(40, Math.min(420, 12000 / total)); replayAns = {};
    var ST = ["Reject", "Doubt", "Torn", "Lean in", "Embrace"];
    rep = { h: setInterval(function () {
      if (i >= total) { stopReplay(); return; }
      var id = st.order[i++], r = st.answers[id], it = BY[id]; o.querySelector(".rp-n").textContent = i + " / " + total;
      o.querySelector(".rp-s").textContent = it.text; o.querySelector(".rp-a").textContent = r ? ST[r - 1] : "Skipped"; o.querySelector(".rp-a").style.color = COL[M.axes.findIndex(function (a) { return a.id === it.axis; })];
      if (r) { replayAns[id] = r; st.last = { id: id, v: r, t: Date.now() + i }; }
    }, gap) };
  }

  /* ---------- share card (1080 x 1350 PNG) ---------- */
  /* the original plain card, kept as a fallback if neoaxes-card.js is missing or fails */
  function legacyCard(res, title, top, code) {
    var c = document.createElement("canvas"); c.width = 1080; c.height = 1350; var x = c.getContext("2d");
    var bg = x.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, "#080a16"); bg.addColorStop(1, "#04050a"); x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
    var big = 0; res.axes.forEach(function (a, i) { if (a.score !== null && (res.axes[big].score === null || Math.abs(a.score) > Math.abs(res.axes[big].score))) big = i; });
    var gl = x.createRadialGradient(540, 470, 0, 540, 470, 560); gl.addColorStop(0, rgba(big, 0.22)); gl.addColorStop(1, rgba(big, 0)); x.fillStyle = gl; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#EEF0FA"; x.font = "800 40px Syne, system-ui, sans-serif"; x.textAlign = "left"; x.fillText("NeoAxes", 70, 100);
    x.fillStyle = "#8E96B5"; x.font = "500 22px 'DM Mono', monospace"; x.textAlign = "right"; x.fillText("AN EIGHT-AXIS POLITICAL TEST", 1010, 98);
    drawFlower(x, 540, 470, 330, res.axes.map(function (a) { return a.score == null ? 0 : a.score; }), { glow: true, dim: res.axes.map(function (a) { return a.score === null; }) });
    x.textAlign = "center"; x.fillStyle = "#EEF0FA"; var fs = 84; x.font = "800 " + fs + "px Syne, system-ui, sans-serif"; while (x.measureText(title).width > 940 && fs > 40) { fs -= 4; x.font = "800 " + fs + "px Syne, system-ui, sans-serif"; }
    x.fillText(title, 540, 905); x.fillStyle = "#8E96B5"; x.font = "500 28px 'Instrument Sans', system-ui, sans-serif"; x.fillText("Closest tradition: " + top.name + " · " + Math.round(top.closeness * 100) + "% match", 540, 955);
    res.axes.forEach(function (a, i) {
      var col = i % 2, row = Math.floor(i / 2), bx = 70 + col * 480, by = 1015 + row * 62, w = 410;
      x.textAlign = "left"; x.fillStyle = "#C9CEE6"; x.font = "600 22px 'Instrument Sans', system-ui, sans-serif"; x.fillText(M.axes[i].name, bx, by);
      x.fillStyle = "rgba(160,170,220,.18)"; x.fillRect(bx, by + 14, w, 4);
      if (a.score !== null) { x.fillStyle = COL[i]; x.shadowColor = COL[i]; x.shadowBlur = 14; x.beginPath(); x.arc(bx + (a.score + 1) / 2 * w, by + 16, 9, 0, 6.283); x.fill(); x.shadowBlur = 0; }
    });
    x.textAlign = "center"; x.fillStyle = "#8E96B5"; x.font = "500 20px 'DM Mono', monospace"; x.fillText(code, 540, 1300);
    c.toBlob(function (b) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = "neoaxes-bloom.png"; document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); }, "image/png");
  }
  /* the share card is drawn by neoaxes-card.js: named petals, closest tradition / figure / country, and a key to every axis */
  function card(res, title, top, code) {
    var NC = window.NeoCard; if (!NC) return legacyCard(res, title, top, code);
    try {
      var TR = window.TRAD || {}, P = window.NeoProfiles, ms = st.matches && st.matches.length ? st.matches : [top];
      var vals = res.axes.map(function (a) { return a.score === null ? 0 : a.score; }), dim = res.axes.map(function (a) { return a.score === null; });
      var bigOf = function (v) { var b = 0; v.forEach(function (z, i) { if (Math.abs(z) > Math.abs(v[b])) b = i; }); return b; };
      var gap = function (m) { var g = m.gaps && m.gaps[0], ax = g && M.axes.filter(function (a) { return a.id === g.axis; })[0]; return ax ? "Differs most: " + ax.name : ""; };
      var protoV = {}; M.prototypes.forEach(function (q) { protoV[q.id] = q.v; });
      var tr = TR[top.id] || {}, tv = protoV[top.id], tint = COL[tv ? bigOf(tv) : 0], tiles = [];
      tiles.push({ kind: "Closest tradition", name: top.name, note: (tr.m && tr.m[0]) || gap(top), pct: top.closeness, vec: tv, tint: tint });
      var NF = window.NeoFigures, fig = null;
      try { fig = NF ? NF.match(S, res)[0] : null; } catch (e) {}
      if (fig) {
        var cmp = NF.compare(res, fig.v);
        tiles.push({ kind: "Closest figure", name: fig.name, note: cmp.agree.length ? "Agree: " + cmp.agree[0] + " · Differ: " + cmp.differ[0] : gap(fig), pct: fig.closeness, initials: NC.initials(fig.name), tint: COL[bigOf(fig.v)] });
      } else if (tr.f && tr.f.length) tiles.push({ kind: "Closest figure", name: tr.f[0], note: "via " + top.name, initials: NC.initials(tr.f[0]), tint: tint });
      if (P && P.COUNTRIES) {
        var byId = {}; P.COUNTRIES.forEach(function (c) { byId[c.id] = c; });
        var ranked = S.match({ axes: M.axes, scoring: M.scoring, prototypes: P.COUNTRIES.map(function (c) { return { id: c.id, name: c.name, desc: "", v: c.v }; }) }, res);
        var now = ranked[0]; /* modern or historical */
        if (now) tiles.push({ kind: "Closest country", name: now.name, note: gap(now), pct: now.closeness, vec: byId[now.id].v, tint: COL[bigOf(byId[now.id].v)] });
      }
      var lead = -1; res.axes.forEach(function (a, i) { if (a.score !== null && (lead < 0 || Math.abs(a.score) > Math.abs(res.axes[lead].score))) lead = i; });
      var sub = ""; if (lead >= 0) { var rd = NC.reading(res.axes[lead].score, M.axes[lead].left, M.axes[lead].right); sub = "Strongest pull: " + M.axes[lead].name + " · " + rd.text + (rd.n ? " (" + rd.n + ")" : ""); }
      var spec = {
        brand: "NeoAxes", tag: "AN EIGHT-AXIS POLITICAL TEST", title: title, subtitle: sub, code: code,
        note: "A thinking tool, not a diagnosis. Figures and countries are loose reference points, not measured one by one.",
        tint: lead >= 0 ? COL[lead] : COL[0],
        axes: M.axes.map(function (ax, i) { return { name: ax.name, left: ax.left, right: ax.right, score: res.axes[i].score, color: COL[i] }; }),
        petalOrder: null,
        flower: function (x, cx, cy, R) { drawFlower(x, cx, cy, R, vals, { glow: true, dim: dim }); },
        mini: function (x, cx, cy, R, v) { drawFlower(x, cx, cy, R, v, {}); },
        tiles: tiles
      };
      NC.download(spec, "neoaxes-bloom.png").catch(function () { legacyCard(res, title, top, code); });
    } catch (e) { legacyCard(res, title, top, code); }
  }
  window.NeoBloom = { hear: hear, replay: replay, stopReplay: stopReplay, card: card, drawFlower: drawFlower };
})();
