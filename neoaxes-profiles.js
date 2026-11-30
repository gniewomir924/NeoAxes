/* NeoAxes profiles: the closest countries, movements and figures, each drawn as its own little flower.
   No photographs are used. A profile's flower is generated from its axis values, so you can compare its shape with yours.
   Country positions are the author's rough judgement of each country's policy and political culture. They are not survey data,
   and a country is not a person: read them as loose reference points. Movements and figures come from your closest traditions. */
(function () {
  "use strict";
  var AXIS_ORDER = ["ECON", "CULT", "LIB", "NAT", "ECOL", "INST", "TECH", "FORCE"];
  /* Values run -1 (left pole) to +1 (right pole) in AXIS_ORDER: Market-led/State-led, Traditional/Progressive, Liberty-first/Order-first,
     Cosmopolitan/National-first, Growth-first/Ecology-first, Institutionalist/Insurgent, Tech-cautious/Tech-forward, Peace-first/Strength-first. */
  var COUNTRIES = [
    { id: "SE", name: "Sweden", v: [0.55, 0.8, -0.3, -0.4, 0.5, -0.6, 0.3, -0.1] },
    { id: "DK", name: "Denmark", v: [0.5, 0.7, -0.1, 0.1, 0.5, -0.6, 0.3, 0.0] },
    { id: "NO", name: "Norway", v: [0.6, 0.7, -0.3, -0.2, 0.3, -0.6, 0.2, -0.1] },
    { id: "FI", name: "Finland", v: [0.5, 0.6, -0.2, -0.1, 0.4, -0.6, 0.4, 0.1] },
    { id: "NL", name: "Netherlands", v: [0.2, 0.7, -0.1, 0.0, 0.4, -0.3, 0.3, 0.0] },
    { id: "DE", name: "Germany", v: [0.3, 0.5, 0.0, -0.2, 0.5, -0.4, 0.1, -0.1] },
    { id: "FR", name: "France", v: [0.5, 0.4, 0.1, 0.1, 0.3, 0.1, 0.2, 0.3] },
    { id: "GB", name: "United Kingdom", v: [0.1, 0.5, 0.0, 0.0, 0.3, -0.2, 0.3, 0.3] },
    { id: "CH", name: "Switzerland", v: [-0.3, 0.3, -0.3, 0.3, 0.3, -0.6, 0.3, 0.0] },
    { id: "PL", name: "Poland", v: [0.1, -0.5, 0.2, 0.6, -0.2, 0.1, 0.2, 0.5] },
    { id: "HU", name: "Hungary", v: [0.0, -0.7, 0.5, 0.8, -0.3, 0.3, 0.0, 0.4] },
    { id: "RU", name: "Russia", v: [0.3, -0.8, 0.8, 0.8, -0.4, 0.4, 0.2, 0.9] },
    { id: "TR", name: "Turkey", v: [0.1, -0.6, 0.7, 0.7, -0.2, 0.3, 0.3, 0.7] },
    { id: "US", name: "United States", v: [-0.5, 0.1, -0.2, 0.3, -0.1, 0.3, 0.7, 0.7] },
    { id: "CA", name: "Canada", v: [0.2, 0.7, -0.2, -0.2, 0.3, -0.4, 0.3, 0.0] },
    { id: "MX", name: "Mexico", v: [0.1, -0.3, 0.1, 0.4, 0.0, 0.2, 0.1, 0.1] },
    { id: "BR", name: "Brazil", v: [0.1, -0.2, 0.2, 0.3, 0.1, 0.2, 0.2, 0.2] },
    { id: "AR", name: "Argentina", v: [0.3, 0.2, 0.0, 0.2, 0.0, 0.4, 0.1, 0.1] },
    { id: "CL", name: "Chile", v: [-0.3, 0.3, 0.0, 0.1, 0.2, 0.1, 0.2, 0.0] },
    { id: "CR", name: "Costa Rica", v: [0.3, 0.3, -0.3, -0.2, 0.7, -0.5, 0.1, -0.7] },
    { id: "ZA", name: "South Africa", v: [0.4, 0.1, 0.0, 0.1, 0.0, 0.1, 0.0, 0.0] },
    { id: "IL", name: "Israel", v: [-0.1, -0.2, 0.2, 0.6, 0.0, 0.2, 0.8, 0.9] },
    { id: "IR", name: "Iran", v: [0.4, -0.9, 0.9, 0.8, -0.2, 0.2, 0.0, 0.8] },
    { id: "SA", name: "Saudi Arabia", v: [0.2, -0.9, 0.9, 0.6, -0.4, -0.3, 0.4, 0.5] },
    { id: "IN", name: "India", v: [0.1, -0.4, 0.3, 0.6, -0.1, 0.0, 0.5, 0.5] },
    { id: "CN", name: "China", v: [0.6, -0.4, 0.9, 0.7, 0.1, -0.7, 0.8, 0.7] },
    { id: "VN", name: "Vietnam", v: [0.4, -0.5, 0.8, 0.6, 0.0, -0.5, 0.5, 0.4] },
    { id: "JP", name: "Japan", v: [-0.1, -0.1, 0.2, 0.5, 0.2, -0.3, 0.6, 0.1] },
    { id: "KR", name: "South Korea", v: [-0.1, 0.0, 0.2, 0.4, 0.1, 0.0, 0.8, 0.5] },
    { id: "SG", name: "Singapore", v: [-0.3, -0.2, 0.8, 0.1, 0.1, -0.7, 0.8, 0.4] },
    { id: "AU", name: "Australia", v: [0.0, 0.5, 0.1, 0.0, 0.1, -0.3, 0.3, 0.2] },
    { id: "NZ", name: "New Zealand", v: [0.1, 0.7, -0.2, -0.2, 0.4, -0.5, 0.3, -0.2] }
  ];
  var TAB_LABEL = { countries: "Countries", movements: "Movements", figures: "Figures" };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function init() { return window.__neoaxes || null; }
  function pct(x) { return Math.round(x * 100); }

  /** A generated flower, one petal per axis; petal length follows the value. Null values show as a short faint petal. */
  function flower(v, size, initials) {
    var n = v.length, R = 50, h = '<svg class="pf-svg" viewBox="-62 -62 124 124" width="' + size + '" height="' + size + '" aria-hidden="true">';
    h += '<circle r="' + R + '" class="pf-ring"/><circle r="' + R * 0.5 + '" class="pf-ring"/>';
    for (var i = 0; i < n; i++) {
      var val = v[i] === null || v[i] === undefined ? 0 : v[i], L = R * (0.2 + 0.8 * (val + 1) / 2), w = L * 0.36, dim = v[i] === null || v[i] === undefined;
      h += '<g transform="rotate(' + i * 360 / n + ')"><path class="pf-pet" style="--i:' + i + ";--c:var(--c-" + AXIS_ORDER[i] + ')" fill-opacity="' + (dim ? 0.12 : 0.55) + '" d="M0 0C' + w * 0.95 + " " + -L * 0.28 + " " + w * 0.75 + " " + -L * 0.78 + " 0 " + -L + "C" + -w * 0.75 + " " + -L * 0.78 + " " + -w * 0.95 + " " + -L * 0.28 + ' 0 0Z"/></g>';
    }
    h += '<circle r="' + (initials ? 13 : 7) + '" class="pf-core"/>' + (initials ? '<text class="pf-ini" y="4" text-anchor="middle">' + esc(initials) + "</text>" : "") + "</svg>";
    return h;
  }
  function initialsOf(name) { var p = name.replace(/\./g, "").split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
  function strongest(v) { var b = 0; v.forEach(function (x, i) { if (x !== null && (v[b] === null || Math.abs(x) > Math.abs(v[b]))) b = i; }); return b; }
  function ok(M) { return M.axes.length === AXIS_ORDER.length && M.axes.every(function (a, i) { return a.id === AXIS_ORDER[i]; }); }

  function card(name, sub, v, close, note, ini) {
    return '<article class="pf-card" style="--c:var(--c-' + AXIS_ORDER[strongest(v)] + ')"><div class="pf-fl">' + flower(v, 74, ini) + '</div><div class="pf-t"><b>' + esc(name) + "</b><span>" + esc(sub) + "</span>" +
      (close === null ? "" : '<i class="pf-bar" aria-hidden="true"><u style="width:' + pct(close) + '%"></u></i>') + (note ? "<em>" + esc(note) + "</em>" : "") + "</div></article>";
  }
  function gapNote(M, gaps) {
    if (!gaps || !gaps.length) return "";
    var g = gaps[0], ax = M.axes.filter(function (a) { return a.id === g.axis; })[0]; return "Differs most on " + ax.name.toLowerCase() + ": you are more " + (g.gap > 0 ? ax.right : ax.left).toLowerCase() + ".";
  }

  /** The panel. res = your result, ms = matched traditions (closest first). */
  function panel(res, ms) {
    var N = init(); if (!N || !ok(N.MODEL) || !ms || !ms.length) return "";
    var M = N.MODEL, S = N.S, yourV = res.axes.map(function (a) { return a.score; });
    var cm = S.match({ axes: M.axes, scoring: M.scoring, prototypes: COUNTRIES.map(function (c) { return { id: c.id, name: c.name, desc: "", v: c.v }; }) }, res).slice(0, 6), byId = {};
    COUNTRIES.forEach(function (c) { byId[c.id] = c; });
    var protoV = {}; M.prototypes.forEach(function (p) { protoV[p.id] = p.v; });
    var TR = window.TRAD || {}, mv = [], fg = [], seenM = {}, seenF = {}, take = [3, 2, 1], takeF = [4, 3, 2];
    ms.slice(0, 3).forEach(function (m, k) {
      var t = TR[m.id] || {}, v = protoV[m.id] || yourV;
      (t.m || []).slice(0, take[k]).forEach(function (x) { if (!seenM[x]) { seenM[x] = 1; mv.push({ name: x, via: m.name, close: m.closeness, v: v }); } });
      (t.f || []).slice(0, takeF[k]).forEach(function (x) { if (!seenF[x]) { seenF[x] = 1; fg.push({ name: x, via: m.name, close: m.closeness, v: v }); } });
    });
    var tabs = ["countries", "movements", "figures"].map(function (k, i) { return '<button type="button" role="tab" class="pf-tab" data-pf="' + k + '" aria-selected="' + (i === 0) + '">' + TAB_LABEL[k] + "</button>"; }).join("");
    return '<section class="panel pf" id="pf"><h3>Closest profiles</h3><p class="sub">Each profile is drawn as its own flower, so you can compare its shape with yours. Pictures are generated from the numbers; no photographs are used.</p>' +
      '<div class="pf-you">' + flower(yourV, 92) + '<p><b>Your flower</b><span>Petals point the way they do on the main flower. Look for profiles with a similar outline.</span></p></div>' +
      '<div class="pf-tabs" role="tablist" aria-label="Kinds of profile">' + tabs + "</div>" +
      '<div class="pf-grid" data-pf-panel="countries" role="tabpanel">' + cm.map(function (m) { var c = byId[m.id]; return card(c.name, m.id + " · " + pct(m.closeness) + "% close", c.v, m.closeness, gapNote(M, m.gaps)); }).join("") + "</div>" +
      '<div class="pf-grid" data-pf-panel="movements" role="tabpanel" hidden>' + mv.map(function (x) { return card(x.name, "via " + x.via, x.v, x.close, ""); }).join("") + "</div>" +
      '<div class="pf-grid" data-pf-panel="figures" role="tabpanel" hidden>' + fg.map(function (x) { return card(x.name, "via " + x.via, x.v, x.close, "", initialsOf(x.name)); }).join("") + "</div>" +
      '<p class="pf-note" id="pf-note">Countries are rough reference points based on the author’s judgement of policy and political culture, not survey data, and a country is not a person.</p></section>';
  }
  var NOTES = {
    countries: "Countries are rough reference points based on the author’s judgement of policy and political culture, not survey data, and a country is not a person.",
    movements: "Movements and figures come from your closest traditions. Being associated with a tradition does not mean someone shared every one of your views.",
    figures: "Movements and figures come from your closest traditions. Being associated with a tradition does not mean someone shared every one of your views."
  };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".pf-tab"); if (!b) return; var root = b.closest(".pf"), k = b.getAttribute("data-pf");
    root.querySelectorAll(".pf-tab").forEach(function (t) { t.setAttribute("aria-selected", String(t === b)); });
    root.querySelectorAll("[data-pf-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-pf-panel") !== k; });
    var n = document.getElementById("pf-note"); if (n) n.textContent = NOTES[k];
  });

  var css = document.createElement("style");
  css.textContent =
    ".pf-you{display:flex;align-items:center;gap:1rem;margin:0 0 1.1rem}.pf-you p{margin:0}.pf-you b{display:block;font:800 1.05rem var(--font-display)}.pf-you span{color:var(--muted);font-size:.85rem}" +
    ".pf-tabs{display:flex;gap:.4rem;margin:0 0 1rem;flex-wrap:wrap}.pf-tab{font:600 .85rem var(--font-body);color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:99px;padding:.5rem .95rem;cursor:pointer;transition:background .2s,color .2s,border-color .2s}.pf-tab:hover{color:var(--ink,#eef0fa)}.pf-tab[aria-selected=true]{color:#0a0c18;background:#eef0fa;border-color:#eef0fa}" +
    ".pf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.7rem}.pf-grid[hidden]{display:none}" +
    ".pf-card{display:flex;gap:.8rem;align-items:center;padding:.7rem .8rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.03);transition:border-color .2s,background .2s,transform .25s}.pf-card:hover{border-color:color-mix(in srgb,var(--c) 70%,transparent);background:color-mix(in srgb,var(--c) 8%,transparent);transform:translateY(-2px)}" +
    ".pf-fl{flex:0 0 auto;display:grid;place-items:center}.pf-svg{overflow:visible;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}.pf-card:hover .pf-svg{transform:scale(1.14) rotate(10deg)}" +
    ".pf-ring{fill:none;stroke:rgba(170,180,230,.18);stroke-width:.8}.pf-pet{fill:var(--c);stroke:var(--c);stroke-width:1.2;stroke-opacity:.95}.pf-core{fill:rgba(255,255,255,.9)}.pf-ini{font:800 11px var(--font-display);fill:#0a0c18}" +
    ".pf-t{min-width:0}.pf-t b{display:block;font:800 1rem var(--font-display);letter-spacing:-.01em}.pf-t span{display:block;font:500 .7rem var(--font-mono);color:var(--muted);margin:.15rem 0 .4rem;letter-spacing:.04em}.pf-bar{display:block;height:4px;border-radius:3px;background:rgba(160,170,220,.16);overflow:hidden}.pf-bar u{display:block;height:100%;background:var(--c);border-radius:3px}.pf-t em{display:block;margin-top:.4rem;font-style:normal;font-size:.78rem;color:#9aa2c2;line-height:1.35}" +
    ".pf-note{margin:1rem 0 0;font-size:.8rem;color:#8d95b3}" +
    "@media(prefers-reduced-motion:no-preference){@keyframes pfpet{from{transform:scale(0)}}.pf-grid:not([hidden]) .pf-pet{transform-origin:0 0;animation:pfpet .7s cubic-bezier(.2,1.3,.4,1) backwards;animation-delay:calc(var(--i)*45ms)}}";
  document.head.appendChild(css);
  window.NeoProfiles = { panel: panel, flower: flower, COUNTRIES: COUNTRIES, AXIS_ORDER: AXIS_ORDER };
})();
