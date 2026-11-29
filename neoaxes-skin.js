/* NeoAxes Bloom: the final layer. Load it LAST, after neoaxes-skin1.js (dial, particle field, atlas, replay).
   It adds a luminous petal body to the flower, pollen, answer pulses, a generated title, "signature combinations",
   "where you pull both ways", a sound of your bloom and a share card. Scoring, items and model are untouched.
   If anything here fails, it switches itself off and the test keeps working. */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;

  /* ---------- pure logic (no DOM) ---------- */
  var POLE = {
    ECON: { L: ["Market-minded", "Enterpriser"], R: ["Solidarist", "Egalitarian"] },
    CULT: { L: ["Traditional", "Custodian"], R: ["Progressive", "Reformer"] },
    LIB: { L: ["Liberty-first", "Libertarian"], R: ["Order-minded", "Guardian"] },
    NAT: { L: ["Cosmopolitan", "Internationalist"], R: ["Patriotic", "Patriot"] },
    ECOL: { L: ["Growth-minded", "Builder"], R: ["Ecological", "Steward"] },
    INST: { L: ["Institutional", "Pragmatist"], R: ["Insurgent", "Disruptor"] }
  };
  var COMBOS = [
    { a: "ECON", sa: 1, b: "CULT", sb: -1, t: "Economically to the left, culturally traditional. Established parties usually bundle economics and culture the other way, so this mix is often described as hard to place." },
    { a: "ECON", sa: -1, b: "CULT", sb: 1, t: "Market-leaning on the economy, progressive on culture. Often called fiscally conservative and socially liberal." },
    { a: "ECON", sa: 1, b: "LIB", sb: -1, t: "Wants more equality but less state power over private life. This is the libertarian-left stance." },
    { a: "ECON", sa: -1, b: "LIB", sb: 1, t: "A market economy with firm state authority on conduct and security." },
    { a: "NAT", sa: -1, b: "ECOL", sb: 1, t: "A global outlook with ecology first: climate and nature as shared, planet-wide problems." },
    { a: "NAT", sa: 1, b: "ECOL", sb: 1, t: "National-first and ecology-first: the environment as homeland and heritage." },
    { a: "INST", sa: 1, b: "ECON", sb: 1, t: "Redistribution driven by distrust of elites, the pattern usually called left populism." },
    { a: "INST", sa: 1, b: "NAT", sb: 1, t: "Sovereignty and distrust of the establishment together, the core of national populism." },
    { a: "CULT", sa: -1, b: "NAT", sb: -1, t: "Traditional values with an internationalist outlook, a mix found in several religious and diaspora traditions." },
    { a: "LIB", sa: -1, b: "NAT", sb: 1, t: "Strong on personal freedom and on national self-rule at the same time." }
  ];
  function axIndex(id) { for (var i = 0; i < MODEL.axes.length; i++) if (MODEL.axes[i].id === id) return i; return -1; }

  /** Two-word name from the two strongest axes. */
  function titleFor(res) {
    var r = [];
    res.axes.forEach(function (a, i) { if (a.score !== null) r.push({ i: i, s: a.score, m: Math.abs(a.score) }); });
    r.sort(function (x, y) { return y.m - x.m; });
    if (!r.length) return { text: "Not enough answers yet", i1: 0, i2: 1 };
    function side(x) { return POLE[MODEL.axes[x.i].id][x.s < 0 ? "L" : "R"]; }
    if (r[0].m < 0.15) return { text: "The Open Centre", i1: r[0].i, i2: r[0].i };
    if (r.length < 2 || r[1].m < 0.2) return { text: side(r[0])[0] + " at heart", i1: r[0].i, i2: r[0].i };
    return { text: side(r[0])[0] + " " + side(r[1])[1], i1: r[0].i, i2: r[1].i };
  }

  /** Pairs of strong axes that make a recognisable combination, strongest first. */
  function signature(res) {
    var out = [];
    COMBOS.forEach(function (c) {
      var ia = axIndex(c.a), ib = axIndex(c.b), A = res.axes[ia], B = res.axes[ib];
      if (!A || !B || A.score === null || B.score === null) return;
      if (A.score * c.sa < 0.25 || B.score * c.sb < 0.25) return;
      out.push({ a: ia, b: ib, text: c.t, power: Math.abs(A.score) * Math.abs(B.score) });
    });
    out.sort(function (x, y) { return y.power - x.power; });
    return out.slice(0, 3);
  }

  /** On axes flagged "mixed", the two answers that pull hardest toward opposite poles. */
  function nuances(res, items, answers) {
    var out = [];
    res.axes.forEach(function (a, i) {
      if (a.score === null || !a.mixed) return;
      var id = MODEL.axes[i].id, pos = null, neg = null;
      items.forEach(function (it) {
        if (it.axis !== id) return;
        var r = answers[it.id]; if (r == null) return;
        var sg = S.itemSignal(it, r);
        if (sg >= 0.5 && (!pos || sg > pos.sg)) pos = { it: it, r: r, sg: sg };
        if (sg <= -0.5 && (!neg || sg < neg.sg)) neg = { it: it, r: r, sg: sg };
      });
      if (pos && neg) out.push({ i: i, pos: pos, neg: neg, power: pos.sg - neg.sg });
    });
    out.sort(function (x, y) { return y.power - x.power; });
    return out.slice(0, 3);
  }
  window.NeoAxesBloomLogic = { titleFor: titleFor, signature: signature, nuances: nuances };

  function boot() { try { init(); } catch (e) { if (window.console) console.warn("[NeoAxes bloom] switched off:", e); } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  function init() {
    var st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS, app = document.getElementById("app"), BY = {}, TAU = Math.PI * 2;
    ITEMS.forEach(function (i) { BY[i.id] = i; });
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var LABELS = ["Strongly disagree", "Disagree", "Neutral or unsure", "Agree", "Strongly agree"];
    var cs = getComputedStyle(document.documentElement);
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function hex(v) { var m = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(v || ""); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [200, 200, 255]; }
    function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; }
    var RGB = AX.map(function (a) { return hex(cs.getPropertyValue("--c-" + a.id)); });
    function css3(i) { var c = RGB[i]; return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
    function reading(ax, a) { if (a.score === null) return "Not enough answers"; var s = S.strength(a.score); return s === "balanced" ? "Balanced" : cap(s) + " " + (a.score < 0 ? ax.left : ax.right); }

    /* ---------- head: title, description, favicon ---------- */
    (function () {
      var h = document.head;
      function add(tag, at) { var e = document.createElement(tag); for (var k in at) e.setAttribute(k, at[k]); h.appendChild(e); }
      document.title = "NeoAxes: a six-axis political test";
      if (!document.querySelector('meta[name="description"]')) add("meta", { name: "description", content: "NeoAxes reads your politics on six separate axes, shows how sure each reading is, and grows a flower that is yours alone." });
      add("meta", { name: "theme-color", content: "#05060c" });
      if (!document.querySelector('link[rel~="icon"]')) {
        var cols = ["#FF6A3D", "#B67CFF", "#26D3E0", "#FFC53D", "#43E07A", "#5B8CFF"];
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#05060c"/>' + cols.map(function (c, i) {
          return '<path transform="rotate(' + i * 60 + ' 32 32)" d="M32 32C37 26 37 15 32 8C27 15 27 26 32 32Z" fill="' + c + '" fill-opacity=".92"/>';
        }).join("") + '<circle cx="32" cy="32" r="3.4" fill="#fff"/></svg>';
        add("link", { rel: "icon", type: "image/svg+xml", href: "data:image/svg+xml," + encodeURIComponent(svg) });
      }
    })();

    /* ---------- styling ---------- */
    var GRAD = "linear-gradient(100deg,var(--c-ECON),var(--c-NAT),var(--c-ECOL),var(--c-LIB),var(--c-INST),var(--c-CULT),var(--c-ECON))";
    var css = document.createElement("style");
    css.textContent =
      "@property --nb-a{syntax:'<angle>';inherits:false;initial-value:0deg}" +
      "#nx-bloom{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;mix-blend-mode:screen;opacity:.9;transition:opacity .8s}" +
      "@media(max-width:860px){#nx-bloom{opacity:.5}}body[data-nx=\"results\"] #nx-bloom{opacity:.62}body[data-nx=\"replay\"] #nx-bloom{opacity:1}" +
      "#nb-spot{position:fixed;inset:0;z-index:-1;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(460px circle at var(--mx,70%) var(--my,35%),rgba(120,130,255,.13),transparent 62%)}" +
      "#nb-grain{position:fixed;inset:0;z-index:60;pointer-events:none;opacity:.07;mix-blend-mode:overlay}" +
      "::selection{background:var(--c-LIB);color:#05060c}" +
      "body[data-nx=\"results\"] #nx-field{opacity:0}#nx-field{transition:opacity .8s}" +
      "body .nx-hero{background:rgba(8,9,20,.14);-webkit-backdrop-filter:none;backdrop-filter:none}" +
      "@media(max-width:860px){body .nx-hero{padding-top:310px}}" +
      /* wordmark: the six axis colours, drifting */
      "body .intro h1{width:fit-content;font-size:clamp(2.8rem,10vw,5.6rem);line-height:.92;padding:0 .1em .1em;margin-left:-.08em;background:" + GRAD + ";background-size:320% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent}" +
      "body .eyebrow{display:inline-flex;align-items:center;gap:10px}body .intro .eyebrow::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--c-ECOL);box-shadow:0 0 12px var(--c-ECOL)}" +
      /* glass panels with a prismatic hairline */
      "body .panel{position:relative;border:0;box-shadow:0 30px 80px -40px rgba(0,0,0,.9)}" +
      "body .panel::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;background:linear-gradient(140deg,rgba(182,124,255,.55),rgba(160,170,220,.12) 38%,rgba(38,211,224,.12) 62%,rgba(255,106,61,.45));" +
      "-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}" +
      /* buttons */
      "body .btn{transition:background .2s,color .2s,transform .2s,box-shadow .3s;border-color:rgba(160,170,220,.4)}body .btn:hover{transform:translateY(-1px)}" +
      "body .btn.primary{position:relative;border:0;background:#F2F3FF;color:#05060c;box-shadow:0 10px 36px -10px rgba(150,130,255,.7)}" +
      "body .btn.primary::before{content:'';position:absolute;inset:-2px;border-radius:inherit;z-index:-1;background:conic-gradient(from var(--nb-a),#FF6A3D,#FFC53D,#43E07A,#26D3E0,#5B8CFF,#B67CFF,#FF6A3D);filter:blur(9px);opacity:.55;transition:opacity .3s}" +
      "body .btn.primary:hover::before{opacity:.95}body .btn[disabled]{opacity:.55;pointer-events:none}" +
      /* progress and dial glow */
      "body .progress i{background:" + GRAD + ";box-shadow:0 0 16px rgba(150,160,255,.7)}body .progress{height:3px}" +
      "body .nx-fill{filter:drop-shadow(0 0 7px var(--c))}body .nx-trk{stroke:rgba(160,170,220,.14)}" +
      "body .nx-knob{filter:drop-shadow(0 0 9px var(--c))}body .nx-notch.on{filter:drop-shadow(0 0 7px var(--c))}" +
      "body .statement{text-shadow:0 0 44px rgba(150,130,255,.2)}" +
      /* results */
      "body .nb-title{font:800 clamp(1.5rem,4.4vw,2.5rem)/1.04 var(--font-display);letter-spacing:-.03em;margin:4px 0 18px;background:linear-gradient(95deg,var(--g1),var(--g2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;padding-bottom:.08em}" +
      ".nb-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(18px,3vw,36px)}@media(max-width:860px){.nb-cols{grid-template-columns:minmax(0,1fr)}}" +
      ".nb-cols h3{font:700 var(--t-md)/1.1 var(--font-display);letter-spacing:-.01em;margin-bottom:12px}" +
      ".nb-list{list-style:none;margin:0;padding:0;display:grid;gap:16px;font-size:var(--t-sm)}" +
      ".nb-list li{display:grid;grid-template-columns:34px minmax(0,1fr);gap:12px;align-items:start}" +
      ".nb-dots{position:relative;width:34px;height:22px;margin-top:2px}.nb-dots i{position:absolute;top:0;width:20px;height:20px;border-radius:50%;mix-blend-mode:screen}.nb-dots i+i{left:14px}" +
      ".nb-list q{display:block;color:var(--ink);quotes:none}.nb-list q+q{margin-top:4px}.nb-list small{display:block;color:var(--muted);font-size:var(--t-xs);margin-top:2px}" +
      ".nb-list b{font-weight:600}.nb-sub{color:var(--muted);font-size:var(--t-sm);margin-bottom:14px;max-width:60ch}" +
      "@media(prefers-reduced-motion:no-preference){" +
      "body .intro h1{animation:nb-sheen 16s linear infinite}@keyframes nb-sheen{to{background-position:-320% 0}}" +
      "body .btn.primary::before{animation:nb-spin 7s linear infinite}@keyframes nb-spin{to{--nb-a:360deg}}" +
      "@keyframes nb-rise{from{opacity:0;transform:translateY(16px);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}" +
      "#app[data-nban] .intro>section>*,#app[data-nban] .res-head,#app[data-nban] .nx-hero,#app[data-nban] .nb-insight,#app[data-nban] .res-grid .panel{animation:nb-rise .9s cubic-bezier(.2,.8,.2,1) both}" +
      "#app[data-nban] .intro>section>:nth-child(2){animation-delay:.08s}#app[data-nban] .intro>section>:nth-child(3){animation-delay:.16s}#app[data-nban] .intro>section>:nth-child(4){animation-delay:.24s}#app[data-nban] .intro>section>:nth-child(5){animation-delay:.32s}#app[data-nban] .intro>section>:nth-child(n+6){animation-delay:.4s}" +
      "#app[data-nban] .nx-hero{animation-delay:.1s}#app[data-nban] .nb-insight{animation-delay:.22s}#app[data-nban] .res-grid .panel{animation-delay:.34s}}";
    document.head.appendChild(css);

    /* film grain, built once */
    var grain = document.createElement("div"); grain.id = "nb-grain"; grain.setAttribute("aria-hidden", "true");
    var gsvg = "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";
    grain.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(gsvg) + '")';
    document.body.appendChild(grain);

    /* ---------- the bloom canvas ---------- */
    var field = document.getElementById("nx-field");
    var cv = document.createElement("canvas"); cv.id = "nx-bloom"; cv.setAttribute("aria-hidden", "true");
    if (field && field.parentNode) field.insertAdjacentElement("afterend", cv); else document.body.insertBefore(cv, document.body.firstChild);
    var spot = document.createElement("div"); spot.id = "nb-spot"; spot.setAttribute("aria-hidden", "true"); cv.insertAdjacentElement("afterend", spot);
    var g = cv.getContext("2d"), W = 0, H = 0, wide = true;
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); wide = W > 860; }
    addEventListener("resize", size); size();

    var mouse = { x: W / 2, y: H / 2 }, par = { x: 0, y: 0 }, moved = false;
    addEventListener("pointermove", function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
      if (!moved) { moved = true; requestAnimationFrame(function () { moved = false; spot.style.setProperty("--mx", mouse.x + "px"); spot.style.setProperty("--my", mouse.y + "px"); }); }
    });

    /* petal drawing, shared by the live canvas and the share card */
    function petal(c, L, w) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.2, -w * 1.1, L * 0.66, -w * 1.15, L, 0); c.bezierCurveTo(L * 0.66, w * 1.15, L * 0.2, w * 1.1, 0, 0); c.closePath(); }
    function lg(c, L, col, a0, a1) { var gr = c.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, rgba(col, a0 * 0.15)); gr.addColorStop(0.55, rgba(col, a0)); gr.addColorStop(1, rgba(col, a1)); return gr; }
    function drawBloom(c, cx, cy, R, sc, t, o) {
      o = o || {};
      var grow = o.grow == null ? 1 : o.grow, pulses = o.pulses || [];
      c.save(); c.translate(cx, cy); c.globalCompositeOperation = "lighter"; c.globalAlpha = o.alpha == null ? 1 : o.alpha;
      for (var i = 0; i < 6; i++) {
        var s = sc[i].s, n = sc[i].n, pres = 0.3 + 0.7 * Math.min(1, n / 6), boost = 0, col = RGB[i];
        for (var k = 0; k < pulses.length; k++) if (pulses[k].i === i) { var age = (t - pulses[k].t0) / pulses[k].d; if (age >= 0 && age < 1) boost = Math.max(boost, 1 - age); }
        var L = R * (0.6 + 0.4 * s) * grow * (1 + 0.05 * boost), w = L * 0.3 * (1 + 0.12 * boost);
        var phi = (-90 + 60 * i) * Math.PI / 180 + (o.still ? 0 : Math.sin(t * 0.0007 + i * 1.3) * 0.025);
        c.save(); c.rotate(phi);
        /* back whorl */
        petal(c, L * 0.86, w * 1.3); c.fillStyle = lg(c, L, col, 0.09 * pres, 0.26 * pres); c.fill();
        /* two side petals */
        for (var sg = -1; sg <= 1; sg += 2) { c.save(); c.rotate(sg * 0.36); petal(c, L * 0.62, w * 0.8); c.fillStyle = lg(c, L * 0.62, col, 0.13 * pres, 0.34 * pres); c.fill(); c.restore(); }
        /* main petal */
        petal(c, L, w); c.fillStyle = lg(c, L, col, 0.2 * pres + 0.25 * boost, 0.58 * pres + 0.3 * boost); c.fill();
        c.lineWidth = 1.2; c.strokeStyle = rgba(col, 0.55 * pres + 0.3 * boost); c.stroke();
        /* veins */
        c.lineWidth = 0.8; c.strokeStyle = rgba(col, 0.32 * pres); c.beginPath(); c.moveTo(0, 0); c.lineTo(L * 0.92, 0);
        c.moveTo(L * 0.12, 0); c.quadraticCurveTo(L * 0.4, -w * 0.55, L * 0.78, -w * 0.28); c.moveTo(L * 0.12, 0); c.quadraticCurveTo(L * 0.4, w * 0.55, L * 0.78, w * 0.28); c.stroke();
        /* dust drifting up the petal, like the particle field */
        if (o.dust) for (var dd = 0; dd < o.dust; dd++) {
          var q1 = Math.sin(dd * 12.9898 + i * 78.233) * 43758.5453; q1 -= Math.floor(q1);
          var du = (dd * 0.6180339 + i * 0.137 + (o.still ? 0 : t * 0.00005 * (1 + (dd % 3) * 0.5))) % 1, dw = w * 0.85 * Math.sin(Math.PI * Math.pow(du, 0.7)) * (q1 - 0.5) * 2;
          c.fillStyle = rgba(col, (0.25 + 0.65 * Math.sin(Math.PI * du)) * pres); c.fillRect(L * (0.1 + 0.9 * du) - 1, dw - 1, 2.2, 2.2);
        }
        /* tip glow */
        var tg = c.createRadialGradient(L, 0, 0, L, 0, R * 0.15); tg.addColorStop(0, rgba(col, 0.6 * pres + 0.4 * boost)); tg.addColorStop(1, rgba(col, 0));
        c.fillStyle = tg; c.beginPath(); c.arc(L, 0, R * 0.15, 0, TAU); c.fill();
        /* answer pulse: a spark runs out along the petal */
        for (var p = 0; p < pulses.length; p++) if (pulses[p].i === i) {
          var pa = (t - pulses[p].t0) / pulses[p].d;
          if (pa >= 0 && pa < 1) { var e = 1 - Math.pow(1 - pa, 3), px = L * e, pr = R * 0.07 * (1 - pa * 0.5), sp = c.createRadialGradient(px, 0, 0, px, 0, pr); sp.addColorStop(0, "rgba(255,255,255," + (0.95 * (1 - pa)).toFixed(3) + ")"); sp.addColorStop(1, rgba(col, 0)); c.fillStyle = sp; c.beginPath(); c.arc(px, 0, pr, 0, TAU); c.fill(); }
        }
        /* certainty whisker (results): how far the likely range reaches */
        if (o.bands && o.bands[i] && o.bands[i].lo != null) {
          var b = o.bands[i], x1 = R * (0.6 + 0.4 * b.lo) * grow, x2 = R * (0.6 + 0.4 * b.hi) * grow;
          c.lineCap = "round"; c.lineWidth = 5; c.strokeStyle = rgba(col, 0.5); c.beginPath(); c.moveTo(x1, 0); c.lineTo(x2, 0); c.stroke();
          c.lineWidth = 1.5; c.strokeStyle = rgba(col, 0.8); c.beginPath(); c.moveTo(x1, -8); c.lineTo(x1, 8); c.moveTo(x2, -8); c.lineTo(x2, 8); c.stroke();
        }
        /* a second person, drawn as a dashed outline */
        if (o.ghost && o.ghost[i] && o.ghost[i].s != null) {
          var Lg = R * (0.6 + 0.4 * o.ghost[i].s) * grow; petal(c, Lg, Lg * 0.3); c.setLineDash([4, 5]); c.lineWidth = 1.5; c.strokeStyle = "rgba(238,240,250,.65)"; c.stroke(); c.setLineDash([]);
        }
        c.restore();
      }
      /* core and stamens */
      var cg = c.createRadialGradient(0, 0, 0, 0, 0, R * 0.17); cg.addColorStop(0, "rgba(255,255,255,.95)"); cg.addColorStop(0.35, "rgba(214,200,255,.42)"); cg.addColorStop(1, "rgba(150,120,255,0)");
      c.fillStyle = cg; c.beginPath(); c.arc(0, 0, R * 0.17, 0, TAU); c.fill();
      for (var j = 0; j < 12; j++) { var a = j / 12 * TAU + (o.still ? 0 : t * 0.0004), r = R * (0.135 + (o.still ? 0 : 0.012 * Math.sin(t * 0.002 + j))); c.fillStyle = "rgba(255,240,210,.8)"; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.2, R * 0.006), 0, TAU); c.fill(); }
      c.restore();
    }

    /* pollen */
    var M = []; for (var mk = 0; mk < (W < 600 ? 34 : 72); mk++) M.push({ a: Math.random() * TAU, r: 0.35 + Math.random() * 1.0, sp: (0.00006 + Math.random() * 0.00014) * (Math.random() < 0.5 ? -1 : 1), ph: Math.random() * TAU, c: mk % 6, z: 0.5 + Math.random() });
    function drawPollen(cx, cy, R, t) {
      g.globalCompositeOperation = "lighter";
      for (var i = 0; i < M.length; i++) {
        var m = M[i], ang = m.a + (reduce ? 0 : t * m.sp), rad = R * m.r * (1 + 0.06 * Math.sin(t * 0.001 + m.ph));
        var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad * 0.92, dx = mouse.x - x, dy = mouse.y - y, d = Math.hypot(dx, dy);
        if (d < 260 && d > 1) { var f = (1 - d / 260) * 22; x += dx / d * f; y += dy / d * f; }
        g.fillStyle = rgba(RGB[m.c], 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.002 + m.ph)));
        g.beginPath(); g.arc(x, y, 0.5 + 1.1 * m.z, 0, TAU); g.fill();
      }
    }

    /* ---------- state that drives the bloom (mirrors the particle field so petals and particles agree) ---------- */
    window.NeoAxesBloomLogic.draw = function (c, cx, cy, R, sc, o) { drawBloom(c, cx, cy, R, sc, 0, o); };
    var pos = { x: null, y: null, R: null }, cur = AX.map(function () { return { s: 0, n: 0 }; }), pulses = [], prev = {}, lastScreen = null, born = null, failed = false;
    function pulse(i, t0) { pulses.push({ i: i, t0: t0, d: 1150 }); }
    function buzz() { try { if (navigator.vibrate) navigator.vibrate(7); } catch (e) {} }
    function targets(t) {
      if (st.screen === "quiz") return AX.map(function (ax) {
        var sum = 0, n = 0; ITEMS.forEach(function (it) { var r = st.answers[it.id]; if (it.axis === ax.id && r != null) { sum += S.itemSignal(it, r); n++; } });
        return { s: n ? sum / n : 0, n: n };
      });
      if (st.screen === "results") { var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode); return res.axes.map(function (a) { return a.score == null ? { s: 0, n: 0 } : { s: a.score, n: a.n }; }); }
      return AX.map(function (_, i) { return { s: 0.65 * Math.sin(t * 0.00018 + i * 1.25), n: 6 }; });
    }
    function watch(t) {
      if (st.screen !== lastScreen) {
        if (st.screen === "results" && lastScreen === "quiz") for (var i = 0; i < 6; i++) pulse(i, t + 120 + i * 140);
        prev = {}; if (st.screen === "quiz") for (var k in st.answers) prev[k] = st.answers[k];
        lastScreen = st.screen;
      }
      if (st.screen !== "quiz") return;
      for (var id in prev) if (st.answers[id] == null) delete prev[id];
      for (var id2 in st.answers) if (prev[id2] !== st.answers[id2]) { prev[id2] = st.answers[id2]; var it = BY[id2]; if (it) { pulse(AX.findIndex(function (a) { return a.id === it.axis; }), t); buzz(); } }
    }
    function ease(x) { return 1 - Math.pow(1 - Math.min(1, x), 4); }

    function draw(t) {
      if (born === null) born = t;
      watch(t);
      var rp = window.__nxReplay, tg = rp ? rp.at(t) : targets(t);
      cur.forEach(function (c, i) { c.s += (tg[i].s - c.s) * 0.06; c.n += (tg[i].n - c.n) * 0.08; });
      var ox = wide && !rp ? W * 0.68 : W * 0.5, oy = H * 0.5, R = Math.min(W * (wide ? 0.3 : 0.46), H * 0.42);
      var hero = st.screen === "results" && !rp ? app.querySelector(".nx-hero") : null;
      if (hero) {
        var hr = hero.getBoundingClientRect();
        if (wide) { ox = hr.right - Math.min(hr.width * 0.22, 250); oy = hr.top + hr.height / 2; R = Math.min(hr.height * 0.42, hr.width * 0.2); }
        else { ox = hr.left + hr.width / 2; oy = hr.top + 150; R = Math.min(hr.width * 0.3, 128); }
      }
      if (pos.x === null) { pos.x = ox; pos.y = oy; pos.R = R; }
      var kk = hero ? 0.22 : 0.08; pos.x += (ox - pos.x) * kk; pos.y += (oy - pos.y) * kk; pos.R += (R - pos.R) * kk; ox = pos.x; oy = pos.y; R = pos.R;
      par.x += (((mouse.x - W / 2) / W) * 28 - par.x) * 0.05; par.y += (((mouse.y - H / 2) / H) * 20 - par.y) * 0.05;
      g.setTransform(Math.min(2, window.devicePixelRatio || 1), 0, 0, Math.min(2, window.devicePixelRatio || 1), 0, 0);
      g.clearRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
      var opt = { grow: reduce ? 1 : 0.35 + 0.65 * ease((t - born) / 2600), pulses: pulses, still: reduce, dust: st.screen === "results" ? 46 : 0 };
      if (st.screen === "results" && !rp) {
        var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode);
        opt.bands = res.axes.map(function (a) { return a.score === null ? null : { lo: a.lo, hi: a.hi }; });
        if (st.friend) opt.ghost = st.friend.axes.map(function (a) { return { s: a.score }; });
      }
      var breath = reduce ? 1 : 1 + 0.012 * Math.sin(t * 0.0013);
      g.save(); g.translate(ox + par.x, oy + par.y); g.scale(breath, breath); drawBloom(g, 0, 0, R, cur, t, opt); g.restore();
      drawPollen(ox, oy, R, t);
      for (var p = pulses.length - 1; p >= 0; p--) if (t - pulses[p].t0 > pulses[p].d + 200) pulses.splice(p, 1);
    }
    function frame(t) {
      if (failed) return;
      try { draw(t); } catch (e) { failed = true; cv.style.display = "none"; if (window.console) console.warn("[NeoAxes bloom] canvas switched off:", e); return; }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    /* ---------- sound: the six petals as six notes ---------- */
    var ac = null, playing = false;
    function sing(res, btn) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC || playing) return;
      ac = ac || new AC(); if (ac.state === "suspended") ac.resume();
      playing = true; if (btn) { btn.disabled = true; btn.textContent = "Playing"; }
      var out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
      var dly = ac.createDelay(1); dly.delayTime.value = 0.27; var fb = ac.createGain(); fb.gain.value = 0.38; dly.connect(fb); fb.connect(dly);
      var wet = ac.createGain(); wet.gain.value = 0.45; dly.connect(wet); wet.connect(ac.destination);
      var scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], t0 = ac.currentTime + 0.05, step = 0.55, freqs = [];
      function tone(f, at, dur, vol, type) {
        var o = ac.createOscillator(), gn = ac.createGain(); o.type = type || "triangle"; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, at); gn.gain.linearRampToValueAtTime(vol, at + 0.03); gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(gn); gn.connect(out); gn.connect(dly); o.start(at); o.stop(at + dur + 0.05);
      }
      function later(i, ms) { setTimeout(function () { pulse(i, performance.now()); }, ms); }
      res.axes.forEach(function (a, i) {
        var s = a.score == null ? 0 : a.score, f = 220 * Math.pow(2, scale[Math.round((s + 1) / 2 * (scale.length - 1))] / 12), at = t0 + i * step;
        freqs.push(f); tone(f, at, 2.2, 0.22); tone(f * 2, at, 1.4, 0.06, "sine"); later(i, (at - ac.currentTime) * 1000);
      });
      var ca = t0 + 6 * step; freqs.forEach(function (f) { tone(f, ca, 3.4, 0.09); });
      setTimeout(function () { for (var i = 0; i < 6; i++) pulse(i, performance.now()); }, (ca - ac.currentTime) * 1000);
      setTimeout(function () { playing = false; if (btn) { btn.disabled = false; btn.textContent = "Hear your bloom"; } }, (ca - ac.currentTime + 3.6) * 1000);
    }

    /* ---------- share card (1080 x 1350) ---------- */
    async function card(res) {
      var ms = S.match(MODEL, res), top = ms[0], ttl = titleFor(res);
      try { await Promise.all([document.fonts.load("800 80px Syne"), document.fonts.load("700 30px Syne")]); } catch (e) {}
      var Wc = 1080, Hc = 1350, c = document.createElement("canvas"); c.width = Wc; c.height = Hc;
      var x = c.getContext("2d"), F = '"Syne","Arial Narrow",system-ui,sans-serif', B = 'system-ui,-apple-system,"Segoe UI",sans-serif';
      x.fillStyle = "#05060c"; x.fillRect(0, 0, Wc, Hc);
      var bg = x.createRadialGradient(540, 560, 30, 540, 560, 760); bg.addColorStop(0, "rgba(70,56,170,.5)"); bg.addColorStop(0.5, "rgba(30,26,80,.25)"); bg.addColorStop(1, "rgba(5,6,12,0)");
      x.fillStyle = bg; x.fillRect(0, 0, Wc, Hc);
      for (var k = 0; k < 170; k++) { x.fillStyle = "rgba(200,210,255," + (0.08 + Math.random() * 0.3).toFixed(2) + ")"; x.fillRect(Math.random() * Wc, Math.random() * Hc, 1.6, 1.6); }
      var sc = res.axes.map(function (a) { return { s: a.score == null ? 0 : a.score, n: a.score == null ? 0 : a.n }; });
      drawBloom(x, 540, 560, 330, sc, 0, { still: true, dust: 90, bands: res.axes.map(function (a) { return a.score === null ? null : { lo: a.lo, hi: a.hi }; }) });
      x.globalCompositeOperation = "source-over"; x.globalAlpha = 1;
      x.fillStyle = "#8E96B5"; x.font = "700 30px " + F; x.textAlign = "left"; x.fillText("NeoAxes", 80, 100);
      x.textAlign = "right"; x.font = "400 24px " + B; x.fillText("a six-axis political test", 1000, 100); x.textAlign = "center";
      var fs = 84; x.font = "800 " + fs + "px " + F; while (x.measureText(ttl.text).width > 920 && fs > 36) { fs -= 4; x.font = "800 " + fs + "px " + F; }
      var tw = x.measureText(ttl.text).width, gr = x.createLinearGradient(540 - tw / 2, 0, 540 + tw / 2, 0); gr.addColorStop(0, css3(ttl.i1)); gr.addColorStop(1, css3(ttl.i2));
      x.fillStyle = gr; x.fillText(ttl.text, 540, 1010);
      x.fillStyle = "#EEF0FA"; x.font = "400 30px " + B; x.fillText("Closest tradition: " + top.name, 540, 1062);
      x.textAlign = "left";
      AX.forEach(function (ax, i) {
        var col = i % 2, row = Math.floor(i / 2), px = 80 + col * 480, py = 1130 + row * 62;
        x.fillStyle = css3(i); x.beginPath(); x.arc(px + 8, py - 8, 8, 0, TAU); x.fill();
        x.fillStyle = "#EEF0FA"; x.font = "700 24px " + F; x.fillText(ax.name, px + 28, py);
        x.fillStyle = "#8E96B5"; x.font = "400 21px " + B; x.fillText(reading(ax, res.axes[i]), px + 28, py + 26);
      });
      x.fillStyle = "#5d6585"; x.font = "400 20px ui-monospace,Menlo,monospace"; x.fillText(S.encode(MODEL, res), 80, 1318);
      c.toBlob(function (b) {
        var a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = "neoaxes-bloom.png";
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1500);
      }, "image/png");
    }

    /* ---------- results: title, insights, buttons ---------- */
    function dots(i, j) { return '<span class="nb-dots"><i style="background:' + rgba(RGB[i], 0.75) + '"></i>' + (j !== i ? '<i style="background:' + rgba(RGB[j], 0.75) + '"></i>' : "") + "</span>"; }
    function currentRes() { return st.view || S.score(MODEL, ITEMS, st.answers, st.mode); }
    function enhanceResults() {
      var hero = app.querySelector(".nx-hero"); if (!hero || hero.getAttribute("data-nbdone")) return; hero.setAttribute("data-nbdone", "1");
      var res = currentRes(), ttl = titleFor(res), body = hero.children[1];
      if (body) body.insertAdjacentHTML("afterbegin", '<p class="note">You, in a few words</p><p class="nb-title" style="--g1:' + css3(ttl.i1) + ";--g2:" + css3(ttl.i2) + '">' + esc(ttl.text) + "</p>");
      var save = hero.querySelector('[data-nx="save"]');
      if (save && save.parentNode) {
        var row = save.parentNode, b1 = document.createElement("button"); b1.className = "btn small"; b1.setAttribute("data-nb", "card"); b1.textContent = "Download bloom card"; row.insertBefore(b1, save);
        if (window.AudioContext || window.webkitAudioContext) { var b2 = document.createElement("button"); b2.className = "btn small"; b2.setAttribute("data-nb", "sound"); b2.textContent = "Hear your bloom"; row.insertBefore(b2, save); }
      }
      var sig = signature(res), nu = st.view ? [] : nuances(res, ITEMS, st.answers);
      if (!sig.length && !nu.length) return;
      var h = '<section class="panel nb-insight"><h2><span>What makes your shape yours</span><em>from your answers</em></h2><div class="nb-cols">';
      h += "<div><h3>Signature combinations</h3>" + (sig.length ? '<ul class="nb-list">' + sig.map(function (s) { return "<li>" + dots(s.a, s.b) + "<span><b>" + esc(AX[s.a].name) + " and " + esc(AX[s.b].name.toLowerCase()) + "</b><small>" + esc(s.text) + "</small></span></li>"; }).join("") + "</ul>" : '<p class="nb-sub">No sharp pairing stands out. Your readings do not lean hard on two axes at once.</p>') + "</div>";
      h += "<div><h3>Where you pull both ways</h3>" + (nu.length ? '<ul class="nb-list">' + nu.map(function (n) {
        var ax = AX[n.i];
        return "<li>" + dots(n.i, n.i) + "<span><b>" + esc(ax.name) + "</b><q>“" + esc(n.pos.it.text) + "” <small>You answered " + LABELS[n.pos.r - 1].toLowerCase() + ", which leans " + esc(ax.right) + ".</small></q><q>“" + esc(n.neg.it.text) + "” <small>You answered " + LABELS[n.neg.r - 1].toLowerCase() + ", which leans " + esc(ax.left) + ".</small></q></span></li>";
      }).join("") + "</ul>" : '<p class="nb-sub">Your answers on every axis pointed the same way, so nothing here contradicts itself.</p>') + "</div></div></section>";
      hero.insertAdjacentHTML("afterend", h);
    }
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-nb]"); if (!t) return; var k = t.getAttribute("data-nb");
      if (k === "card") card(currentRes()); else if (k === "sound") sing(currentRes(), t);
    });

    /* entrance: animate a screen once, when it first appears */
    var shown = null, nbTimer = null;
    function run() {
      if (st.screen !== shown) { shown = st.screen; app.setAttribute("data-nban", "1"); clearTimeout(nbTimer); nbTimer = setTimeout(function () { app.removeAttribute("data-nban"); }, 1900); }
      if (st.screen === "results") enhanceResults();
    }
    new MutationObserver(run).observe(app, { childList: true }); run();
  }
})();
