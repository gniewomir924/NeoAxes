/* NeoMind profiles: the closest schools, movements and circles, and thinkers, each drawn as its own little flower.
   Load it after neoaxes-mind.js and neoaxes-profiles.js. It reads the result code on the NeoMind results screen,
   so neoaxes-mind.js needs no change. No photographs are used: every flower is generated from the numbers.
   The movements and circles are loose associations drawn from how historians of philosophy usually describe each school. */
(function () {
  "use strict";
  var NM = window.NeoMind, P = window.NeoProfiles, D = window.NEO_MIND, app = document.getElementById("app");
  if (!NM || !NM.engine || !P || !P.flower || !D || !app) return;
  var AX = D.axes, NA = AX.length, PAL = P.AXIS_ORDER;
  /* NeoMind axes borrow the political palette, so petal j of a profile flower has the colour of the axis whose colour is PAL[j]. */
  var PORD = PAL.map(function (c) { for (var i = 0; i < NA; i++) if (AX[i].c === c) return i; return -1; });
  if (NA !== PAL.length || PORD.some(function (i) { return i < 0; })) return;

  /* Movements, circles and traditions linked with each school, by school id. */
  var MOVEMENTS = {
    platonism: ["Plato’s Academy", "The Cambridge Platonists", "The Florentine Platonic Academy"],
    aristotle: ["The Lyceum (Peripatetic school)", "Scholastic Aristotelianism", "The modern virtue-ethics revival"],
    stoicism: ["The Stoa of Athens", "Roman Stoicism", "Modern Stoicism"],
    kant: ["The Marburg school of Neo-Kantianism", "The Southwest German (Baden) school", "Kantian constructivism"],
    utilitarian: ["The Philosophical Radicals", "The Cambridge utilitarians", "Effective altruism"],
    humean: ["The Scottish Enlightenment", "Moral sentimentalism", "British empiricism"],
    naturalism: ["The Vienna Circle", "Naturalised epistemology", "Neurophilosophy"],
    cartesian: ["Cartesianism", "Mersenne’s Paris circle", "Occasionalism"],
    existentialism: ["The Paris existentialists", "The Les Temps modernes circle", "Christian existentialism"],
    absurdism: ["The Algiers circle around Camus", "The Theatre of the Absurd"],
    nihilism: ["Russian nihilism", "Moral error theory"],
    buddhism: ["Madhyamaka", "Yogācāra", "The Kyoto School"],
    pragmatism: ["The Metaphysical Club", "The Chicago school of pragmatism", "Neo-pragmatism"],
    skepticism: ["The Pyrrhonist school", "The Academic skeptics", "Renaissance skepticism"],
    idealism: ["German Idealism", "British Idealism", "The Jena Romantics"],
    contract: ["The Enlightenment contractarians", "Rawlsian liberalism", "Scanlonian contractualism"],
    thomism: ["Scholasticism", "The School of Salamanca", "Neo-Thomism"],
    illusionism: ["Neurophilosophy", "Eliminative materialism", "Illusionism in consciousness studies"]
  };
  var TAB = [["schools", "Schools"], ["movements", "Movements and circles"], ["figures", "Thinkers"]];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(x) { return Math.round(x * 100); }
  function byPalette(list) { return PORD.map(function (i) { return list[i]; }); }
  function initialsOf(name) { var p = name.replace(/\./g, "").split(/\s+/); return p.length > 1 ? (p[0][0] + p[p.length - 1][0]).toUpperCase() : p[0].slice(0, 2).replace(/^./, function (c) { return c.toUpperCase(); }); }
  function plain(name) { return name.replace(/\s*\([^)]*\)\s*$/, ""); }

  /** One profile card in the same markup as the political results, so it shares that look and animation. */
  function card(name, sub, v, close, note, ini) {
    var pv = byPalette(v), b = 0;
    pv.forEach(function (x, i) { if (x !== null && (pv[b] === null || Math.abs(x) > Math.abs(pv[b]))) b = i; });
    return '<article class="pf-card" style="--c:var(--c-' + PAL[b] + ')"><div class="pf-fl">' + P.flower(pv, 74, ini) + '</div><div class="pf-t"><b>' + esc(name) + "</b><span>" + esc(sub) + "</span>" +
      '<i class="pf-bar" aria-hidden="true"><u style="width:' + pct(close) + '%"></u></i>' + (note ? "<em>" + esc(note) + "</em>" : "") + "</div></article>";
  }
  function gapNote(m) {
    var g = m.gaps && m.gaps[0]; if (!g || Math.abs(g.gap) < 0.2) return "";
    var ax = AX[g.axis]; return "Differs most on " + ax.name.toLowerCase() + ": you are more " + (g.gap > 0 ? ax.R : ax.L).toLowerCase() + ".";
  }

  function build(code) {
    var res = NM.engine.decode(code); if (!res) return "";
    var ms = NM.engine.match(res); if (!ms.length) return "";
    var yourV = res.axes.map(function (a) { return a.score; });
    var schools = ms.slice(0, 6).map(function (m) { return card(m.s.name, pct(m.closeness) + "% close", m.s.v, m.closeness, gapNote(m)); });
    var mv = [], fg = [], seenM = {}, seenF = {}, takeM = [3, 2, 2], takeF = [4, 3, 2];
    ms.slice(0, 3).forEach(function (m, k) {
      (MOVEMENTS[m.s.id] || []).slice(0, takeM[k]).forEach(function (x) { if (!seenM[x]) { seenM[x] = 1; mv.push(card(x, "via " + m.s.name, m.s.v, m.closeness, "")); } });
      (m.s.who || []).slice(0, takeF[k]).forEach(function (x) { var n = plain(x); if (!seenF[n]) { seenF[n] = 1; fg.push(card(n, "via " + m.s.name, m.s.v, m.closeness, "", initialsOf(n))); } });
    });
    var lists = { schools: schools, movements: mv, figures: fg };
    var tabs = TAB.map(function (t, i) { return '<button type="button" role="tab" class="pf-tab" data-pf="' + t[0] + '" aria-selected="' + (i === 0) + '">' + t[1] + "</button>"; }).join("");
    var grids = TAB.map(function (t, i) { return '<div class="pf-grid" data-pf-panel="' + t[0] + '" role="tabpanel"' + (i ? " hidden" : "") + ">" + lists[t[0]].join("") + "</div>"; }).join("");
    return '<section class="panel pf mn-pf" id="mp"><h3>Closest profiles</h3><p class="sub">Each profile is drawn as its own flower, with the same petal colours as your NeoMind flower, so you can compare shapes. Pictures are generated from the numbers; no photographs are used.</p>' +
      '<div class="pf-you">' + P.flower(byPalette(yourV), 92) + '<p><b>Your flower</b><span>Petals point the way they do on the main flower. Look for profiles with a similar outline.</span></p></div>' +
      '<div class="pf-tabs" role="tablist" aria-label="Kinds of profile">' + tabs + "</div>" + grids +
      '<p class="pf-note">Movements, circles and thinkers come from your closest schools, and the links are loose. Many thinkers belonged to several schools or changed their minds, so being named here does not mean someone shared every one of your views.</p></section>';
  }

  /** Adds the panel after "Closest schools of thought" whenever the NeoMind results screen is drawn. */
  function run() {
    if (document.body.dataset.screen !== "mind-results") return;
    var root = app.querySelector(".mn-results"); if (!root || root.querySelector("#mp")) return;
    var codeEl = root.querySelector(".codebox code"); if (!codeEl) return;
    var after = null;
    [].forEach.call(root.children, function (el) { var h = el.querySelector && el.querySelector("h3"); if (h && /^Closest schools of thought/.test(h.textContent)) after = el; });
    if (!after) return;
    var html = build(codeEl.textContent.trim()); if (html) after.insertAdjacentHTML("afterend", html);
  }
  new MutationObserver(run).observe(app, { childList: true });
  run();
})();
