/* NeoAxes skin v3. Load it right BELOW the </script> that closes the data block (the one holding ITEMS_RAW),
   so the 100-statement deep reading can be added before the test starts. */
(function () {
  "use strict";
  var NEW = [
    ["E9","ECON",1,"Workers should have a legal right to a say in how large companies are run."],
    ["E10","ECON",-1,"Minimum wage laws tend to cost jobs more than they help low-paid workers."],
    ["E11","ECON",1,"Housing is a basic need, so government should build and own a substantial amount of it."],
    ["E12","ECON",-1,"The state should sell publicly owned companies to private buyers wherever it can."],
    ["E13","ECON",1,"Wealth should be taxed as well as income."],
    ["E14","ECON",-1,"Unequal outcomes are acceptable as long as everyone has a fair chance to compete."],
    ["E15","ECON",1,"Strong trade unions are good for the economy as a whole."],
    ["E16","ECON",-1,"Business owners deserve to keep most of the profit their ventures create."],
    ["E17","ECON",1,"Every citizen should receive a basic income from the state, whether or not they work."],
    ["C9","CULT",1,"Schools should teach children to question traditions, not just inherit them."],
    ["C10","CULT",-1,"National and religious holidays should shape the school calendar and public life."],
    ["C11","CULT",1,"Gender identity is something each person should be free to define for themselves."],
    ["C12","CULT",-1,"Marriage is best understood as a lasting commitment between a man and a woman."],
    ["C13","CULT",1,"Art and media should be free to challenge or mock religious beliefs."],
    ["C14","CULT",-1,"Parents, not schools, should decide what children learn about sex and relationships."],
    ["C15","CULT",1,"Children should be taught that many family arrangements are equally valid."],
    ["C16","CULT",-1,"Modern life has lost something valuable by drifting away from older ways of living."],
    ["C17","CULT",1,"Terminally ill adults should be allowed to choose an assisted death."],
    ["L9","LIB",1,"Surveillance cameras in public spaces are worth it for the safety they bring."],
    ["L10","LIB",-1,"Citizens should be free to own and read any material, however controversial."],
    ["L11","LIB",1,"Judges should be more willing to imprison repeat offenders."],
    ["L12","LIB",-1,"Drug use should be treated as a health matter rather than a crime."],
    ["L13","LIB",1,"The state should be able to restrict public gatherings that might turn disorderly."],
    ["L14","LIB",-1,"Police should be overseen more tightly by independent bodies."],
    ["L15","LIB",1,"Compulsory national service would be good for young people and for society."],
    ["L16","LIB",-1,"People should be free to make risky personal choices without state interference."],
    ["L17","LIB",1,"Strict rules about public behaviour make a community more pleasant to live in."],
    ["N9","NAT",1,"Citizenship should be hard to obtain and based on long attachment to the country."],
    ["N10","NAT",-1,"People should be free to live and work in any country they choose."],
    ["N11","NAT",1,"A country should put its own citizens first when allocating jobs and housing."],
    ["N12","NAT",-1,"Rich countries should give much more development aid to poorer ones."],
    ["N13","NAT",1,"Foreign companies should face limits on buying land and key industries here."],
    ["N14","NAT",-1,"Countries should share decision-making power with regional bodies such as the EU."],
    ["N15","NAT",1,"Newcomers should be expected to adopt the national culture and leave much of their old one behind."],
    ["N16","NAT",-1,"National borders matter less than the common interests of all humanity."],
    ["N17","NAT",1,"The national flag, anthem and history deserve special pride and protection."],
    ["G9","ECOL",1,"Governments should phase out petrol and diesel cars within the next two decades."],
    ["G10","ECOL",-1,"Strict climate targets would do more harm to jobs than good for the planet."],
    ["G11","ECOL",1,"Governments should encourage people to eat less meat."],
    ["G12","ECOL",-1,"Individuals should be free to travel and consume as they like, whatever the environmental cost."],
    ["G13","ECOL",1,"The interests of future generations should limit what we do to the environment today."],
    ["G14","ECOL",-1,"Concern about environmental damage is often exaggerated."],
    ["G15","ECOL",1,"Large infrastructure projects should be blocked if they seriously harm wildlife."],
    ["G16","ECOL",-1,"Economic growth is the best route to a cleaner environment in the long run."],
    ["I9","INST",1,"Major decisions are mostly made by powerful interests behind closed doors."],
    ["I10","INST",-1,"Independent regulators and central banks should be kept free from political pressure."],
    ["I11","INST",1,"Politics needs outsiders who have no experience of the existing system."],
    ["I12","INST",-1,"Established parties, whatever their flaws, are still the best way to run a country."],
    ["I13","INST",1,"Elected leaders should be able to override the courts when they have a clear public mandate."],
    ["I14","INST",-1,"Constitutional limits on government are worth keeping even when they slow popular reforms."],
    ["I15","INST",1,"Official accounts from governments and experts deserve more suspicion than they get."],
    ["I16","INST",-1,"Scientific and statistical agencies can generally be trusted to report honestly."],

    ["E18","ECON",1,"Employees should have a formal role in choosing representatives to the boards of large companies."],
    ["E19","ECON",-1,"Competition between private providers is usually the best way to improve public services."],
    ["E20","ECON",1,"Government should guarantee a basic level of income for people who cannot find paid work."],
    ["E21","ECON",-1,"Businesses should face fewer regulations when those rules add costs without clear public benefits."],
    ["E22","ECON",1,"Public investment should be used to reduce economic inequalities between regions."],
    ["E23","ECON",-1,"Price controls usually create more problems than they solve."],
    ["E24","ECON",1,"Large companies should be required to share a meaningful part of their profits with employees."],
    ["E25","ECON",-1,"Private savings and pensions should play a larger role than state-provided retirement benefits."],
    ["C18","CULT",1,"Schools should give more attention to perspectives that have been overlooked in the past."],
    ["C19","CULT",-1,"Public institutions should avoid changing long-established customs too quickly."],
    ["C20","CULT",1,"Adults should be free to form families in whatever arrangements suit them, provided everyone involved consents."],
    ["C21","CULT",-1,"A shared set of traditional values is important for social stability."],
    ["C22","CULT",1,"Publicly funded art should be allowed to challenge widely held moral beliefs."],
    ["C23","CULT",-1,"Schools should place greater emphasis on teaching national and religious heritage."],
    ["C24","CULT",1,"Social expectations should adapt as people develop new ideas about identity and relationships."],
    ["C25","CULT",-1,"Rapid changes in social norms can weaken bonds between generations."],
    ["L18","LIB",1,"Police should be able to impose temporary restrictions during serious public disturbances."],
    ["L19","LIB",-1,"Peaceful demonstrations should be allowed even when they cause major disruption."],
    ["L20","LIB",1,"Courts should be able to impose strict limits on the activities of groups that repeatedly organise political violence."],
    ["L21","LIB",-1,"Government monitoring of private communications should be exceptional and subject to independent approval."],
    ["L22","LIB",1,"Public safety sometimes justifies requiring permits for large public gatherings."],
    ["L23","LIB",-1,"People should be free to criticise public officials without fear of legal retaliation."],
    ["L24","LIB",1,"Schools and public services should enforce clear rules of conduct even when some people consider them too strict."],
    ["L25","LIB",-1,"The state should avoid regulating private behaviour when it does not harm other people."],
    ["N18","NAT",1,"A country's government should retain final control over its immigration policy."],
    ["N19","NAT",-1,"People who live in different countries should have equal opportunities to work and study across borders."],
    ["N20","NAT",1,"Public procurement should give preference to businesses based in the country when other factors are equal."],
    ["N21","NAT",-1,"International institutions should have a stronger role in coordinating responses to global problems."],
    ["N22","NAT",1,"A country should be able to limit foreign ownership of strategically important infrastructure."],
    ["N23","NAT",-1,"A person's rights should not depend heavily on the country in which they were born."],
    ["N24","NAT",1,"National governments should be cautious about transferring powers to international organisations."],
    ["N25","NAT",-1,"Cross-border cultural exchange generally strengthens societies."],
    ["G17","ECOL",1,"Governments should make public transport a priority even when it requires substantial public spending."],
    ["G18","ECOL",-1,"Environmental rules should not prevent projects that provide major economic benefits unless the damage is severe."],
    ["G19","ECOL",1,"Companies should be responsible for the environmental costs created by their products throughout their life cycle."],
    ["G20","ECOL",-1,"People should not have to accept noticeably higher everyday costs to meet ambitious environmental targets."],
    ["G21","ECOL",1,"Protecting biodiversity should be a central goal when governments plan land use."],
    ["G22","ECOL",-1,"Reliable and affordable energy should take priority when environmental policies would make energy scarce."],
    ["G23","ECOL",1,"Governments should invest heavily in repairing ecosystems damaged by human activity."],
    ["G24","ECOL",-1,"Economic development should generally take priority in poorer regions, even if environmental standards are less strict."],
    ["G25","ECOL",1,"Reducing waste and material consumption should be a public policy goal, not just a personal choice."],
    ["I17","INST",1,"Major public institutions need fundamental reform rather than small adjustments."],
    ["I18","INST",-1,"Independent courts and oversight bodies should be protected from pressure by elected governments."],
    ["I19","INST",1,"New political movements can represent citizens better than long-established parties."],
    ["I20","INST",-1,"Stable democratic institutions are usually more reliable than sudden political experiments."],
    ["I21","INST",1,"Citizens should have more direct ways to challenge decisions made by political leaders."],
    ["I22","INST",-1,"Public policy should rely heavily on independent research and professional expertise."],
    ["I23","INST",1,"When political institutions repeatedly fail, replacing their structure can be better than preserving it."],
    ["I24","INST",-1,"Constitutional procedures should be followed even when they delay popular reforms."],
    ["I25","INST",1,"Political parties and public institutions should be more open to pressure from grassroots movements."],
  ];
  if (typeof ITEMS_RAW !== "undefined" && !window.__neoaxes && !ITEMS_RAW.some(function (i) { return i.id === "E9"; }))
    NEW.forEach(function (r) { ITEMS_RAW.push({ id: r[0], axis: r[1], key: r[2], text: r[3] }); });
  function nxStart() {
/* NeoAxes skin: replaces the five answer dots with a dial, and draws a sigil that forms as you answer.
   Scoring, items and model are untouched. Load after the main script: <script src="neoaxes-skin.js"></script> */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;
  var app = document.getElementById("app"), st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS, BY = {};
  ITEMS.forEach(function (i) { BY[i.id] = i; });
  var WORDS = ["Strongly disagree", "Disagree", "Neutral or unsure", "Agree", "Strongly agree"];
  var C = 160, R = 118, sync = null, liveHost = null, liveUp = null;

  var css = document.createElement("style");
  css.textContent =
    ".quiz.nx{position:relative}" +
    ".quiz.nx .answers,.quiz.nx .ends,.quiz.nx .caption{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    ".nx-stage{--c:var(--accent);display:grid;grid-template-columns:minmax(0,320px) minmax(0,190px);gap:clamp(20px,5vw,56px);align-items:center;margin-top:clamp(20px,4vw,40px)}" +
    ".nx-dial{position:relative;width:100%;max-width:320px;aspect-ratio:1}" +
    ".nx-dial svg{width:100%;height:100%;display:block;overflow:visible;touch-action:none;cursor:grab;user-select:none}" +
    ".nx-stage.drag .nx-dial svg{cursor:grabbing}" +
    ".nx-trk{fill:none;stroke:var(--line);stroke-width:14;stroke-linecap:round}" +
    ".nx-fill{fill:none;stroke:var(--c);stroke-width:14;stroke-linecap:round}" +
    ".nx-notch{fill:var(--surface);stroke:var(--muted);stroke-width:2}" +
    ".nx-notch.on{fill:var(--c);stroke:var(--c)}" +
    ".nx-num{font:500 12px var(--font-mono);fill:var(--muted);text-anchor:middle}" +
    ".nx-knob{fill:var(--bg);stroke:var(--c);stroke-width:5;filter:drop-shadow(0 2px 5px rgb(0 0 0/.3))}" +
    ".nx-stage.set .nx-knob{fill:var(--c)}" +
    ".nx-read{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;text-align:center;pointer-events:none;padding:0 22%}" +
    ".nx-read b{font:700 1.5rem/1.1 var(--font-display);letter-spacing:-.02em;text-wrap:balance}" +
    ".nx-read span{font-size:var(--t-xs);color:var(--muted);margin-top:6px;min-height:1.2em}" +
    ".nx-side{max-width:190px}.nx-cap{font-size:var(--t-sm);color:var(--muted);margin-top:10px}" +
    ".nx-sig{width:100%;height:auto;display:block;overflow:visible}" +
    ".nx-hero{display:grid;grid-template-columns:minmax(0,400px) minmax(0,1fr);gap:clamp(20px,4vw,48px);align-items:center;margin-bottom:clamp(18px,3vw,32px)}" +
    ".nx-name{font:800 clamp(2rem,6vw,3.6rem)/.95 var(--font-display);letter-spacing:-.035em;font-stretch:85%;margin:6px 0 14px}" +
    "@media(max-width:860px){.nx-hero,.nx-stage{grid-template-columns:minmax(0,1fr)}.nx-dial{margin:0 auto}.nx-side{margin:0 auto;max-width:160px}}" +
    "@media(prefers-reduced-motion:no-preference){.nx-kg{transition:transform .2s cubic-bezier(.3,1.4,.5,1)}.nx-stage.drag .nx-kg{transition:none}" +
    ".nx-fill{transition:d .2s}.nx-sig path{transition:d .6s cubic-bezier(.2,.8,.2,1),opacity .4s}}";
  document.head.appendChild(css);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function xy(th, r) { var a = th * Math.PI / 180; return [C + r * Math.sin(a), C - r * Math.cos(a)]; }
  function arc(a, b) {
    if (Math.abs(b - a) < 0.5) return "";
    var p = xy(a, R), q = xy(b, R);
    return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + "A" + R + " " + R + " 0 " + (b - a > 180 ? 1 : 0) + " 1 " + q[0].toFixed(1) + " " + q[1].toFixed(1);
  }

  /* ---------- sigil: one petal per axis; length = position between its poles, dashed ring = centre ---------- */
  function petal(c, R0, i, s) {
    var ph = (-90 + i * 60) * Math.PI / 180, r = R0 * (0.6 + 0.4 * s);
    function pt(rr, a) { return (c + rr * Math.cos(a)).toFixed(1) + " " + (c + rr * Math.sin(a)).toFixed(1); }
    return "M" + c + " " + c + "Q" + pt(r * 0.62, ph - 0.55) + " " + pt(r, ph) + "Q" + pt(r * 0.62, ph + 0.55) + " " + c + " " + c + "Z";
  }
  function buildSigil(host, size, labels) {
    var c = size / 2, R0 = size * (labels ? 0.31 : 0.42), h = '<svg class="nx-sig" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Your sigil: one petal per axis">';
    h += '<circle cx="' + c + '" cy="' + c + '" r="' + R0 + '" style="fill:none;stroke:var(--line);stroke-width:1.5"/>';
    h += '<circle cx="' + c + '" cy="' + c + '" r="' + R0 * 0.6 + '" style="fill:none;stroke:var(--muted);stroke-width:1;stroke-dasharray:3 5"/>';
    AX.forEach(function (ax, i) {
      h += '<path data-i="' + i + '" d="' + petal(c, R0, i, 0) + '" style="fill:var(--c-' + ax.id + ');stroke:var(--c-' + ax.id + ');fill-opacity:.6;stroke-width:2;stroke-linejoin:round"/>';
      if (labels) {
        var a = (-90 + i * 60) * Math.PI / 180, cs = Math.cos(a);
        h += '<text x="' + (c + R0 * 1.14 * cs).toFixed(1) + '" y="' + (c + R0 * 1.14 * Math.sin(a) + 4).toFixed(1) + '" text-anchor="' + (cs > 0.3 ? "start" : cs < -0.3 ? "end" : "middle") + '" style="fill:var(--muted);font-family:sans-serif;font-size:12px">' + esc(ax.name) + "</text>";
      }
    });
    host.insertAdjacentHTML("afterbegin", h + "</svg>");
    var paths = host.querySelectorAll("path");
    return function (sc) {
      sc.forEach(function (a, i) {
        var d = petal(c, R0, i, a.s), p = paths[i];
        p.setAttribute("d", d); p.style.d = "path('" + d + "')";
        p.style.opacity = a.n ? String(0.45 + 0.55 * Math.min(1, a.n / 6)) : "0.25";
        p.style.fillOpacity = a.n ? ".6" : "0";
        p.style.strokeDasharray = a.n ? "" : "3 4";
      });
    };
  }
  function live() {
    return AX.map(function (ax) {
      var sum = 0, n = 0;
      ITEMS.forEach(function (it) { var r = st.answers[it.id]; if (it.axis === ax.id && r != null) { sum += S.itemSignal(it, r); n++; } });
      return { s: n ? sum / n : 0, n: n };
    });
  }
  function setLive() { if (liveUp) liveUp(live()); }

  /* ---------- quiz: dial ---------- */
  function dialHTML() {
    var h = '<div class="nx-dial"><svg viewBox="0 0 320 320" aria-hidden="true"><path class="nx-trk" d="' + arc(-120, 120) + '"/><path class="nx-fill"/>';
    for (var v = 1; v <= 5; v++) {
      var th = (v - 3) * 60, p = xy(th, R), n = xy(th, R + 28);
      h += '<circle class="nx-notch" data-v="' + v + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6"/><text class="nx-num" x="' + n[0].toFixed(1) + '" y="' + (n[1] + 4).toFixed(1) + '">' + v + "</text>";
    }
    return h + '<g class="nx-kg"><circle class="nx-knob" r="17"/></g></svg><div class="nx-read"><b></b><span></span></div></div>';
  }

  function wireDial(stage, stmt) {
    var svg = stage.querySelector("svg"), kg = stage.querySelector(".nx-kg"), fill = stage.querySelector(".nx-fill"),
      word = stage.querySelector(".nx-read b"), hint = stage.querySelector(".nx-read span"), notches = stage.querySelectorAll(".nx-notch"),
      drag = false, locked = false, val = 3;
    function setV(v, final) {
      var th = (v - 3) * 60, p = xy(th, R), k = Math.round(v);
      kg.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)";
      fill.setAttribute("d", arc(Math.min(0, th), Math.max(0, th))); fill.style.d = "path('" + fill.getAttribute("d") + "')";
      word.textContent = WORDS[k - 1];
      hint.textContent = final ? "" : "Release to answer";
      notches.forEach(function (n) { n.classList.toggle("on", final && +n.dataset.v === k); });
      stmt.style.fontWeight = String(500 + Math.round(Math.abs(v - 3) * 100)); /* intensity only, not direction */
    }
    function idle() { stage.classList.remove("set"); setV(3, true); word.textContent = "Drag the dial"; hint.textContent = "or tap a notch, or press 1 to 5"; notches.forEach(function (n) { n.classList.remove("on"); }); stmt.style.fontWeight = ""; }
    function pos(e) {
      var r = svg.getBoundingClientRect(), k = 320 / r.width, dx = (e.clientX - r.left) * k - C, dy = (e.clientY - r.top) * k - C;
      return { d: Math.hypot(dx, dy), th: Math.atan2(dx, -dy) * 180 / Math.PI };
    }
    svg.addEventListener("pointerdown", function (e) {
      if (locked) return;
      var p = pos(e); if (p.d < 44 || Math.abs(p.th) > 150) return;
      drag = true; svg.setPointerCapture(e.pointerId); stage.classList.add("drag");
      val = 3 + clamp(p.th, -120, 120) / 60; setV(val, false);
    });
    svg.addEventListener("pointermove", function (e) { if (!drag) return; val = 3 + clamp(pos(e).th, -120, 120) / 60; setV(val, false); });
    svg.addEventListener("pointerup", function () {
      if (!drag) return; drag = false; stage.classList.remove("drag"); locked = true; stage.classList.add("set");
      var v = Math.round(val); setV(v, true);
      var b = app.querySelector('.answer[data-v="' + v + '"]'); if (b) b.click(); /* hands off to the original handler */
      setLive();
    });
    svg.addEventListener("pointercancel", function () { drag = false; stage.classList.remove("drag"); if (!locked) idle(); });
    sync = function () {
      var v = st.answers[st.order[st.idx]];
      if (v) { locked = true; stage.classList.add("set"); setV(v, true); }
    };
    idle(); sync();
  }

  function enhanceQuiz() {
    var quiz = app.querySelector(".quiz"); if (!quiz || quiz.querySelector(".nx-stage")) return;
    var it = BY[st.order[st.idx]], stmt = quiz.querySelector(".statement");
    quiz.classList.add("nx");
    var stage = document.createElement("div"); stage.className = "nx-stage"; stage.style.setProperty("--c", "var(--c-" + it.axis + ")");
    stage.innerHTML = dialHTML() + '<div class="nx-side"><p class="nx-cap">Your sigil takes shape as you answer. Each petal is one axis.</p></div>';
    stmt.insertAdjacentElement("afterend", stage);
    if (!liveHost) { liveHost = document.createElement("div"); liveUp = buildSigil(liveHost, 240, false); }
    var side = stage.querySelector(".nx-side"); side.insertBefore(liveHost, side.firstChild);
    wireDial(stage, stmt); setLive();
  }

  /* ---------- results: sigil hero ---------- */
  function enhanceResults() {
    var grid = app.querySelector(".res-grid"); if (!grid || app.querySelector(".nx-hero")) return;
    var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode), top = S.match(MODEL, res)[0];
    var hero = document.createElement("section"); hero.className = "nx-hero panel";
    hero.innerHTML = '<div class="nx-art"></div><div><p class="note">Closest tradition</p><p class="nx-name">' + esc(top.name) + "</p>" +
      '<p class="note">Petal length shows where you sit between an axis\'s two poles. Past the dashed ring is the right-hand pole, inside it is the left-hand one. Faint dashed petals had too few answers.</p>' +
      '<p style="margin-top:16px"><button class="btn small" data-nx="save">Save sigil as SVG</button></p></div>';
    grid.parentNode.insertBefore(hero, grid);
    buildSigil(hero.querySelector(".nx-art"), 420, true)(res.axes.map(function (a) { return { s: a.score == null ? 0 : a.score, n: a.score == null ? 0 : a.n }; }));
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest('[data-nx="save"]')) return;
    var cs = getComputedStyle(document.documentElement), svg = app.querySelector(".nx-hero svg").cloneNode(true);
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    var x = new XMLSerializer().serializeToString(svg).replace(/var\((--[\w-]+)\)/g, function (m, n) { return cs.getPropertyValue(n).trim() || "#888"; })
      .replace(/<svg[^>]*>/, function (m) { return m + '<rect width="100%" height="100%" fill="' + cs.getPropertyValue("--bg").trim() + '"/>'; });
    var a = document.createElement("a"), u = URL.createObjectURL(new Blob([x], { type: "image/svg+xml" }));
    a.href = u; a.download = "neoaxes-sigil.svg"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  });

  document.addEventListener("keydown", function () { setTimeout(function () { if (st.screen === "quiz") { if (sync) sync(); setLive(); } }, 0); });
  function run() { if (st.screen === "quiz") enhanceQuiz(); else if (st.screen === "results") enhanceResults(); }
  new MutationObserver(run).observe(app, { childList: true });
  run();
})();

