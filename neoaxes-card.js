/* NeoAxes result images: one shared layout for the political test and NeoMind.
   Labelled axes, closest figure (or thinker), runners-up. Load after neoaxes-bloom.js and neoaxes-mind.js.
   The figure is the first person listed for your closest tradition or school; people are not scored on the axes. */
(function () {
  "use strict";
  var W = 1080, H = 2210, INK = "#EEF0FA", SOFT = "#C9CEE6", MUTE = "#98A0BF";
  var HEAD = "Syne, system-ui, sans-serif", BODY = "'Instrument Sans', system-ui, sans-serif", MONO = "'DM Mono', monospace";

  function css(id) { return (getComputedStyle(document.documentElement).getPropertyValue("--c-" + id) || "#ffffff").trim(); }
  function alpha(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function pct(x) { return Math.round(x * 100) + "%"; }
  function slug(n) { return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l").replace(/Ł/g, "L").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function initials(n) { var p = n.replace(/\./g, "").split(/\s+/); return (p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : "")).toUpperCase(); }
  function box(x, l, t, w, h, r) { x.beginPath(); x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath(); }
  function panel(x, t, h) { box(x, 50, t, W - 100, h, 28); x.fillStyle = "rgba(150,160,230,.07)"; x.fill(); x.strokeStyle = "rgba(170,180,240,.18)"; x.lineWidth = 1.5; x.stroke(); }
  function text(x, s, l, t, font, color, align) { x.font = font; x.fillStyle = color; x.textAlign = align || "left"; x.fillText(s, l, t); }
  /** Shrink a single line until it fits. */
  function fit(x, s, l, t, weight, size, family, max, color, align) { do { x.font = weight + " " + size + "px " + family; size -= 2; } while (x.measureText(s).width > max && size > 11); text(x, s, l, t, x.font, color, align); }
  /** Word wrap, with an ellipsis after the last allowed line. */
  function wrap(x, s, l, t, max, lh, lines) {
    var words = String(s || "").split(/\s+/), line = "", n = 0;
    for (var i = 0; i < words.length; i++) {
      var next = line ? line + " " + words[i] : words[i];
      if (x.measureText(next).width <= max || !line) { line = next; continue; }
      if (n === lines - 1) { while (x.measureText(line + "…").width > max) line = line.slice(0, -1); x.fillText(line + "…", l, t + n * lh); return; }
      x.fillText(line, l, t + n * lh); n++; line = words[i];
    }
    x.fillText(line, l, t + n * lh);
  }
  /** figures/<name>.jpg, then the thumbnail, then null (initials are drawn instead). */
  function photo(name) {
    var urls = ["figures/" + slug(name) + ".jpg", "figures/thumbs/" + slug(name) + ".jpg"];
    return new Promise(function (done) {
      (function next() {
        var u = urls.shift(); if (!u) return done(null);
        var img = new Image(); img.onload = function () { done(img); }; img.onerror = next; img.src = u;
      })();
    });
  }

  function axisRow(x, a, t, last) {
    var l = 90, w = W - 180, mid = l + w / 2, s = a.score;
    var reading = s === null ? "not enough answers" : Math.abs(s) < 0.1 ? "Balanced" : (s < 0 ? a.left : a.right) + "  " + pct(Math.abs(s));
    text(x, a.name, l, t, "700 27px " + BODY, INK);
    fit(x, reading, l + w, t, "700", 25, BODY, w * 0.55, s === null ? MUTE : a.color, "right");
    box(x, l, t + 15, w, 10, 5); x.fillStyle = "rgba(160,170,220,.17)"; x.fill();
    x.fillStyle = "rgba(230,234,255,.45)"; x.fillRect(mid - 1, t + 10, 2, 20);
    if (s !== null) {
      var px = mid + s * w / 2;
      x.save(); x.shadowColor = a.color; x.shadowBlur = 16; x.fillStyle = a.color;
      x.fillRect(Math.min(mid, px), t + 15, Math.abs(px - mid), 10); x.beginPath(); x.arc(px, t + 20, 11, 0, Math.PI * 2); x.fill(); x.restore();
    }
    fit(x, a.left, l, t + 52, "500", 19, BODY, w * 0.46, MUTE, "left");
    fit(x, a.right, l + w, t + 52, "500", 19, BODY, w * 0.46, MUTE, "right");
    if (!last) { x.fillStyle = "rgba(170,180,240,.12)"; x.fillRect(l, t + 70, w, 1); }
  }

  function draw(d, img) {
    var c = document.createElement("canvas"), x; c.width = W; c.height = H; x = c.getContext("2d");
    var bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0b0e20"); bg.addColorStop(1, "#04050a"); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    [[540, 420, 620, d.tint, 0.28], [60, 1150, 520, d.axes[2].color, 0.1], [1040, 1750, 560, d.axes[5].color, 0.1]].forEach(function (g) {
      var r = x.createRadialGradient(g[0], g[1], 0, g[0], g[1], g[2]); r.addColorStop(0, alpha(g[3], g[4])); r.addColorStop(1, alpha(g[3], 0)); x.fillStyle = r; x.fillRect(0, 0, W, H);
    });
    for (var i = 0; i < 150; i++) { x.fillStyle = alpha(d.axes[i % d.axes.length].color, 0.15 + (i % 5) * 0.09); x.beginPath(); x.arc((i * 397) % W, (i * 661) % 760, 1 + (i % 3) * 0.7, 0, Math.PI * 2); x.fill(); }
    text(x, d.brand, 60, 92, "800 42px " + HEAD, INK);
    text(x, d.kicker, W - 60, 90, "500 21px " + MONO, MUTE, "right");

    d.flower(x, 540, 400, 240);
    fit(x, d.title, 540, 740, "800", 80, HEAD, 960, INK, "center");
    fit(x, d.sub, 540, 792, "500", 29, BODY, 960, SOFT, "center");

    panel(x, 830, 820);
    text(x, "YOUR AXES", 90, 878, "500 20px " + MONO, MUTE);
    d.axes.forEach(function (a, i) { axisRow(x, a, 925 + i * 92, i === d.axes.length - 1); });

    var y = 1678; panel(x, y, 330);
    if (d.person) {
      x.save(); box(x, 80, y + 30, 210, 270, 20); x.clip();
      x.fillStyle = "#1a1e38"; x.fillRect(80, y + 30, 210, 270);
      if (img) {
        var k = Math.max(210 / img.width, 270 / img.height), iw = img.width * k, ih = img.height * k;
        x.drawImage(img, 80 + (210 - iw) / 2, y + 30 + (270 - ih) * 0.2, iw, ih);
      } else text(x, initials(d.person), 185, y + 190, "800 74px " + HEAD, d.tint, "center");
      x.restore();
      box(x, 80, y + 30, 210, 270, 20); x.strokeStyle = d.tint; x.lineWidth = 3; x.stroke();
      text(x, d.personLabel, 325, y + 65, "500 20px " + MONO, MUTE);
      fit(x, d.person, 325, y + 118, "800", 44, HEAD, 660, INK);
      fit(x, "Associated with " + d.match, 325, y + 158, "600", 23, BODY, 660, d.tint);
      x.font = "500 23px " + BODY; x.fillStyle = SOFT; x.textAlign = "left"; wrap(x, d.about, 325, y + 202, 660, 33, 4);
    } else text(x, "Not enough answers to name a closest figure yet.", 540, y + 175, "500 28px " + BODY, MUTE, "center");

    var cols = d.extras.length, cw = (W - 100 - (cols - 1) * 20) / (cols || 1);
    d.extras.forEach(function (e, i) {
      var l = 50 + i * (cw + 20); box(x, l, 2032, cw, 100, 20); x.fillStyle = "rgba(150,160,230,.07)"; x.fill();
      fit(x, e[0], l + cw / 2, 2066, "500", 17, MONO, cw - 24, MUTE, "center");
      fit(x, e[1], l + cw / 2, 2108, "700", 28, BODY, cw - 24, INK, "center");
    });
    fit(x, d.code, 540, 2166, "500", 16, MONO, 980, MUTE, "center");
    fit(x, "Figures and countries are loose associations, not endorsements.", 540, 2190, "500", 15, BODY, 980, MUTE, "center");
    return c;
  }

  function save(d, file) {
    var fonts = document.fonts ? Promise.all([document.fonts.load("800 40px Syne"), document.fonts.load("500 20px 'DM Mono'"), document.fonts.load("500 20px 'Instrument Sans'")]).catch(function () {}) : Promise.resolve();
    return Promise.all([d.person ? photo(d.person) : null, fonts]).then(function (r) {
      draw(d, r[0]).toBlob(function (b) {
        var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
      }, "image/png");
    });
  }
  function strongest(axes) { var b = null; axes.forEach(function (a) { if (a.score !== null && (!b || Math.abs(a.score) > Math.abs(b.score))) b = a; }); return (b || axes[0]).color; }

  /* ---------- political test ---------- */
  function political(res, title, top, code) {
    var N = window.__neoaxes, M = N.MODEL, answered = res.axes.some(function (a) { return a.score !== null; });
    var axes = res.axes.map(function (a, i) { var m = M.axes[i]; return { name: m.name, left: m.left, right: m.right, score: a.score, color: css(m.id) }; });
    var names = ((window.TRAD || {})[top.id] || {}).f || [], extras = [];
    if (answered) {
      N.S.match(M, res).slice(1, 3).forEach(function (m, k) { extras.push([k ? "THIRD CLOSEST" : "SECOND CLOSEST", m.name + " · " + pct(m.closeness)]); });
      var P = window.NeoProfiles;
      if (P && P.COUNTRIES) {
        var now = P.COUNTRIES.map(function (c) { return { id: c.id, name: c.name, desc: "", v: c.v, era: c.hist ? c.era : "" }; });
        var eraOf = {}; P.COUNTRIES.forEach(function (c) { if (c.hist) eraOf[c.id] = c.era; });
        var land = N.S.match({ axes: M.axes, scoring: M.scoring, prototypes: now }, res)[0];
        if (land) extras.push(["CLOSEST COUNTRY (ROUGH)", land.name + (eraOf[land.id] ? " (" + eraOf[land.id] + ")" : "") + " · " + pct(land.closeness)]);
      }
    }
    return save({
      brand: "NeoAxes", kicker: "AN EIGHT-AXIS POLITICAL TEST", title: title,
      sub: answered ? "Closest tradition: " + top.name + " · " + pct(top.closeness) + " match" : "Not enough answers to place you yet",
      axes: axes, tint: strongest(axes), code: code, extras: extras,
      person: answered ? names[0] : null, personLabel: "CLOSEST FIGURE", match: top.name, about: "The tradition: " + (top.desc || ""),
      flower: function (x, cx, cy, R) { window.NeoBloom.drawFlower(x, cx, cy, R, res.axes.map(function (a) { return a.score === null ? 0 : a.score; }), { glow: true, dim: res.axes.map(function (a) { return a.score === null; }) }); }
    }, "neoaxes-result.png");
  }

  /* ---------- NeoMind ---------- */
  function mind(st, flower) {
    var D = window.NEO_MIND, top = st.matches[0];
    var axes = st.result.axes.map(function (a, i) { var m = D.axes[i]; return { name: m.name, left: m.L, right: m.R, score: a.score, color: css(m.c) }; });
    var who = top && top.s.who && top.s.who[0] ? top.s.who[0].replace(/\s*\([^)]*\)\s*$/, "") : null;
    return save({
      brand: "NeoMind", kicker: "A PHILOSOPHY TEST · NEOAXES", title: st.title.text,
      sub: top ? "Closest school: " + top.s.name + " · " + pct(top.closeness) + " match" : "Not enough answers to place you yet",
      axes: axes, tint: strongest(axes), code: st.code,
      extras: st.matches.slice(1, 4).map(function (m, k) { return [["SECOND", "THIRD", "FOURTH"][k] + " CLOSEST", m.s.name + " · " + pct(m.closeness)]; }),
      person: who, personLabel: "CLOSEST THINKER", match: top ? top.s.name : "", about: top ? "The school: " + top.s.d : "",
      flower: flower
    }, "neomind-result.png");
  }

  window.NeoCard = { political: political, mind: mind };
  if (window.NeoBloom) window.NeoBloom.card = political;
})();
