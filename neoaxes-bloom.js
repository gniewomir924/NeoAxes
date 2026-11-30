/* NeoAxes bloom: the living flower (one petal per axis), pollen, hover labels, sound, share card and replay. */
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

  function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  addEventListener("resize", resize); resize();

  /** One petal per axis; its length shows where you sit between the two poles. */
  function drawFlower(c, cx, cy, R, vals, o) {
    o = o || {}; var n = vals.length, PI = Math.PI;
    c.save(); c.translate(cx, cy); c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    c.strokeStyle = "rgba(170,180,230,.16)"; c.lineWidth = 1;
    [0.33, 0.66, 1].forEach(function (k) { c.beginPath(); c.arc(0, 0, R * k, 0, PI * 2); c.stroke(); });
    for (var i = 0; i < n; i++) { var a = (-90 + i * 360 / n) * PI / 180 + (o.rot || 0); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.stroke(); }
    c.globalCompositeOperation = o.plain ? "source-over" : "lighter";
    for (var j = 0; j < n; j++) {
      var ang = (-90 + j * 360 / n) * PI / 180 + (o.rot || 0), v = vals[j], dim = o.dim && o.dim[j], p = (o.pulse && o.pulse[j]) || 0;
      var L = R * (0.2 + 0.8 * (v + 1) / 2) * (o.hot === j ? 1.045 : 1), w = L * 0.34, col = COL[j];
      c.save(); c.rotate(ang + PI / 2);
      var g = c.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, rgba(j, 0.02)); g.addColorStop(1, rgba(j, (dim ? 0.18 : 0.72) + 0.25 * p));
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w * 0.95, -L * 0.28, w * 0.75, -L * 0.78, 0, -L); c.bezierCurveTo(-w * 0.75, -L * 0.78, -w * 0.95, -L * 0.28, 0, 0);
      c.fillStyle = g; var hl = !o.plain && (p > 0.04 || o.hot === j || o.glow); if (hl) { c.shadowColor = col; c.shadowBlur = 12 + 34 * p + (o.hot === j ? 14 : 0); } c.fill(); c.shadowBlur = 0;
      c.strokeStyle = rgba(j, dim ? 0.3 : 0.92); c.lineWidth = o.lw || 1.3; c.stroke();
      c.beginPath(); c.moveTo(0, -L * 0.08); c.lineTo(0, -L * 0.86); c.strokeStyle = rgba(j, 0.28); c.lineWidth = 1; c.stroke();
      c.restore();
    }
    var cg = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.12); cg.addColorStop(0, "rgba(255,255,255,.95)"); cg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = cg; c.beginPath(); c.arc(0, 0, R * 0.12, 0, PI * 2); c.fill();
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
    if (scr === "intro") return mob ? { cx: W / 2, cy: H * 0.3, R: Math.min(W * 0.4, H * 0.2), a: 0.55 } : { cx: W * 0.74, cy: H * 0.5, R: Math.min(W * 0.3, H * 0.4), a: 1 };
    t = { cx: W / 2, cy: H * 0.46, R: Math.min(W, H) * 0.44, a: 0.15 }; return t;
  }
  function tipPos(i, p) { var L = p.R * (0.2 + 0.8 * (cur[i] + 1) / 2) * 1.02, an = -PI / 2 + i * TWO / NA; return { x: p.cx + Math.cos(an) * L, y: p.cy + Math.sin(an) * L }; }
  function spawn(i, p) {
    if (calm || parts.length > 160) return; var n = 10 + Math.floor(Math.random() * 6), ang = (-90 + i * 360 / NA) * Math.PI / 180, L = p.R * (0.2 + 0.8 * (cur[i] + 1) / 2);
    for (var k = 0; k < n; k++) { var a = ang + (Math.random() - 0.5) * 0.9, sp = 0.4 + Math.random() * 1.6; parts.push({ x: p.cx + Math.cos(ang) * L * 0.9, y: p.cy + Math.sin(ang) * L * 0.9, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, i: i, r: 1 + Math.random() * 2 }); }
  }
  function frame(now) {
    var t = now - T0; ctx.clearRect(0, 0, W, H);
    var target = place(); if (!pl) pl = { cx: target.cx, cy: target.cy, R: target.R, a: target.a };
    var k = calm ? 1 : 0.085; if (target.snap) { pl.cx = target.cx; pl.cy = target.cy; pl.R += (target.R - pl.R) * k; pl.a += (target.a - pl.a) * k; } else { pl.cx += (target.cx - pl.cx) * k; pl.cy += (target.cy - pl.cy) * k; pl.R += (target.R - pl.R) * k; pl.a += (target.a - pl.a) * k; }
    var lv = liveValues(t), kk = calm ? 1 : 0.07;
    for (var i = 0; i < NA; i++) { cur[i] += (lv.v[i] - cur[i]) * kk; pulse[i] *= 0.93; }
    if (st.last && st.last.t !== lastT) { lastT = st.last.t; var ai = -1; M.axes.forEach(function (a, x) { if (BY[st.last.id] && a.id === BY[st.last.id].axis) ai = x; }); if (ai >= 0 && st.last.v != null) { pulse[ai] = 1; spawn(ai, pl); } }
    /* soft glow behind the flower, tinted by the strongest axis */
    var big = 0; for (var g = 1; g < NA; g++) if (Math.abs(cur[g]) > Math.abs(cur[big])) big = g;
    var gl = ctx.createRadialGradient(pl.cx, pl.cy, 0, pl.cx, pl.cy, pl.R * 1.6); gl.addColorStop(0, rgba(big, 0.16 * pl.a)); gl.addColorStop(1, rgba(big, 0));
    ctx.fillStyle = gl; ctx.fillRect(pl.cx - pl.R * 1.6, pl.cy - pl.R * 1.6, pl.R * 3.2, pl.R * 3.2);
    var rot = calm || st.screen === "quiz" ? 0 : Math.sin(t * 0.0002) * 0.05 + ((mouse.x - pl.cx) / Math.max(W, 1)) * 0.06;
    drawFlower(ctx, pl.cx, pl.cy, pl.R, cur, { alpha: pl.a, pulse: pulse, dim: lv.dim, hot: hot, rot: rot });
    /* ambient pollen */
    if (!calm && parts.length < 60 && Math.random() < 0.18) { var a = Math.random() * 6.283, i2 = Math.floor(Math.random() * NA); parts.push({ x: pl.cx + Math.cos(a) * pl.R * Math.random(), y: pl.cy + Math.sin(a) * pl.R * Math.random(), vx: (Math.random() - 0.5) * 0.3, vy: -0.15 - Math.random() * 0.3, life: 0.7, i: i2, r: 0.8 + Math.random() * 1.4 }); }
    ctx.globalCompositeOperation = "lighter";
    for (var p = parts.length - 1; p >= 0; p--) { var q = parts[p]; q.x += q.vx; q.y += q.vy; q.vx *= 0.985; q.vy *= 0.985; q.life -= 0.012; if (q.life <= 0) { parts.splice(p, 1); continue; } ctx.fillStyle = rgba(q.i, q.life * 0.8 * Math.min(1, pl.a + 0.3)); ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over";
    /* hover label (only where the flower is the main thing on screen) */
    var live = st.screen === "intro" || st.screen === "results", h = -1;
    if (live) { var dx = mouse.x - pl.cx, dy = mouse.y - pl.cy, d = Math.hypot(dx, dy); if (d < pl.R * 1.15 && d > pl.R * 0.08) { var deg = Math.atan2(dy, dx) * 180 / Math.PI + 90; deg = (deg % 360 + 360) % 360; h = Math.round(deg / (360 / NA)) % NA; } }
    if (h !== hot) { hot = h; tip.classList.toggle("on", h >= 0); if (h >= 0) { var ax = M.axes[h], r = st.result && st.screen === "results" && st.result.axes[h].score !== null ? st.result.axes[h] : null; tip.style.setProperty("--c", COL[h]); tip.innerHTML = "<b>" + ax.name + "</b><span>" + ax.left + " ↔ " + ax.right + "</span>" + (r ? "<em>" + (r.score < 0 ? "You lean " + ax.left.toLowerCase() : "You lean " + ax.right.toLowerCase()) + " (" + (r.score > 0 ? "+" : "") + Math.round(r.score * 100) + ")</em>" : "<small>" + ax.blurb + "</small>"); } }
    if (h >= 0) { var an = (-90 + h * 360 / NA) * Math.PI / 180, Lp = pl.R * (0.2 + 0.8 * (cur[h] + 1) / 2) + 14, tx = Math.min(W - 250, Math.max(10, pl.cx + Math.cos(an) * Lp)), ty = Math.min(H - 130, Math.max(70, pl.cy + Math.sin(an) * Lp)); tip.style.transform = "translate(" + tx + "px," + ty + "px)"; }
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
    mouse.x = e.clientX; mouse.y = e.clientY; spot.style.setProperty("--mx", e.clientX + "px"); spot.style.setProperty("--my", e.clientY + "px");
    if (drag !== null && pl) { bendFrom(e); whatIf(); var now = performance.now(); if (now - lastNote > 140) { lastNote = now; note(drag, bend.v, 0.5); } }
  }, { passive: true });
  addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });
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
  function card(res, title, top, code) {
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
  window.NeoBloom = { hear: hear, replay: replay, stopReplay: stopReplay, card: card, drawFlower: drawFlower };
})();
