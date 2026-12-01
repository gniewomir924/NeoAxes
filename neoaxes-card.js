/* NeoAxes card: the shared 1080 x 1350 share image used by the political test and by NeoMind.
   Both tests build a plain "spec" and call NeoCard.download(spec, filename). The card shows the flower with each petal named,
   a closest-match row (tradition or school, figure, country or runner-up), and a key that spells out what every axis measures,
   with both poles named and the reading marked on a track. Figures get their portrait in a round medallion (monogram if there is none), countries their flag, and
   every profile gets a little flower generated from its numbers.

   spec = {
     brand, tag, title, subtitle, code, note,              // strings
     tint,                                                  // hex colour for the glow, usually the strongest axis
     axes:  [{ name, left, right, adjLeft?, adjRight?, score, color }],          // score -1..+1 or null; in the order shown in the key
     petalOrder: [axisIndex per petal] | null,              // when the flower orders its petals differently from the key
     flower(ctx, cx, cy, R),                                // draws the big flower
     mini(ctx, cx, cy, R, vec),                             // draws a small profile flower
     tiles: [{ kind, name, note, pct, vec, tint, initials }]
   } */
(function () {
  "use strict";
  var W = 1080, H = 1350, TWO = Math.PI * 2;
  var INK = "#EEF0FA", SOFT = "#C9CEE6", MUTED = "#8E96B5";
  var DISPLAY = "Syne, 'Arial Black', system-ui, sans-serif", BODY = "'Instrument Sans', system-ui, sans-serif", MONO = "'DM Mono', ui-monospace, Menlo, monospace";

  /* ---------- small helpers ---------- */
  function rgba(hex, a) {
    var h = String(hex || "#ffffff").trim(), r, g, b, m;
    if (h.charAt(0) === "#") {
      if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
      r = parseInt(h.slice(1, 3), 16); g = parseInt(h.slice(3, 5), 16); b = parseInt(h.slice(5, 7), 16);
    } else if ((m = h.match(/\d+(\.\d+)?/g)) && m.length >= 3) { r = +m[0]; g = +m[1]; b = +m[2]; }
    else { r = g = b = 255; }
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }
  function rr(x, X, Y, w, h, r) {
    x.beginPath(); x.moveTo(X + r, Y); x.lineTo(X + w - r, Y); x.arcTo(X + w, Y, X + w, Y + r, r); x.lineTo(X + w, Y + h - r); x.arcTo(X + w, Y + h, X + w - r, Y + h, r);
    x.lineTo(X + r, Y + h); x.arcTo(X, Y + h, X, Y + h - r, r); x.lineTo(X, Y + r); x.arcTo(X, Y, X + r, Y, r); x.closePath();
  }
  function spaced(x, px) { if ("letterSpacing" in x) x.letterSpacing = px + "px"; }
  /** Largest size from `start` down to `min` at which the text fits in maxW; ellipsises if even the smallest does not.
      Returns { t: text to draw, f: the font it was measured with }. */
  function fit(x, text, mk, start, min, maxW, track) {
    var s = start; x.font = mk(s); spaced(x, track || 0);
    while (x.measureText(text).width > maxW && s > min) { s -= 0.5; x.font = mk(s); }
    var t = text;
    if (x.measureText(t).width > maxW) { while (t.length > 1 && x.measureText(t + "…").width > maxW) t = t.slice(0, -1); t = t.replace(/\s+$/, "") + "…"; }
    spaced(x, 0); return { t: t, f: mk(s) };
  }
  function put(x, text, X, Y, font, color, align, track) {
    x.font = font; x.fillStyle = color; x.textAlign = align || "left"; spaced(x, track || 0); x.fillText(text, X, Y); spaced(x, 0);
  }
  function strongestOf(list) { var b = -1; list.forEach(function (v, i) { if (v !== null && v !== undefined && (b < 0 || Math.abs(v) > Math.abs(list[b]))) b = i; }); return b; }
  function initials(name) {
    var p = String(name).replace(/\([^)]*\)/g, "").replace(/\./g, "").split(/\s+/).filter(Boolean);
    return p.length > 1 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : (p[0] || "?").slice(0, 2).toUpperCase();
  }
  /** "Strongly Progressive", "Leaning Traditional", "Balanced". */
  function lower(t) { return String(t).charAt(0).toLowerCase() + String(t).slice(1); }
  function reading(score, left, right) {
    if (score === null || score === undefined) return { text: "No reading", n: null, side: 0 };
    var a = Math.abs(score), n = Math.round(a * 100);
    if (a < 0.12) return { text: "Balanced", n: n, side: 0 };
    return { text: (a < 0.35 ? "Leaning " : a < 0.65 ? "Clearly " : "Strongly ") + lower(score < 0 ? left : right), n: n, side: score < 0 ? -1 : 1 };
  }
  function axisReading(a) { return reading(a.score, a.adjLeft || a.left, a.adjRight || a.right); }

  /* portraits: the same files and focus points as the on-screen lists; any that fail to load fall back to the monogram */
  function slugOf(name) {
    var f = window.NeoFigSlug; return f ? f(String(name).replace(/\s*\([^)]*\)\s*$/, "")) : String(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function loadPortrait(t) {
    var s = slugOf(t.name), fr = window.NeoPhotoFraming || { SKIP: {}, FOCUS: {} };
    if (fr.SKIP[s]) return Promise.resolve();
    var urls = ["figures/thumbs/" + s + ".jpg", "figures/" + s + ".jpg"];
    return urls.reduce(function (p, u) {
      return p.then(function (ok) { if (ok) return ok; return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = u; }); });
    }, Promise.resolve(null)).then(function (im) { if (im) { t._img = im; t._slug = s; } });
  }
  function loadFlag(t) {
    var urls = window.NeoFlagFiles && window.NeoFlagFiles(t.name); if (!urls) return Promise.resolve();
    return urls.reduce(function (p, u) {
      return p.then(function (ok) { if (ok) return ok; return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = u; }); });
    }, Promise.resolve(null)).then(function (im) { if (im) t._flag = im; });
  }
  function photo(x, im, slug, cx, cy, r) {
    var fr = (window.NeoPhotoFraming || { FOCUS: {} }).FOCUS[slug], f = (fr || "50% 18%").split(/\s+/), fx = parseFloat(f[0]) / 100, fy = parseFloat(f[1]) / 100;
    var sc = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc;
    var dx = cx - r - (w - 2 * r) * fx, dy = cy - r - (h - 2 * r) * fy;
    x.save(); x.beginPath(); x.arc(cx, cy, r, 0, TWO); x.clip(); x.drawImage(im, dx, dy, w, h); x.restore();
  }

  /* ---------- drawing ---------- */
  function background(x, spec, tint, tint2) {
    var bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#080a16"); bg.addColorStop(1, "#04050a"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    var g = x.createRadialGradient(540, 400, 0, 540, 400, 560); g.addColorStop(0, rgba(tint, 0.26)); g.addColorStop(1, rgba(tint, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    var g2 = x.createRadialGradient(980, 1230, 0, 980, 1230, 480); g2.addColorStop(0, rgba(tint2, 0.12)); g2.addColorStop(1, rgba(tint2, 0)); x.fillStyle = g2; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(170,180,230,.14)"; x.lineWidth = 1.5; rr(x, 28, 28, W - 56, H - 56, 34); x.stroke();
  }
  function header(x, spec) {
    put(x, spec.brand, 64, 88, "800 38px " + DISPLAY, INK, "left", -1);
    put(x, spec.tag, 1016, 86, "500 15px " + MONO, MUTED, "right", 2.4);
    x.fillStyle = "rgba(170,180,230,.14)"; x.fillRect(64, 112, 952, 1);
    spec.axes.forEach(function (a, i) { x.fillStyle = a.color; x.fillRect(64 + i * 24, 110, 20, 4); });
  }
  function dial(x, cx, cy, R, n) {
    x.save(); x.strokeStyle = "rgba(170,180,230,.13)"; x.lineWidth = 1.2;
    [0.33, 0.66, 1].forEach(function (f) { x.beginPath(); x.arc(cx, cy, R * f, 0, TWO); x.stroke(); });
    x.beginPath(); x.arc(cx, cy, R + 16, 0, TWO); x.stroke();
    for (var t = 0; t < 72; t++) { var a = t / 72 * TWO, long = t % 9 === 0, r0 = R + 16, r1 = R + (long ? 26 : 21); x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke(); }
    for (var k = 0; k < n; k++) { var an = -Math.PI / 2 + k * TWO / n; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * (R + 16), cy + Math.sin(an) * (R + 16)); x.stroke(); }
    x.restore();
  }
  /** Names every petal where it points, with the reading in the axis colour. */
  function petalLabels(x, spec, cx, cy, R) {
    var n = spec.axes.length, order = spec.petalOrder || spec.axes.map(function (_, i) { return i; });
    for (var k = 0; k < n; k++) {
      var ax = spec.axes[order[k]], ang = -Math.PI / 2 + k * TWO / n, c = Math.cos(ang), s = Math.sin(ang), r = R + 40;
      var px = cx + c * r, py = cy + s * r, align = c > 0.35 ? "left" : c < -0.35 ? "right" : "center";
      var y1 = s < -0.35 ? py - 22 : s > 0.35 ? py + 16 : py - 3, y2 = y1 + 22;
      var maxW = align === "left" ? 1016 - px : align === "right" ? px - 64 : 330;
      var rd = axisReading(ax), line2 = rd.n === null ? rd.text : rd.text + (rd.side ? "  " + rd.n : "");
      var nm = fit(x, ax.name.toUpperCase(), function (z) { return "600 " + z + "px " + MONO; }, 15, 11, maxW, 2);
      put(x, nm.t, px, y1, nm.f, SOFT, align, 2);
      var t2 = fit(x, line2, function (z) { return "600 " + z + "px " + BODY; }, 19, 13, maxW);
      put(x, t2.t, px, y2, t2.f, rd.n === null ? MUTED : ax.color, align, 0);
    }
  }
  function title(x, spec) {
    var t = fit(x, spec.title, function (z) { return "800 " + z + "px " + DISPLAY; }, 70, 38, 940, -1.5);
    put(x, t.t, 540, 738, t.f, INK, "center", -1.5);
    if (spec.subtitle) { var sub = fit(x, spec.subtitle, function (z) { return "500 " + z + "px " + BODY; }, 24, 16, 920); put(x, sub.t, 540, 776, sub.f, MUTED, "center", 0); }
  }
  function tiles(x, spec) {
    var list = (spec.tiles || []).filter(Boolean).slice(0, 3), n = list.length; if (!n) return;
    var gap = 20, w = (952 - gap * (n - 1)) / n, y = 804, h = 150;
    list.forEach(function (t, i) {
      var X = 64 + i * (w + gap), tint = t.tint || spec.tint;
      var pg = x.createLinearGradient(X, y, X, y + h); pg.addColorStop(0, "rgba(255,255,255,.07)"); pg.addColorStop(1, "rgba(255,255,255,.02)");
      x.fillStyle = pg; rr(x, X, y, w, h, 20); x.fill();
      x.strokeStyle = rgba(tint, 0.38); x.lineWidth = 1.5; rr(x, X, y, w, h, 20); x.stroke();
      x.save(); rr(x, X, y, w, h, 20); x.clip(); x.fillStyle = tint; x.fillRect(X, y, w, 4); x.restore();
      put(x, t.kind.toUpperCase(), X + 20, y + 32, "500 12.5px " + MONO, MUTED, "left", 1.8);
      var vx = X + w - 48, vy = y + 46;
      if (t._flag) {
        var fw = 68, fh = 46, fx0 = vx - fw / 2, fy0 = vy - fh / 2, k = Math.min(fw / t._flag.naturalWidth, fh / t._flag.naturalHeight), dw = t._flag.naturalWidth * k, dh = t._flag.naturalHeight * k;
        x.save(); rr(x, fx0, fy0, fw, fh, 9); x.clip(); x.fillStyle = "rgba(255,255,255,.06)"; x.fillRect(fx0, fy0, fw, fh); x.drawImage(t._flag, vx - dw / 2, vy - dh / 2, dw, dh); x.restore();
        x.strokeStyle = rgba(tint, 0.9); x.lineWidth = 2; rr(x, fx0, fy0, fw, fh, 9); x.stroke();
      }
      else if (t.vec && spec.mini) { x.save(); spec.mini(x, vx, vy, 30, t.vec); x.restore(); }
      else if (t.initials) {
        var mg = x.createRadialGradient(vx - 8, vy - 10, 2, vx, vy, 34); mg.addColorStop(0, rgba(tint, 0.55)); mg.addColorStop(1, rgba(tint, 0.12));
        x.fillStyle = mg; x.beginPath(); x.arc(vx, vy, 29, 0, TWO); x.fill(); x.strokeStyle = rgba(tint, 0.9); x.lineWidth = 2; x.stroke();
        if (t._img) photo(x, t._img, t._slug, vx, vy, 29); else put(x, t.initials, vx, vy + 9, "800 24px " + DISPLAY, INK, "center", 0);
        if (t._img) { x.strokeStyle = rgba(tint, 0.9); x.lineWidth = 2; x.beginPath(); x.arc(vx, vy, 29, 0, TWO); x.stroke(); }
      }
      var tw = w - 40, name = fit(x, t.name, function (z) { return "800 " + z + "px " + DISPLAY; }, 27, 17, tw, -0.5);
      put(x, name.t, X + 20, y + 98, name.f, INK, "left", -0.5);
      var pctW = t.pct === null || t.pct === undefined ? 0 : 56;
      if (t.note) { var nt = fit(x, t.note, function (z) { return "400 " + z + "px " + BODY; }, 16, 12, tw - pctW - 6); put(x, nt.t, X + 20, y + 124, nt.f, MUTED, "left", 0); }
      if (pctW) {
        put(x, Math.round(t.pct * 100) + "%", X + w - 20, y + 124, "500 16px " + MONO, tint, "right", 0);
        x.fillStyle = "rgba(160,170,220,.18)"; rr(x, X + 20, y + 136, w - 40, 4, 2); x.fill();
        x.fillStyle = tint; rr(x, X + 20, y + 136, Math.max(4, (w - 40) * Math.max(0, Math.min(1, t.pct))), 4, 2); x.fill();
      }
    });
  }
  /** The key: every axis, both poles named, the reading marked on a track. */
  function key(x, spec) {
    put(x, "WHAT THE EIGHT AXES MEASURE", 64, 992, "500 13px " + MONO, MUTED, "left", 3);
    x.fillStyle = "rgba(170,180,230,.14)"; x.fillRect(64, 1002, 952, 1);
    spec.axes.forEach(function (a, i) {
      var col = i % 2, row = Math.floor(i / 2), X = 64 + col * 484, Y = 1028 + row * 64, w = 468, mid = X + w / 2;
      x.fillStyle = a.color; rr(x, X, Y - 1, 11, 11, 3); x.fill();
      put(x, a.name, X + 22, Y + 10, "600 19px " + BODY, SOFT, "left", 0);
      var rd = axisReading(a), txt = rd.n === null ? rd.text : rd.text + (rd.side ? "  " + rd.n : "");
      var t = fit(x, txt, function (z) { return "600 " + z + "px " + BODY; }, 16, 12, 250);
      put(x, t.t, X + w, Y + 10, t.f, rd.n === null ? MUTED : a.color, "right", 0);
      var ty = Y + 24;
      x.fillStyle = "rgba(160,170,220,.18)"; rr(x, X, ty - 2, w, 4, 2); x.fill();
      x.fillStyle = "rgba(200,206,230,.5)"; x.fillRect(mid - 1, ty - 7, 2, 14);
      if (a.score !== null && a.score !== undefined) {
        var px = X + (a.score + 1) / 2 * w;
        x.fillStyle = rgba(a.color, 0.85); rr(x, Math.min(mid, px), ty - 2, Math.max(2, Math.abs(px - mid)), 4, 2); x.fill();
        x.save(); x.shadowColor = a.color; x.shadowBlur = 14; x.fillStyle = a.color; x.beginPath(); x.arc(px, ty, 8, 0, TWO); x.fill(); x.restore();
        x.strokeStyle = "#080a16"; x.lineWidth = 2; x.beginPath(); x.arc(px, ty, 8, 0, TWO); x.stroke();
      }
      var half = w / 2 - 22, lt = fit(x, a.left, function (z) { return "500 " + z + "px " + MONO; }, 13, 9, half), rt = fit(x, a.right, function (z) { return "500 " + z + "px " + MONO; }, 13, 9, half);
      put(x, "◀ " + lt.t, X, Y + 44, lt.f, rd.side < 0 ? INK : MUTED, "left", 0);
      put(x, rt.t + " ▶", X + w, Y + 44, rt.f, rd.side > 0 ? INK : MUTED, "right", 0);
    });
  }
  function footer(x, spec) {
    var cd = fit(x, spec.code, function (z) { return "500 " + z + "px " + MONO; }, 15, 10, 940, 0.5);
    put(x, cd.t, 540, 1290, cd.f, MUTED, "center", 0.5);
    var nt = fit(x, spec.note || "", function (z) { return "400 " + z + "px " + BODY; }, 14, 11, 940);
    put(x, nt.t, 540, 1314, nt.f, "rgba(142,150,181,.8)", "center", 0);
  }

  function draw(spec) {
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d");
    var scores = spec.axes.map(function (a) { return a.score; }), big = strongestOf(scores); if (big < 0) big = 0;
    var tint = spec.tint || spec.axes[big].color, second = spec.axes[(big + 3) % spec.axes.length].color;
    var cx = 540, cy = 396, R = 185;
    background(x, spec, tint, second);
    header(x, spec);
    dial(x, cx, cy, R, spec.axes.length);
    spec.flower(x, cx, cy, R);
    petalLabels(x, spec, cx, cy, R);
    title(x, spec);
    tiles(x, spec);
    key(x, spec);
    footer(x, spec);
    return c;
  }

  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var want = ["800 40px Syne", "500 15px 'DM Mono'", "600 15px 'DM Mono'", "400 16px 'Instrument Sans'", "600 19px 'Instrument Sans'"];
    return Promise.race([Promise.all(want.map(function (f) { return document.fonts.load(f); })), new Promise(function (r) { setTimeout(r, 2500); })]).catch(function () {});
  }
  /** Draws the card and starts the download. Resolves when the file has been handed to the browser. */
  function download(spec, filename) {
    var loads = (spec.tiles || []).filter(Boolean).map(function (t) { return t.initials && !t.vec ? loadPortrait(t) : /country|state/i.test(t.kind) ? loadFlag(t) : null; }).filter(Boolean);
    return Promise.all([fontsReady(), Promise.all(loads)]).then(function () {
      var c = draw(spec);
      return new Promise(function (resolve, reject) {
        c.toBlob(function (b) {
          if (!b) { reject(new Error("card: empty image")); return; }
          var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(u); }, 2000); resolve();
        }, "image/png");
      });
    });
  }

  window.NeoCard = { draw: draw, download: download, initials: initials, reading: reading, axisReading: axisReading };
})();