/* ---------- Field: full-page night theme + a living particle sigil behind everything ---------- */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;
  var st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS;

  var f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400..800&display=swap"; document.head.appendChild(f);
  var css = document.createElement("style");
  css.textContent =
    'html:root:root{--bg:#05060c;--surface:rgba(12,14,28,.62);--ink:#EEF0FA;--muted:#8E96B5;--line:rgba(160,170,220,.2);--accent:#F2F3FF;--accent-ink:#05060c;' +
    '--c-ECON:#FF6A3D;--c-CULT:#B67CFF;--c-LIB:#26D3E0;--c-NAT:#FFC53D;--c-ECOL:#43E07A;--c-INST:#5B8CFF;--font-display:"Syne","Arial Narrow",system-ui,sans-serif;color-scheme:dark}' +
    "#nx-field{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}" +
    '@media(max-width:860px){#nx-field{opacity:.4}}body[data-nx="results"] #nx-field{opacity:.5}' +
    ".bar{border-bottom:0}.brand{font-family:var(--font-display);font-weight:800}.progress{background:transparent}" +
    ".intro{grid-template-columns:minmax(0,1fr)}.intro>section{max-width:620px}.intro>aside{display:none}" +
    ".intro h1{font-family:var(--font-display);font-size:clamp(3.6rem,12vw,8.5rem);font-weight:800;font-stretch:100%;letter-spacing:-.05em;line-height:.82}" +
    ".res-head h1,.match.first h3,.nx-name{font-family:var(--font-display);font-stretch:100%;font-weight:800;letter-spacing:-.04em}" +
    ".statement{font-family:var(--font-display);font-size:clamp(1.6rem,4vw,2.8rem);letter-spacing:-.025em;font-stretch:100%;line-height:1.1}" +
    ".quiz{max-width:640px}.panel{background:var(--surface);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-radius:10px}" +
    ".nx-side,.nx-art{display:none}.nx-stage{grid-template-columns:minmax(0,320px)}.nx-hero{grid-template-columns:minmax(0,1fr)}";
  document.head.appendChild(css);

  var cv = document.createElement("canvas"); cv.id = "nx-field"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext("2d"), W, H, wide, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); wide = W > 860; }
  addEventListener("resize", size); size();

  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  var P = [], COUNT = W < 600 ? 360 : 640, cur = AX.map(function () { return { s: 0, n: 0 }; }), mouse = { x: -999, y: -999 };
  for (var k = 0; k < COUNT; k++) P.push({ a: k % 6, o: gauss(), u: Math.random(), v: 0.04 + Math.random() * 0.06, ph: Math.random() * 6.28, x: 0, y: 0, snap: 1 });
  addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  var cs = getComputedStyle(document.documentElement), cols = AX.map(function (a) { return cs.getPropertyValue("--c-" + a.id).trim(); });

  function targets(t) {
    if (st.screen === "quiz") return AX.map(function (ax) {
      var sum = 0, n = 0;
      ITEMS.forEach(function (it) { var r = st.answers[it.id]; if (it.axis === ax.id && r != null) { sum += S.itemSignal(it, r); n++; } });
      return { s: n ? sum / n : 0, n: n };
    });
    if (st.screen === "results") {
      var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode);
      return res.axes.map(function (a) { return a.score == null ? { s: 0, n: 0 } : { s: a.score, n: a.n }; });
    }
    return AX.map(function (_, i) { return { s: 0.65 * Math.sin(t * 0.00018 + i * 1.25), n: 6 }; });
  }

  var last = 0;
  function frame(t) {
    var dt = Math.min(50, t - last); last = t;
    var rp = window.__nxReplay; document.body.dataset.nx = rp ? "replay" : st.screen;
    var tg = rp ? rp.at(t) : targets(t);
    cur.forEach(function (c, i) { c.s += (tg[i].s - c.s) * 0.06; c.n += (tg[i].n - c.n) * 0.08; });
    var ox = wide && !rp ? W * 0.68 : W * 0.5, oy = H * 0.5, rmax = Math.min(W * (wide ? 0.3 : 0.46), H * 0.42);
    var fx = null;
    if (st.screen === "intro" && !rp) { var hx = mouse.x - ox, hy = mouse.y - oy, hd = Math.hypot(hx, hy); if (hd < rmax * 1.2 && hd > rmax * 0.12) fx = Math.round((((Math.atan2(hy, hx) * 180 / Math.PI + 90) % 360) + 360) % 360 / 60) % 6; }
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.fillStyle = "rgba(5,6,12,0.2)"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(160,170,220,0.07)"; g.setLineDash([3, 6]); g.beginPath(); g.arc(ox, oy, rmax * 0.6, 0, 6.283); g.stroke(); g.setLineDash([]);
    g.globalCompositeOperation = "lighter";
    for (var i = 0; i < P.length; i++) {
      var p = P[i], c = cur[p.a], phi = (-90 + 60 * p.a) * Math.PI / 180, rr = rmax * (0.6 + 0.4 * c.s);
      if (!reduce) { p.u += p.v * dt / 1000 * 4; if (p.u > 1) { p.u -= 1; p.snap = 1; } }
      var u = p.u, along = rr * (0.1 + 0.9 * u), w = rr * 0.3 * Math.sin(Math.PI * Math.pow(u, 0.7)) * p.o;
      var tx = ox + Math.cos(phi) * along - Math.sin(phi) * w + Math.sin(t * 0.001 + p.ph) * 4;
      var ty = oy + Math.sin(phi) * along + Math.cos(phi) * w + Math.cos(t * 0.0013 + p.ph) * 4;
      var dx = tx - mouse.x, dy = ty - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120 && d > 0) { var push = (120 - d) * 0.5; tx += dx / d * push; ty += dy / d * push; }
      if (p.snap) { p.x = tx; p.y = ty; p.snap = 0; } else { p.x += (tx - p.x) * 0.2; p.y += (ty - p.y) * 0.2; }
      g.globalAlpha = (0.25 + 0.75 * Math.min(1, c.n / 6)) * (0.35 + 0.65 * Math.sin(Math.PI * u)) * (fx == null || fx === p.a ? 1 : 0.2);
      g.fillStyle = cols[p.a]; g.fillRect(p.x - 1, p.y - 1, 2.2, 2.2);
    }
    if (fx != null) {
      var fa = AX[fx], fc = cur[fx], fp = (-90 + 60 * fx) * Math.PI / 180, fr = rmax * (0.6 + 0.4 * fc.s) + 24, lx = ox + Math.cos(fp) * fr, ly = oy + Math.sin(fp) * fr, fcos = Math.cos(fp);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.textAlign = fcos > 0.3 ? "left" : fcos < -0.3 ? "right" : "center";
      g.fillStyle = cols[fx]; g.font = '700 20px "Syne",sans-serif'; g.fillText(fa.name, lx, ly);
      g.fillStyle = "#8E96B5"; g.font = "400 14px sans-serif"; g.fillText(fa.left + " to " + fa.right, lx, ly + 20); g.textAlign = "left";
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();


/* ---------- Extras: three reading lengths, image download, replay ---------- */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;
  var st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS, app = document.getElementById("app"), DEEP = ITEMS.length >= 100, STD = 48;
  var WORDS = ["Strongly disagree", "Disagree", "Neutral or unsure", "Agree", "Strongly agree"];
  function q(s, r) { return (r || document).querySelector(s); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function label() { return st.mode === "quick" ? "quick" : DEEP ? (st.nxStd ? "standard" : "deep") : "full"; }
  function btn(t, k, primary) { var b = document.createElement("button"); b.className = "btn small" + (primary ? " primary" : ""); b.setAttribute("data-nx", k); b.textContent = t; return b; }
  function stdOrder() {
    var by = {}, pool = ITEMS.slice(0, STD).map(function (i) { by[i.id] = i; return i.id; }), out = [], last = null;
    while (pool.length) {
      var c = pool.filter(function (id) { return by[id].axis !== last; }); if (!c.length) c = pool;
      var p = c[Math.floor(Math.random() * c.length)]; out.push(p); last = by[p].axis; pool.splice(pool.indexOf(p), 1);
    }
    return out;
  }

  var css = document.createElement("style");
  css.textContent = "main,footer{transition:opacity .4s}body[data-nx=\"replay\"] main,body[data-nx=\"replay\"] footer{opacity:0;pointer-events:none}" +
    "body[data-nx=\"replay\"] #nx-field{opacity:1}#nx-replay{position:fixed;left:clamp(16px,4vw,40px);bottom:clamp(16px,5vh,48px);max-width:min(520px,calc(100vw - 32px));z-index:5}" +
    ".nx-rs{font:700 clamp(1.1rem,2.4vw,1.6rem)/1.2 var(--font-display);min-height:2.4em}.nx-ra{color:var(--muted);margin-top:6px;min-height:1.5em}" +
    ".nx-rb{height:3px;background:var(--line);margin:14px 0 18px}.nx-rb i{display:block;height:100%;width:0;background:var(--ink)}";
  document.head.appendChild(css);

  /* ----- image download (1080x1350 PNG) ----- */
  function rd(ax, a) { if (a.score == null) return "Not enough answers"; var s = S.strength(a.score); return s === "balanced" ? "Balanced" : cap(s) + " " + (a.score < 0 ? ax.left : ax.right); }
  async function makePNG() {
    var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode), top = S.match(MODEL, res)[0];
    try { await Promise.all([document.fonts.load("800 80px Syne"), document.fonts.load("700 30px Syne")]); } catch (e) {}
    var W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var g = cv.getContext("2d"), cs = getComputedStyle(document.documentElement), F = cs.getPropertyValue("--font-display").trim() || "sans-serif", B = cs.getPropertyValue("--font-body").trim() || "sans-serif";
    function col(id) { return cs.getPropertyValue("--c-" + id).trim(); }
    g.fillStyle = "#05060c"; g.fillRect(0, 0, W, H);
    var cx = W / 2, cy = 500, R = 230;
    g.strokeStyle = "rgba(160,170,220,.18)"; g.setLineDash([4, 8]); g.beginPath(); g.arc(cx, cy, R * 0.6, 0, 6.283); g.stroke(); g.setLineDash([]);
    g.globalCompositeOperation = "lighter";
    AX.forEach(function (ax, i) {
      var a = res.axes[i], s = a.score == null ? 0 : a.score, phi = (-90 + 60 * i) * Math.PI / 180, rr = R * (0.6 + 0.4 * s);
      g.fillStyle = col(ax.id);
      for (var k = 0; k < 190; k++) {
        var u = Math.random(), al = rr * (0.1 + 0.9 * u), o = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5, w = rr * 0.3 * Math.sin(Math.PI * Math.pow(u, 0.7)) * o;
        g.globalAlpha = a.score == null ? 0.12 : 0.3 + 0.55 * Math.sin(Math.PI * u);
        g.fillRect(cx + Math.cos(phi) * al - Math.sin(phi) * w - 1.5, cy + Math.sin(phi) * al + Math.cos(phi) * w - 1.5, 3, 3);
      }
    });
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.fillStyle = "#8E96B5"; g.font = "600 28px " + F; g.fillText("NeoAxes", 80, 96);
    g.textAlign = "right"; g.fillText("Closest tradition", 1000, 96); g.textAlign = "left";
    var fs = 88; g.font = "800 " + fs + "px " + F; while (g.measureText(top.name).width > 920 && fs > 40) { fs -= 4; g.font = "800 " + fs + "px " + F; }
    g.fillStyle = "#EEF0FA"; g.fillText(top.name, 80, 190);
    function X(v) { return 80 + (v + 1) / 2 * 920; }
    AX.forEach(function (ax, i) {
      var a = res.axes[i], y = 790 + i * 76;
      g.fillStyle = col(ax.id); g.beginPath(); g.arc(88, y + 10, 8, 0, 6.283); g.fill();
      g.fillStyle = "#EEF0FA"; g.font = "700 28px " + F; g.fillText(ax.name, 112, y + 20);
      g.fillStyle = "#8E96B5"; g.font = "500 24px " + B; g.textAlign = "right"; g.fillText(rd(ax, a), 1000, y + 20); g.textAlign = "left";
      g.lineCap = "round"; g.strokeStyle = "rgba(160,170,220,.25)"; g.lineWidth = 6; g.beginPath(); g.moveTo(80, y + 44); g.lineTo(1000, y + 44); g.stroke();
      g.fillRect(539, y + 36, 2, 16);
      if (a.score != null) {
        g.globalAlpha = 0.35; g.strokeStyle = col(ax.id); g.lineWidth = 14; g.beginPath(); g.moveTo(X(a.lo), y + 44); g.lineTo(X(a.hi), y + 44); g.stroke(); g.globalAlpha = 1;
        g.fillStyle = col(ax.id); g.strokeStyle = "#05060c"; g.lineWidth = 4; g.beginPath(); g.arc(X(a.score), y + 44, 11, 0, 6.283); g.fill(); g.stroke();
      }
      g.fillStyle = "#8E96B5"; g.font = "400 17px " + B; g.fillText(ax.left, 80, y + 72); g.textAlign = "right"; g.fillText(ax.right, 1000, y + 72); g.textAlign = "left";
    });
    g.fillStyle = "#8E96B5"; g.font = "400 22px ui-monospace,Menlo,monospace"; g.fillText(S.encode(MODEL, res), 80, 1318);
    cv.toBlob(function (b) {
      var a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = "neoaxes-result.png";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1500);
    }, "image/png");
  }

  /* ----- replay: watch the sigil form, answer by answer ----- */
  function ov() {
    var o = q("#nx-replay");
    if (!o) { o = document.createElement("div"); o.id = "nx-replay"; o.hidden = true; o.innerHTML = '<p class="nx-rs"></p><p class="nx-ra"></p><div class="nx-rb"><i></i></div><p><button class="btn small" data-nx="stop">Back to results</button></p>'; document.body.appendChild(o); }
    return o;
  }
  function stopReplay() { window.__nxReplay = null; var o = q("#nx-replay"); if (o) o.hidden = true; }
  function startReplay() {
    var by = {}, sum = AX.map(function () { return 0; }), cnt = sum.slice(), steps = [];
    ITEMS.forEach(function (it) { by[it.id] = it; });
    st.order.forEach(function (id) {
      var v = st.answers[id]; if (v == null) return;
      var it = by[id], i = AX.findIndex(function (a) { return a.id === it.axis; }); sum[i] += S.itemSignal(it, v); cnt[i]++;
      steps.push({ t: it.text, v: v, sc: AX.map(function (_, j) { return { s: cnt[j] ? sum[j] / cnt[j] : 0, n: cnt[j] }; }) });
    });
    if (steps.length < 2) return;
    var per = Math.max(110, Math.min(450, 12000 / steps.length)), tail = Math.ceil(2200 / per), t0 = null, last = -1, o = ov();
    o.hidden = false; scrollTo(0, 0);
    window.__nxReplay = { at: function (t) {
      if (t0 == null) t0 = t;
      var k = Math.floor((t - t0) / per);
      if (k >= steps.length + tail) { stopReplay(); return steps[steps.length - 1].sc; }
      var s = steps[Math.min(k, steps.length - 1)];
      if (k !== last) {
        last = k; var done = k >= steps.length;
        q(".nx-rs", o).textContent = done ? "That is your shape." : s.t; q(".nx-ra", o).textContent = done ? "" : WORDS[s.v - 1];
        q(".nx-rb i", o).style.width = Math.min(k + 1, steps.length) / steps.length * 100 + "%";
      }
      return s.sc;
    } };
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-action]"), t = e.target.closest("[data-nx]");
    if (a) { stopReplay(); if (a.getAttribute("data-action") === "start") st.nxStd = false; }
    if (!t) return;
    var k = t.getAttribute("data-nx");
    if (k === "std") { st.nxStd = true; st.mode = "full"; st.order = stdOrder(); st.idx = 0; st.answers = {}; st.view = null; st.friend = null; st.screen = "quiz"; N.renderAll(true); scrollTo(0, 0); }
    else if (k === "png") makePNG(); else if (k === "replay") startReplay(); else if (k === "stop") stopReplay();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") stopReplay(); });

  /* ----- screen patches ----- */
  function intro() {
    var m = q(".modes"); if (!m || m.dataset.nx || !DEEP) return; m.dataset.nx = "1";
    var bs = m.querySelectorAll("[data-action=start]"); bs[0].textContent = "Deep reading · " + ITEMS.length + " statements"; bs[0].classList.remove("primary");
    var b = btn("Standard reading · " + STD + " statements", "std", true); b.className = "btn primary"; m.insertBefore(b, bs[0]);
    var n = q(".mode-note"); if (n) n.textContent = "Quick takes about four minutes, standard about eight, and deep about fifteen with the tightest margins. Answer on instinct. Neutral means you hold a middle view. Skip means you would rather not say.";
  }
  function results() {
    var ey = q(".res-head .eyebrow");
    if (ey && !st.view && DEEP) ey.textContent = ey.textContent.replace(/ of \d+ statements answered · \w+ reading/, function () {
      var tot = st.mode === "quick" ? ITEMS.filter(function (i) { return i.quick; }).length : st.nxStd ? STD : ITEMS.length;
      return " of " + tot + " statements answered · " + label() + " reading";
    });
    var p = q('.nx-hero [data-nx="save"]'); if (!p || q('[data-nx="png"]')) return;
    var row = p.parentNode; row.style.cssText = "margin-top:16px;display:flex;flex-wrap:wrap;gap:8px";
    row.insertBefore(btn("Download image", "png", true), p);
    if (!st.view && st.order.filter(function (id) { return st.answers[id] != null; }).length >= 2) row.insertBefore(btn("Watch it form", "replay"), p);
    p.textContent = "Save as SVG";
  }
  function run() {
    if (st.screen === "intro") intro();
    else if (st.screen === "quiz") { var o = q(".bar-meta .opt"); if (o && DEEP) o.textContent = cap(label()) + " reading"; }
    else if (st.screen === "results") results();
  }
  new MutationObserver(run).observe(app, { childList: true }); run();
})();

