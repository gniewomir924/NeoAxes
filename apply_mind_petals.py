#!/usr/bin/env python3
"""Make NeoMind draw the same petals as the political test.

Usage (from the repo root):  python3 apply_mind_petals.py [neoaxes-mind.js]

Only neoaxes-mind.js changes. neoaxes-bloom.js and the political test are not touched.
Every edit is anchored on text that must occur exactly once; if any anchor is missing the file is left as it was.
Prints the diff, then runs `node --check` on the result.
"""
import difflib, shutil, subprocess, sys

path = sys.argv[1] if len(sys.argv) > 1 else "neoaxes-mind.js"
src = open(path, encoding="utf-8").read()
if "mountFlower" in src:
    sys.exit("Already applied.")
out = src


def once(old, new, label):
    global out
    n = out.count(old)
    if n != 1:
        sys.exit("Anchor %r found %d times (need 1). Nothing written." % (label, n))
    out = out.replace(old, new)


# 1. the shared petal helpers, the live results flower and the intro image
PETALS = r'''/* ================= the same petals as the political test ================= */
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

  /* ================= screens ================= */'''
once("/* ================= screens ================= */", PETALS, "screens marker")

# 2. leaving the results screen stops the flower
once("function setScreen(s) { document.body.dataset.screen = s;",
     "function setScreen(s) { unmountFlower(); document.body.dataset.screen = s;", "setScreen")

# 3. intro card: the real petals instead of the flat SVG
once("""<span class="mn-e-fl">' + flowerSVG(demo()) + '</span>""",
     """<span class="mn-e-fl">' + entryFlower() + '</span>""", "entry flower")

# 4. results hero: sound button, axis caption, canvas host
once("""data-mind="card">Download flower card</button><button class="btn" data-mind="copysummary">""",
     """data-mind="card">Download flower card</button>' + (canHear() ? '<button class="btn" data-mind="hear">Hear your flower</button>' : "") + '<button class="btn" data-mind="copysummary">""",
     "action buttons")
once("""role="status"></p></div>' +""",
     """role="status"></p>' + (bloomOK() ? '<p class="mn-cap" id="mn-cap" aria-live="polite"></p>' : "") + "</div>" +""",
     "toast line")
once("""'<div class="res-flower">' + flowerSVG(res) + "</div></div>" +""",
     """'<div class="res-flower" id="mn-flower" role="img" aria-label="Your eight axes drawn as a flower, one petal per axis">' + (bloomOK() ? "" : flowerSVG(res)) + "</div></div>" +""",
     "flower host")
once("""because it rejects that split.</p></section></section>";""",
     """because it rejects that split.</p></section></section>";
    mountFlower(document.getElementById("mn-flower"), res);""", "end of results")

# 5. the share image: same layout and the same petals as the political card
CARD = r'''/* ================= share card (1080 x 1350 PNG) ================= */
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
  function card() {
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

  '''
A, B = "/* ================= share card (1080 x 1350 PNG) ================= */", "/* ================= events ================= */"
if out.count(A) != 1 or out.count(B) != 1:
    sys.exit("Card markers not found exactly once. Nothing written.")
i, j = out.index(A), out.index(B)
if i > j:
    sys.exit("Card markers in unexpected order. Nothing written.")
out = out[:i] + CARD + out[j:]

# 6. click handler and styles
once('else if (a === "card") card();', 'else if (a === "card") card();\n    else if (a === "hear") hear();', "click handler")
CSS = '''".mn-e-fl img{width:100%;height:auto;display:block}.mn-results .res-flower{position:relative}.mn-fcv{position:absolute;left:-6%;top:-6%;width:112%;height:112%;pointer-events:none}.mn-cap{margin:.9rem 0 0;min-height:2.7em;font-size:.9rem;color:#aab1cf}.mn-cap b{font:800 1rem var(--font-display);margin-right:.5rem}.mn-cap em{font:500 .8rem var(--font-mono);font-style:normal;color:var(--muted)}" +
    '''
once('"@media(max-width:820px){.mn-modes{grid-template-columns:1fr}', CSS + '"@media(max-width:820px){.mn-modes{grid-template-columns:1fr}', "css")

# write, show the diff, check the syntax
open(path, "w", encoding="utf-8").write(out)
diff = list(difflib.unified_diff(src.splitlines(), out.splitlines(), "a/" + path, "b/" + path, n=1, lineterm=""))
print("\n".join(diff))
add = sum(1 for l in diff if l.startswith("+") and not l.startswith("+++"))
rem = sum(1 for l in diff if l.startswith("-") and not l.startswith("---"))
print("\n%s: +%d -%d lines" % (path, add, rem))
if shutil.which("node"):
    r = subprocess.run(["node", "--check", path], capture_output=True, text=True)
    print("node --check:", "OK" if r.returncode == 0 else "FAILED\n" + r.stderr)
    sys.exit(r.returncode)
print("node not found: skipped the syntax check")
