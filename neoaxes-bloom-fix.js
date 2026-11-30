/* NeoAxes bloom repair.
   neoaxes-bloom.js reads a set of variables that were dropped when PR #4 was merged (nearAxis, rotTot, wob, geoOut,
   the swarm arrays, QUIZ_A, CORE ...). Its first frame threw a ReferenceError, so the animation stopped after one draw.
   Load this file BEFORE neoaxes-bloom.js. Remove it once those variables are declared inside neoaxes-bloom.js again. */
var QUIZ_A = 0.5, CORE = 0.16, rotTot = 0, spinV = 0, nearAxis = 0, coreNow = false,
  wob = [0, 0, 0, 0, 0, 0, 0, 0], waves = [], shocks = [], geoOut = [], fv = { x: 0, y: 0 }, pv = { x: 0, y: 0 }, orb = { x: -999, y: -999 },
  nearIx = new Int32Array(96), SN = 0, sx, sy, svx, svy, shu, shv, sph, sup, skd, sax;

/* The bloom's own state variables. If neoaxes-bloom.js declares them itself, those declarations win and these are never used.
   They are here because a revert removed some of them (lastScr, hold) and the first frame crashed. */
var lastScr = null, hold = null, born = null, openF = 0.5, flash = 0, lastT = 0, lastNote = 0, hot = -1, linkHot = -1, hoverTrad = null,
  drag = null, bend = null, rep = null, replayAns = null, pl = null, docked = false, snd = false, droneNodes = null, modeEl = null, overUI = false,
  rx = -99, ry = -99, ringKey = "", lastPt = { x: 0, y: 0, t: 0 }, mouse = { x: -999, y: -999 }, parts = [], sparks = [], ripples = [], trail = [],
  cur = [0, 0, 0, 0, 0, 0, 0, 0], vel = [0, 0, 0, 0, 0, 0, 0, 0], pulse = [0, 0, 0, 0, 0, 0, 0, 0], lean = [0, 0, 0, 0, 0, 0, 0, 0], grow = [1, 1, 1, 1, 1, 1, 1, 1],
  ghost = { v: [0, 0, 0, 0, 0, 0, 0, 0], skip: [0, 0, 0, 0, 0, 0, 0, 0], a: 0, name: "" };

(function () {
  var N = window.__neoaxes; if (!N) return;
  var st = N.state, M = N.MODEL, S = N.S, ITEMS = N.ITEMS, NA = M.axes.length, PI = Math.PI, TWO = PI * 2, step = TWO / NA;
  var calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var T0 = performance.now(), born = null, openF = 0.5, Rs = 0, cur = [], vel = [], lean = [], mouse = { x: -999, y: -999 };
  for (var z = 0; z < NA; z++) { cur.push(0); vel.push(0); lean.push(0); wob[z] = 0; }

  addEventListener("pointermove", function (e) {
    if (mouse.x > -900) { pv.x = pv.x * 0.6 + (e.clientX - mouse.x) * 0.4; pv.y = pv.y * 0.6 + (e.clientY - mouse.y) * 0.4; }
    mouse.x = e.clientX; mouse.y = e.clientY;
  }, { passive: true });
  addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
  addEventListener("mouseout", function (e) { if (!e.relatedTarget) mouse.x = mouse.y = -999; });

  function place() {
    var W = innerWidth, H = innerHeight, mob = W < 820;
    if (st.screen === "results") {
      var el = document.getElementById("res-flower");
      if (el) { var r = el.getBoundingClientRect(); if (r.bottom < 150) return { cx: W - 62, cy: 78, R: 44 }; return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: Math.min(r.width, r.height) / 2 * 0.86 }; }
    }
    if (st.screen === "intro") return mob ? { cx: W / 2, cy: H * 0.3, R: Math.min(W * 0.4, H * 0.2) } : { cx: W * 0.74, cy: H * 0.5, R: Math.min(W * 0.3, H * 0.4) };
    return { cx: W / 2, cy: H * 0.46, R: Math.min(W, H) * 0.46 };
  }
  function live(t) {
    var out = [];
    for (var i = 0; i < NA; i++) {
      var v = 0;
      if (st.screen === "results" && st.result) { v = st.result.axes[i].score; if (v === null) v = 0; }
      else if (st.screen === "intro" || st.screen === "results") v = calm ? 0.3 : Math.sin(t * 0.00045 + i * 1.7) * 0.4 + Math.sin(t * 0.00021 + i * 0.9) * 0.25;
      else {
        var s = 0, k = 0;
        for (var q = 0; q < ITEMS.length; q++) { var it = ITEMS[q]; if (it.axis !== M.axes[i].id) continue; var r = st.answers[it.id]; if (r == null) continue; s += S.itemSignal(it, r); k++; }
        v = k ? s / k : 0;
      }
      out.push(v);
    }
    return out;
  }
  function loop(now) {
    var t = now - T0, W = innerWidth, p = place(), c = window.NeoBloom && window.NeoBloom.center ? window.NeoBloom.center() : { x: p.cx, y: p.cy };
    if (born === null) born = now; if (!Rs) Rs = p.R; Rs += (p.R - Rs) * 0.085;
    var lv = live(t), isLive = st.screen === "intro" || st.screen === "results", quiz = st.screen === "quiz";
    openF += ((quiz && st.order.length ? 0.5 + 0.5 * (st.idx / st.order.length) : 1) - openF) * 0.04;
    var hasM = mouse.x > -900, dx = mouse.x - c.x, dy = mouse.y - c.y, md = Math.hypot(dx, dy), ma = Math.atan2(dy, dx), prox = isLive && !calm ? Math.max(0, 1 - md / (Rs * 1.7)) : 0;
    rotTot = calm || quiz ? 0 : Math.sin(t * 0.0002) * 0.05 + ((mouse.x - c.x) / Math.max(W, 1)) * 0.06;
    for (var i = 0; i < NA; i++) {
      if (calm) cur[i] = lv[i]; else { vel[i] = (vel[i] + (lv[i] - cur[i]) * 0.045) * 0.84; cur[i] += vel[i]; }
      var an = -PI / 2 + i * step, df = ma - an; df = Math.atan2(Math.sin(df), Math.cos(df)); lean[i] += (df * 0.22 * prox - lean[i]) * 0.12;
      wob[i] = calm ? 0 : Math.sin(t * 0.0009 + i * 1.3) * 0.022;
      var u0 = Math.max(0, Math.min(1, (now - born - i * 110) / 1500)), gr = (calm ? 1 : 1 + 2.70158 * Math.pow(u0 - 1, 3) + 1.70158 * Math.pow(u0 - 1, 2)) * openF;
      var L = Rs * (0.2 + 0.8 * (cur[i] + 1) / 2) * (1 + (calm ? 0 : Math.sin(t * 0.0012 + i * 1.1) * 0.016)) * gr;
      geoOut[i] = { L: L, w: L * 0.34, ang: an + rotTot + lean[i] + wob[i] };
    }
    if (hasM) nearAxis = Math.round((((ma + PI / 2) % TWO + TWO) % TWO) / step) % NA;
    coreNow = hasM && isLive && md < Rs * CORE;
    pv.x *= 0.9; pv.y *= 0.9; fv.x *= 0.9; fv.y *= 0.9; spinV *= 0.9;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