/* ---------- Atlas: expanded traditions with movements, figures and both sides of the argument ---------- */
(function () {
  "use strict";
  var N = window.__neoaxes, S = window.NeoAxesScoring;
  if (!N || !S || typeof MODEL === "undefined") return;
  var st = N.state, AX = MODEL.axes, ITEMS = N.ITEMS, app = document.getElementById("app");
  var NEWP = [
    { id: "christdem", name: "Christian Democrat", v: [0.2, -0.3, 0.2, -0.2, 0.2, -0.5], desc: "A social market economy, family and community at the centre of public life, and trust in stable institutions and European cooperation." },
    { id: "ecosoc", name: "Eco-Socialist", v: [0.8, 0.6, -0.3, -0.6, 0.95, 0.3], desc: "Ecological limits and economic equality treated as one problem, with public ownership and planning as the tools." },
    { id: "neolib", name: "Neoliberal", v: [-0.6, 0.3, -0.1, -0.7, -0.3, -0.6], desc: "Open markets, privatisation and free trade, run by competent institutions, with a socially open outlook." },
    { id: "paleo", name: "Paleoconservative", v: [-0.4, -0.7, 0.3, 0.7, -0.4, 0.3], desc: "Tradition, national independence and a modest foreign policy, with scepticism of big business and big bureaucracy alike." },
    { id: "civnat", name: "Civic Nationalist", v: [0.1, 0.0, 0.1, 0.6, 0.0, -0.3], desc: "The nation as a community of citizens bound by shared institutions and values, open to anyone who joins in them." },
    { id: "raddem", name: "Radical Democrat", v: [0.3, 0.5, -0.6, -0.3, 0.3, 0.6], desc: "Power held as directly by citizens as possible, through assemblies, referendums and local control." },
    {"id":"marxlen","name":"Marxist-Leninist","v":[0.98,0.1,0.82,0.05,0.1,0.72],"desc":"A revolutionary socialist tradition centred on a disciplined communist party, public ownership and a planned economy; historical versions have often concentrated political power in a one-party state."},
    {"id":"trotsky","name":"Trotskyist","v":[0.95,0.55,0.05,-0.75,0.25,0.82],"desc":"An internationalist Marxist tradition favouring permanent revolution and working-class political activity, while criticising Stalinist bureaucracy and one-party rule."},
    {"id":"maoist","name":"Maoist","v":[0.98,0.2,0.58,0.15,0.25,0.88],"desc":"A revolutionary Marxist tradition that gives a central role to the peasantry, mass mobilisation and protracted rural struggle, usually under communist-party leadership."},
    {"id":"leftcom","name":"Left Communist","v":[0.95,0.55,-0.48,-0.7,0.25,0.88],"desc":"A current of communism critical of both capitalism and party-state models, emphasising workers' councils and independent working-class political action."},
    {"id":"ancom","name":"Anarcho-Communist","v":[1,0.62,-0.98,-0.68,0.45,0.96],"desc":"A stateless communist tradition advocating common ownership, voluntary association and federations of self-governing communities."},
    {"id":"demsoc","name":"Democratic Socialist","v":[0.82,0.62,-0.45,-0.45,0.28,0.12],"desc":"A democratic socialist tradition seeking a more egalitarian economy and substantial social ownership through pluralist democracy, civil liberties and electoral or participatory politics."},
    {"id":"natsynd","name":"National Syndicalist","v":[0.58,0.02,0.72,0.92,-0.12,0.88],"desc":"A revolutionary nationalist and corporatist current associated with the historical Third Position. It sought to reorganise economic life through occupational or syndical bodies; its cultural outlook varied and should not automatically be treated as strongly traditionalist."},
    {"id":"falang","name":"Falangist","v":[0.52,-0.82,0.88,0.94,-0.18,0.92],"desc":"A Spanish national-syndicalist tradition often grouped within the historical Third Position family, combining authoritarian nationalism, social Catholic influences and corporatist economic organisation; its historical form was tied to dictatorship."},
    {"id":"strasser","name":"Strasserist","v":[0.86,-0.78,0.88,0.98,-0.12,0.96],"desc":"A Nazi-era tendency sometimes placed within Third Position histories, associated with the Strasser brothers and anti-finance rhetoric within an intensely nationalist and authoritarian far-right framework."},
    {"id":"natbol","name":"National Bolshevik","v":[0.9,-0.1,0.88,0.99,-0.12,0.99],"desc":"A palingenetic national-revolutionary current combining state-socialist economic themes with radical nationalism and a myth of national rebirth after perceived decline. Historical National Bolshevik movements differ in how they articulate this idea."},
    {"id":"integral","name":"Integralist","v":[0.42,-0.9,0.88,0.82,-0.2,0.78],"desc":"A family of traditionalist, often Catholic-influenced nationalist movements sometimes discussed alongside Third Position currents, favouring an organic social order and corporatist institutions; the term covers distinct national movements."},
    {"id":"peronist","name":"Classical Peronist","v":[0.58,-0.3,0.52,0.62,-0.05,0.55],"desc":"The original Peronist synthesis, often described by its proponents as Third Positionist, of labour rights, economic nationalism, social justice and a strong executive; Peronism later developed into a broad and internally diverse movement."},
    {"id":"fascism","name":"Fascist","v":[0.78,0.8,0.98,1,-0.15,0.98],"desc":"A revolutionary ultranationalist ideology centred on national rebirth, mass mobilisation and an authoritarian new order. Its cultural profile is strongly futurist and modernist rather than conventionally traditionalist, reflecting the revolutionary aesthetics and technological dynamism associated especially with Italian Futurism and its links to Fascism. Its economic programme is represented here as strongly state-directed and corporatist."},
    {"id":"nationalrad","name":"National Radicalism","v":[0.62,-0.75,0.82,0.98,-0.1,0.65],"desc":"A broad national-radical family, especially associated with interwar movements, combining integral nationalism, a socially organic conception of the nation, cultural traditionalism and often corporatist economic ideas. Its currents differed, but many favoured strong authority and a revolutionary break with liberal politics."}
  ];
  var TRAD = {
    socdem: { m: ["Nordic social democracy", "Post-war welfare states", "Labour and social-democratic parties"], f: ["Eduard Bernstein", "Clement Attlee", "Willy Brandt", "Olof Palme"], v: "Markets work best alongside strong public services, strong unions and redistribution, with change won through elections rather than revolution.", c: "From the left: it manages capitalism instead of replacing it. From the right: high taxes and spending can slow growth and build dependency." },
    libsoc: { m: ["Anarcho-syndicalism", "Council communism", "The Spanish anarchist collectives of 1936"], f: ["Mikhail Bakunin", "Peter Kropotkin", "Emma Goldman", "Rosa Luxemburg"], v: "Workers and communities should run production directly, and any hierarchy has to justify itself. Freedom and equality support each other.", c: "Critics say it depends on cooperation at a scale that is hard to sustain, that past experiments were short-lived, and that without a state power can re-form informally." },
    green: { m: ["Green parties (from the 1970s)", "The environmental and climate movements", "The Chipko movement in India"], f: ["Rachel Carson", "Petra Kelly", "Wangari Maathai", "E. F. Schumacher"], v: "Ecological limits come first, a good life need not mean ever-rising consumption, and local action and democracy drive change.", c: "Critics argue that restrictions raise costs for poorer households, may slow development, and underrate what technology and markets can deliver." },
    liberal: { m: ["The New Liberalism of the early 1900s", "New Deal liberalism", "Liberal and liberal-democratic parties"], f: ["John Stuart Mill", "T. H. Green", "Franklin D. Roosevelt", "John Maynard Keynes"], v: "Individual rights alongside a safety net, an open society under the rule of law, and a mixed economy.", c: "From the left: too timid about concentrated economic power. From the right: it expands the state and taxation. Populists say it favours elites." },
    classlib: { m: ["Classical liberalism", "The free-trade movement (Anti-Corn Law League)", "The Manchester School"], f: ["Adam Smith", "Richard Cobden", "Frédéric Bastiat", "Friedrich Hayek"], v: "Prosperity grows from free exchange, property rights and competition under a stable rule of law, with government limited and predictable.", c: "Critics say markets leave out people who cannot compete, concentrate wealth and power, and underprice environmental harm." },
    libertarian: { m: ["The Austrian school of economics", "The American libertarian movement", "Anarcho-capitalist thought"], f: ["Ludwig von Mises", "Murray Rothbard", "Robert Nozick", "Albert Jay Nock"], v: "Individual liberty and voluntary exchange come first, and the state's use of force needs a very high bar.", c: "Critics argue that it overlooks unequal starting points and public goods such as infrastructure and a stable climate." },
    conserv: { m: ["Burkean conservatism", "One Nation Toryism", "Christian-conservative traditions"], f: ["Edmund Burke", "Benjamin Disraeli", "Michael Oakeshott", "Russell Kirk"], v: "Customs and institutions carry accumulated wisdom, change should be gradual and tested, and family and community anchor freedom.", c: "Critics say it can defend unjust hierarchies, resist reforms that later seem plainly right, and be slow to protect minorities." },
    communit: { m: ["Catholic social teaching", "Distributism", "The communitarian movement of the 1990s"], f: ["Pope Leo XIII", "G. K. Chesterton", "Dorothy Day", "Amitai Etzioni"], v: "Shared duties, family and community matter alongside individual rights, and the economy should serve neighbourhoods and households.", c: "Critics worry that it can press minorities to conform and that appeals to community can limit individual choice." },
    natcon: { m: ["National-conservative parties", "Gaullism", "Sovereigntist and eurosceptic movements"], f: ["Charles de Gaulle", "Theodore Roosevelt", "Alexander Hamilton"], v: "The nation is the natural home of loyalty, law and welfare, and borders, shared culture and sovereignty protect it.", c: "Critics say it can shade into exclusion, and that national limits struggle with problems that cross borders, such as trade, migration and climate." },
    popright: { m: ["Jacksonian democracy", "Poujadism in 1950s France", "Modern national-populist parties"], f: ["Andrew Jackson", "Pierre Poujade", "Pim Fortuyn"], v: "Ordinary people's common sense should outweigh distant elites, and borders, tradition and sovereignty deserve defending.", c: "Critics say it simplifies complex problems, can scapegoat minorities, and puts too much trust in a single leader." },
    popleft: { m: ["The US People's Party of the 1890s", "Peronism in Argentina", "Anti-austerity parties of the 2010s"], f: ["William Jennings Bryan", "Huey Long", "Eva Perón"], v: "Wealth and power should serve the many rather than entrenched elites, with redistribution driven by energy from below.", c: "Critics say it leans on charismatic leaders, promises more than budgets allow, and can weaken checks on power." },
    statist: { m: ["Dirigisme in post-war France", "The developmental states of East Asia", "Bismarckian state welfare"], f: ["Jean-Baptiste Colbert", "Otto von Bismarck", "Charles de Gaulle"], v: "A capable state should steer the economy and uphold social discipline, giving shared security and stability.", c: "Critics say it concentrates power, limits personal freedom, and that planners lack the knowledge that markets spread across millions of decisions." },
    techno: { m: ["The Fabian Society", "Evidence-based policy", "Independent central banks and civil services"], f: ["Henri de Saint-Simon", "Jean Monnet", "Sidney and Beatrice Webb"], v: "Hard problems need evidence, expertise and patient institutions, because ideology is a poor guide.", c: "Critics say experts have blind spots and values of their own, and that technocracy can sideline democratic debate about what society should want." },
    centre: { m: ["Third Way politics of the 1990s", "Post-war consensus politics", "Grand coalitions"], f: ["Dwight D. Eisenhower", "Robert Peel"], v: "Judge each problem on its merits, and treat compromise as what keeps a divided society working.", c: "Critics say it lacks a clear vision, can drift toward whatever is popular, and offers little to people who want deeper change." },
    christdem: { m: ["Christian-democratic parties (CDU/CSU, post-war Italy)", "The social market economy", "European integration"], f: ["Konrad Adenauer", "Alcide De Gasperi", "Robert Schuman", "Ludwig Erhard"], v: "A social market economy, family and community, and a Europe built on reconciliation.", c: "Critics say it can be slow on social reform and favours established interests, and secular and religious critics disagree about faith in politics." },
    ecosoc: { m: ["Eco-socialism", "Green New Deal campaigns", "Degrowth on the left"], f: ["William Morris", "André Gorz", "Barry Commoner", "Murray Bookchin"], v: "The climate crisis and inequality share a root in profit-driven growth, and public ownership and planning can ease both.", c: "Critics say it needs sweeping state control and may cost growth and jobs, while market-based tools could cut emissions with less disruption." },
    neolib: { m: ["The free-market reforms of the 1980s", "The single market and free-trade agreements", "Chicago School economics"], f: ["Milton Friedman", "Margaret Thatcher", "Ronald Reagan"], v: "Open markets, privatisation, low inflation and free trade raise living standards and spread opportunity.", c: "Critics link it to inequality, weaker public services and financial crises, while others say its reforms were uneven and incomplete." },
    paleo: { m: ["The Old Right (US, 1930s to 1950s)", "Paleoconservatism (US, from the 1980s)", "Non-interventionist conservatism"], f: ["Robert A. Taft", "Garet Garrett", "Russell Kirk"], v: "Tradition, a modest foreign policy and limited but rooted government, with distrust of both big business and big bureaucracy.", c: "Critics say it can be nostalgic and exclusionary, and that stepping back from the world has costs of its own." },
    civnat: { m: ["Civic nationalism", "Republican patriotism", "19th-century liberal nationalism"], f: ["Giuseppe Mazzini", "Abraham Lincoln", "Ernest Renan"], v: "A nation is a community of citizens held together by shared institutions and values, open to anyone who joins in them.", c: "Critics say civic ideals can mask cultural or ethnic expectations, while others argue nations are a poor foundation compared with wider human solidarity." },
    raddem: { m: ["Participatory democracy", "Citizens' assemblies", "Radical-democratic movements"], f: ["Jean-Jacques Rousseau", "Thomas Paine", "Hannah Arendt", "John Dewey"], v: "Power should sit as directly with citizens as possible, through assemblies, referendums and local decision-making.", c: "Critics say mass participation can be captured by organised minorities or slow decisions, and that majorities can overrule minority rights." },
    "marxlen": {"m":["Leninism","Communist parties of the 20th century","Marxist-Leninist state-socialist movements"],"f":["Vladimir Lenin","Joseph Stalin","Ho Chi Minh","Fidel Castro"],"v":"Supporters emphasise anti-capitalist transformation, public ownership, rapid development and the ability to organise against powerful domestic and foreign elites.","c":"Critics point to one-party rule, censorship, political repression, bureaucratic privilege and economic inefficiencies in many historical governments claiming this tradition."},
    "trotsky": {"m":["Left Opposition","Fourth International traditions","Internationalist revolutionary socialism"],"f":["Leon Trotsky","James P. Cannon","Ernest Mandel"],"v":"Supporters value international working-class solidarity, opposition to bureaucratic privilege and the idea that socialist democracy must be active and international.","c":"Critics question its revolutionary strategy, historical political record and the practical prospects for its international programme."},
    "maoist": {"m":["Mao Zedong Thought","Maoist communist parties","Peasant-based revolutionary movements"],"f":["Mao Zedong","Charu Mazumdar","José María Sison"],"v":"Supporters stress rural poverty, anti-imperialism, mass political participation and the ability of neglected populations to shape politics.","c":"Critics cite authoritarian party rule and the severe human costs of policies and campaigns carried out by historical Maoist governments."},
    "leftcom": {"m":["Italian and German-Dutch left communism","Council communist currents","International Communist Current"],"f":["Amadeo Bordiga","Anton Pannekoek","Paul Mattick"],"v":"Supporters argue that workers must exercise power directly through their own organisations rather than surrender it to a party or state bureaucracy.","c":"Critics see these currents as politically marginal, internally divided and often too dismissive of electoral or defensive political struggles."},
    "ancom": {"m":["Anarchist communism","The Ukrainian Free Territory (1918–21)","Anarchist collectives in the Spanish Revolution"],"f":["Peter Kropotkin","Errico Malatesta","Lucy Parsons","Emma Goldman"],"v":"Supporters value mutual aid, voluntary cooperation, equality and the abolition of both private capitalist ownership and coercive state hierarchy.","c":"Critics question how large-scale coordination, public safety and essential services would work without durable central institutions."},
    "demsoc": {"m":["Democratic socialist parties and movements","The Chilean Popular Unity period","The American democratic-socialist tradition"],"f":["Eugene V. Debs","Salvador Allende","Michael Harrington"],"v":"Supporters argue that democracy should extend into the economy and that social ownership and universal services can reduce domination by private wealth.","c":"Critics debate how extensive social ownership affects investment and innovation, and whether reforms can withstand concentrated economic and political opposition."},
    "natsynd": {"m":["Early 20th-century national syndicalism","The Cercle Proudhon","Spanish national-syndicalist currents"],"f":["Georges Valois","Hubert Lagardelle","Ramiro Ledesma Ramos"],"v":"Supporters historically presented occupational representation and national solidarity as alternatives to liberal capitalism and Marxist class politics. The current was revolutionary and modernising in important respects, not simply a programme to restore old social customs.","c":"Critics note its association with authoritarian nationalism, suppression of independent labour politics and the subordination of workers to the state or nation."},
    "falang": {"m":["Spanish Falange","Falangist organisations under Franco","National-syndicalist currents in Spain"],"f":["José Antonio Primo de Rivera","Ramiro Ledesma Ramos","Onésimo Redondo"],"v":"Supporters historically emphasised national unity, social integration and a corporatist alternative to both liberal capitalism and Marxism.","c":"The historical movement was tied to authoritarian rule, political violence and the suppression of pluralism; its social programme did not create independent worker control."},
    "strasser": {"m":["Strasserist tendency within early Nazism","Black Front (Schwarze Front)"],"f":["Gregor Strasser","Otto Strasser"],"v":"Its adherents stressed anti-finance and anti-big-business themes, social rhetoric and national independence.","c":"It remained part of the Nazi-era far-right milieu: its nationalism, racial politics in historical forms and authoritarianism are central to understanding it, not incidental details."},
    "natbol": {"m":["Historical national-Bolshevik currents","Ernst Niekisch's national-revolutionary milieu","Later national-Bolshevik movements"],"f":["Ernst Niekisch","Eduard Limonov","Aleksandr Dugin"],"v":"The national-revolutionary outlook is palingenetic: it frames politics through national renewal after perceived decline, combined with state-socialist economics and radical nationalism. Historical movements differ in how they articulate this theme.","c":"Critics argue that it fuses incompatible political traditions, elevates state power and nationalism, and can overlap with authoritarian or extremist movements."},
    "integral": {"m":["Brazilian Integralism","Portuguese Integralism","Catholic corporatist movements"],"f":["Plínio Salgado","António Sardinha","Miguel Reale"],"v":"Supporters emphasise religious tradition, social hierarchy, national cohesion and corporatist representation as alternatives to liberal individualism and class conflict.","c":"Critics object to its authoritarian and hierarchical tendencies, exclusionary nationalism and limits on political and religious pluralism."},
    "peronist": {"m":["Classical Peronism","Justicialism","The original Peronist labour movement"],"f":["Juan Perón","Eva Perón"],"v":"Supporters value labour protections, social mobility, economic sovereignty and a national project intended to bridge class conflict.","c":"Critics point to personalism, concentration of executive power, economic instability and the movement's changing or contradictory political coalitions."},
    "fascism": {"m":["Italian Fascism","Interwar fascist movements","Revolutionary ultranationalist movements"],"f":["Benito Mussolini","Giovanni Gentile","Robert Michels"],"v":"In Roger Griffin's influential interpretation, fascism's ideological core is palingenetic ultranationalism: a myth of national rebirth from perceived decadence, pursued through a revolutionary, mass-political project.","c":"Fascist movements historically attacked liberal pluralism and independent opposition, concentrated power, promoted political violence and persecution, and subordinated individual rights to an authoritarian national project."},
    "nationalrad": {"m":["Polish National Radical Camp (ONR)","National Radical Movement (RNR) Falanga","Interwar national-radical movements"],"f":["Jan Mosdorf","Bolesław Piasecki"],"v":"National-radical movements framed the nation as an organic community, often combining integral nationalism, Catholic or social traditionalism, corporatist economic proposals and demands for a strong state. The Polish interwar currents were not identical and changed over time.","c":"Critics point to authoritarianism, exclusionary definitions of national belonging, antisemitism in important historical currents, and hostility to liberal pluralism and political equality."},
  };

  NEWP.forEach(function (p) { if (!MODEL.prototypes.some(function (x) { return x.id === p.id; })) MODEL.prototypes.push(p); });
  function q(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var css = document.createElement("style");
  css.textContent = "::selection{background:var(--c-LIB);color:#05060c}" +
    "@media(prefers-reduced-motion:no-preference){.statement.enter{animation:nx-in .5s cubic-bezier(.2,.8,.2,1) both}@keyframes nx-in{from{opacity:0;filter:blur(10px);transform:translateY(10px)}to{opacity:1;filter:none;transform:none}}}" +
    ".nx-hint{margin-top:14px}.nx-row,.nx-more{border-top:1px solid var(--line);padding:12px 0 0;margin-top:12px}" +
    ".nx-row summary{display:grid;grid-template-columns:1fr auto;gap:6px 12px;list-style:none;cursor:pointer}.nx-row summary::-webkit-details-marker{display:none}" +
    ".nx-row .nm{font:700 var(--t-md)/1.1 var(--font-display);letter-spacing:-.01em}.nx-row .nm em{font:400 var(--t-xs) var(--font-body);color:var(--muted);margin-left:8px}" +
    ".nx-row .pc{font:500 var(--t-xs)/1.6 var(--font-mono);color:var(--muted)}.nx-row .bar{grid-column:1/-1;height:4px;border-radius:4px;background:var(--line);overflow:hidden}.nx-row .bar b{display:block;height:100%;background:var(--ink)}" +
    ".nx-detail{display:grid;grid-template-columns:140px minmax(0,1fr);gap:16px;margin-top:14px;font-size:var(--t-sm)}.nx-detail dl{margin:10px 0 0}.nx-detail dt{color:var(--muted);font-size:var(--t-xs);margin-top:10px}.nx-detail dd{margin:2px 0 0}" +
    ".nx-mini{width:140px;height:140px;display:block}@media(max-width:560px){.nx-detail{grid-template-columns:minmax(0,1fr)}}";
  document.head.appendChild(css);

  function petal(c, R, i, s) {
    var ph = (-90 + i * 60) * Math.PI / 180, r = R * (0.6 + 0.4 * s);
    function pt(rr, a) { return (c + rr * Math.cos(a)).toFixed(1) + " " + (c + rr * Math.sin(a)).toFixed(1); }
    return "M" + c + " " + c + "Q" + pt(r * 0.62, ph - 0.55) + " " + pt(r, ph) + "Q" + pt(r * 0.62, ph + 0.55) + " " + c + " " + c + "Z";
  }
  /* you (filled) against the tradition (outline) */
  function mini(res, p) {
    var h = '<svg viewBox="0 0 140 140" class="nx-mini" role="img" aria-label="Your sigil (filled) against ' + esc(p.name) + ' (outline)"><circle cx="70" cy="70" r="35" style="fill:none;stroke:var(--line);stroke-dasharray:2 4"/>';
    AX.forEach(function (ax, i) {
      var a = res.axes[i];
      h += '<path d="' + petal(70, 58, i, p.v[i]) + '" style="fill:none;stroke:var(--muted);stroke-width:1.5"/>';
      if (a.score != null) h += '<path d="' + petal(70, 58, i, a.score) + '" style="fill:var(--c-' + ax.id + ');fill-opacity:.55;stroke:var(--c-' + ax.id + ');stroke-width:1.5"/>';
    });
    return h + "</svg>";
  }
  function detail(res, p) {
    var t = TRAD[p.id]; if (!t) return "";
    return '<div class="nx-detail">' + mini(res, p) + "<div><p>" + esc(p.desc) + "</p><dl><dt>Movements</dt><dd>" + t.m.map(esc).join("; ") + "</dd><dt>Figures associated</dt><dd>" + t.f.map(esc).join(", ") +
      "</dd><dt>What supporters value</dt><dd>" + esc(t.v) + "</dd><dt>What critics say</dt><dd>" + esc(t.c) + "</dd></dl></div></div>";
  }

  function intro() {
    var l = q(".lede"); if (!l || q(".nx-hint")) return;
    var p = document.createElement("p"); p.className = "note nx-hint"; p.textContent = "Move over the flower to read the six axes."; l.insertAdjacentElement("afterend", p);
  }
  function results() {
    if (app.querySelector(".nx-atlas") || !app.querySelector(".res-grid")) return;
    var res = st.view || S.score(MODEL, ITEMS, st.answers, st.mode), ms = S.match(MODEL, res), P = {};
    MODEL.prototypes.forEach(function (p) { P[p.id] = p; });
    app.querySelectorAll(".match").forEach(function (card, i) {
      var m = ms[i]; if (!m) return;
      var d = document.createElement("details"); d.className = "nx-more"; d.innerHTML = "<summary>Movements, figures and criticism</summary>" + detail(res, P[m.id]); card.appendChild(d);
    });
    var nm = q(".nx-hero .nx-name"), t0 = TRAD[ms[0].id];
    if (nm && t0) nm.insertAdjacentHTML("afterend", '<p class="note">Movements often linked with it: ' + t0.m.map(esc).join("; ") + '.</p><p class="note">Figures associated with it: ' + t0.f.map(esc).join(", ") + ".</p>");
    var panel = document.createElement("section"); panel.className = "panel nx-atlas";
    panel.innerHTML = "<h2><span>All " + ms.length + " traditions</span><em>nearest first</em></h2>" + ms.map(function (m, i) {
      var p = P[m.id], pc = Math.round(m.closeness * 100);
      return '<details class="nx-row"><summary><span class="nm">' + esc(p.name) + (i === ms.length - 1 ? " <em>furthest from you</em>" : "") + '</span><span class="pc">' + pc + '% close</span><i class="bar"><b style="width:' + pc + '%"></b></i></summary>' + detail(res, p) + "</details>";
    }).join("") + '<p class="note" style="margin-top:14px">Movements and figures are loose associations, drawn from how historians and political scientists usually describe each tradition. Many people changed their views over time, belonged to more than one tradition, or would have rejected the label, and a name here is not an endorsement. The outlines show where this test places each tradition. They are the author\'s reference points, not survey results.</p>';
    var host = [].slice.call(app.querySelectorAll(".panel")).filter(function (el) { var h = q("h2", el); return h && /Closest traditions/.test(h.textContent); })[0];
    if (host) host.parentNode.insertBefore(panel, host.nextSibling); else app.querySelector(".res-grid").appendChild(panel);
  }
  function run() { if (st.screen === "intro") intro(); else if (st.screen === "results") results(); }
  new MutationObserver(run).observe(app, { childList: true }); run();
})();

  }
  if (window.__neoaxes) nxStart(); else document.addEventListener("DOMContentLoaded", nxStart);
})();
