/* NeoAxes cabinet: "Your ideal government", a round table seated from your own result.
   A leader and a deputy are the two figures closest to you overall. Each of the eight ministries is tied to one axis and goes to
   the not-yet-seated figure who sits nearest you on that axis while staying close overall. Figure positions are the author's rough
   editorial placements (see neoaxes-figures.js), so this is a thought experiment about ideas, never an endorsement of anyone. */
(function () {
  "use strict";
  var N = window.__neoaxes;
  /* axis id -> ministry. The order is only a fallback; seats are filled starting with the axes you feel most strongly about. */
  var PORTFOLIO = {
    ECON: "Minister of the Economy", CULT: "Minister of Culture & Society", LIB: "Minister of Justice", NAT: "Foreign Minister",
    ECOL: "Minister of Environment", INST: "Minister of Reform", TECH: "Minister of Science & Technology", FORCE: "Minister of Defence"
  };
  /* seat order around the table, clockwise from the top: leader, deputy, then ministries alternating sides for balance */
  var RING = ["LEAD", "ECON", "CULT", "LIB", "NAT", "DEPUTY", "FORCE", "TECH", "INST", "ECOL"];
  var POOL = 45;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function slug(n) { return window.NeoFigSlug ? window.NeoFigSlug(n.replace(/\s*\(.*\)\s*$/, "")) : n.toLowerCase().replace(/[^a-z0-9]+/g, "-"); }
  function initials(n) {
    var w = n.replace(/\s*\(.*\)\s*$/, "").split(" ").filter(function (x) { return /^[A-ZÀ-Ž]/.test(x); });
    return w.length > 1 ? w[0].charAt(0) + w[w.length - 1].charAt(0) : w.map(function (x) { return x.charAt(0); }).join("");
  }
  function shortName(n) { return n.replace(/\s*\(.*\)\s*$/, ""); }

  /** Pure seat assignment. Returns [{key, role, name, v, axis?, why}] or [] when too few axes are answered. */
  function assemble(M, res, ranked) {
    var sc = res.axes.map(function (a) { return a.score; });
    var answered = sc.filter(function (x) { return x !== null; }).length;
    if (answered < 3 || !ranked || ranked.length < 4) return [];
    var seats = [], used = {};
    function take(m) { used[m.name] = 1; return m; }
    var lead = take(ranked[0]), dep = take(ranked[1]);
    seats.push({ key: "LEAD", role: "Political leader", name: lead.name, v: lead.v, close: lead.closeness, why: "Closest figure to your overall position." });
    seats.push({ key: "DEPUTY", role: "Deputy leader", name: dep.name, v: dep.v, close: dep.closeness, why: "Second closest figure to your overall position." });
    var pool = ranked.slice(0, POOL);
    var order = M.axes.map(function (a, i) { return i; }).filter(function (i) { return sc[i] !== null; })
      .sort(function (a, b) { return Math.abs(sc[b]) - Math.abs(sc[a]); });
    order.forEach(function (i) {
      var best = null, bs = -9;
      pool.forEach(function (m) {
        if (used[m.name]) return;
        var s = m.closeness - 0.8 * Math.abs(m.v[i] - sc[i]);
        if (s > bs) { bs = s; best = m; }
      });
      if (!best) return;
      take(best);
      var ax = M.axes[i], pole = sc[i] > 0.15 ? ax.right : sc[i] < -0.15 ? ax.left : null;
      seats.push({
        key: ax.id, axis: i, role: PORTFOLIO[ax.id] || ax.name, name: best.name, v: best.v, close: best.closeness,
        why: pole ? "You lean " + pole.toLowerCase() + " on " + ax.name.toLowerCase() + ", and so do they." : "You sit near the middle on " + ax.name.toLowerCase() + ", and so do they."
      });
    });
    return seats;
  }

  function seatHtml(s, pos, idx) {
    var col = s.axis != null ? "var(--c-" + s.key + ")" : "var(--accent)";
    var x = 50 + 39 * Math.sin(pos), y = 50 - 39 * Math.cos(pos);
    return '<li class="cab-seat' + (s.key === "LEAD" ? " lead" : "") + '" style="left:' + x.toFixed(2) + "%;top:" + y.toFixed(2) + "%;--c:" + col + ";--d:" + (idx * 90) + 'ms">' +
      '<span class="fig" data-ini="' + esc(initials(s.name)) + '"><img src="figures/thumbs/' + slug(s.name) + '.jpg" alt="" loading="lazy" decoding="async"></span>' +
      '<b class="cab-n">' + esc(shortName(s.name)) + '</b><span class="cab-r">' + esc(s.role) + "</span></li>";
  }

  function panel(res) {
    if (!N || !window.NeoFigures) return "";
    var seats;
    try { seats = assemble(N.MODEL, res, window.NeoFigures.match(N.S, res)); } catch (e) { return ""; }
    if (!seats.length) return "";
    var by = {}; seats.forEach(function (s) { by[s.key] = s; });
    var ring = RING.filter(function (k) { return by[k]; });
    var table = ring.map(function (k, i) { return seatHtml(by[k], (i / ring.length) * 2 * Math.PI, i); }).join("");
    var why = seats.map(function (s) {
      return "<li><b>" + esc(s.role) + ":</b> " + esc(shortName(s.name)) + " <span>" + esc(s.why) + "</span></li>";
    }).join("");
    return '<section class="panel cab" id="cabinet" data-locked="1"><h3>Your ideal government</h3>' +
      '<p class="sub">If a table were set from your answers, these are the figures whose positions come closest to yours. A leader and deputy for your overall outlook, then one minister for each axis.</p>' +
      '<div class="cab-table"><div class="cab-disc" aria-hidden="true"></div><ol class="cab-ring">' + table + "</ol>" +
      '<button type="button" class="btn primary cab-open" data-cab="open">Seat my government</button></div>' +
      '<details class="cab-why"><summary>Why these picks</summary><ul>' + why + "</ul></details>" +
      '<p class="muted cab-note">A thought experiment about ideas, not an endorsement. Figures are placed on the axes by the author\'s rough judgement, and several held views or did things you would reject; the table matches positions, not character or record.</p></section>';
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-cab=open]"); if (!b) return;
    var root = b.closest(".cab"); if (root) root.removeAttribute("data-locked");
  });

  var css = document.createElement("style");
  css.textContent =
    ".cab-table{position:relative;width:min(100%,640px);aspect-ratio:1;margin:1rem auto .6rem}" +
    ".cab-disc{position:absolute;inset:21%;border-radius:50%;background:radial-gradient(circle at 50% 35%,rgba(255,255,255,.09),rgba(255,255,255,.02) 70%);border:1px solid var(--line);box-shadow:0 0 0 10px rgba(255,255,255,.025),inset 0 0 40px rgba(0,0,0,.35)}" +
    ".cab-ring{list-style:none;margin:0;padding:0}" +
    ".cab-seat{position:absolute;width:21%;transform:translate(-50%,-50%);text-align:center;display:flex;flex-direction:column;align-items:center;gap:.18rem;transition:filter .6s ease var(--d),opacity .6s ease var(--d),transform .6s cubic-bezier(.3,1.3,.5,1) var(--d)}" +
    ".cab-seat .fig{width:62%;aspect-ratio:1;border-radius:50%;margin:0;border:2px solid var(--c);box-shadow:0 0 18px -4px var(--c)}" +
    ".cab-seat.lead .fig{width:74%}.cab-seat .fig img{object-position:50% 18%}.cab-seat .fig::before{font-size:clamp(.8rem,2.6vw,1.2rem)}" +
    ".cab-n{font:800 clamp(.5rem,1.7vw,.74rem)/1.15 var(--font-display);letter-spacing:.04em;text-transform:uppercase;overflow-wrap:anywhere}" +
    ".cab-r{font:500 clamp(.48rem,1.5vw,.66rem)/1.15 var(--font-body);color:var(--c)}" +
    ".cab[data-locked] .cab-seat:not(.lead){filter:blur(7px) saturate(.6);opacity:.55;transform:translate(-50%,-50%) scale(.92)}" +
    ".cab[data-locked] .cab-seat.lead{filter:none}.cab:not([data-locked]) .cab-open{display:none}.cab-open:hover:not(:disabled){transform:none}" +
    ".cab-open{position:absolute;inset:0;margin:auto;height:fit-content;width:36%;white-space:normal;padding:.6rem .5rem;font-size:clamp(.62rem,2vw,.9rem)}" +
    ".cab-why{margin:.4rem 0}.cab-why summary{cursor:pointer;font-weight:600}.cab-why ul{margin:.5rem 0 0;padding-left:1.1rem}.cab-why li{margin:.3rem 0}.cab-why li span{color:var(--muted)}" +
    ".cab-note{font-size:.78rem;margin:.6rem 0 0}" +
    "@media (prefers-reduced-motion:reduce){.cab-seat{transition:none}}";
  document.head.appendChild(css);

  window.NeoCabinet = { panel: panel, assemble: assemble, PORTFOLIO: PORTFOLIO };
})();
