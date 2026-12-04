/* NeoAxes app: intro, quiz (the petal fan), results, atlas, map, compare. */
(function () {
  "use strict";
  var S = NeoAxesScoring, M = MODEL, ITEMS = S.markQuick(ITEMS_RAW), BY = {}, NA = M.axes.length;
  ITEMS.forEach(function (i) { BY[i.id] = i; });
  var $app = document.getElementById("app"), KEY = "neoaxes.v2", timer = null;
  var MODES = {
    long: { name: "Deep reading", min: 20, note: "Every statement, 33 per axis, including the niche ones. The most precise reading." },
    standard: { name: "Standard", min: 10, note: "12 statements per axis. A solid reading in about ten minutes." },
    quick: { name: "Quick", min: 5, note: "6 statements per axis. A first sketch: wider margins of error." }
  };
  var st = { screen: "intro", mode: "standard", order: [], idx: 0, answers: {}, last: null, result: null, fromCode: false };
  window.__neoaxes = { state: st, ITEMS: ITEMS, MODEL: M, S: S, BY: BY };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function subset(mode) { return mode === "quick" ? ITEMS.filter(function (i) { return i.quick; }) : mode === "standard" ? ITEMS.filter(function (i) { return i.standard; }) : ITEMS; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /** Random order where neighbours come from different axes, and the agree/disagree direction keeps alternating. */
  function buildOrder(mode) {
    var by = {}; M.axes.forEach(function (a) { by[a.id] = shuffle(subset(mode).filter(function (i) { return i.axis === a.id; })); });
    var out = [], left = true;
    while (left) { left = false; shuffle(M.axes.map(function (a) { return a.id; })).forEach(function (id) { if (by[id].length) { out.push(by[id].shift().id); left = true; } }); }
    return out;
  }
  function save() { if (st.refine) return; try { localStorage.setItem(KEY, JSON.stringify({ mode: st.mode, order: st.order, idx: st.idx, answers: st.answers })); } catch (e) {} }
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || "null"); if (d && d.order && d.order.length && d.idx > 0 && d.idx < d.order.length && d.order.every(function (id) { return BY[id]; })) return d; } catch (e) {} return null; }
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function pctText(x) { return Math.round(x * 100); }
  function sgn(x) { return (x > 0 ? "+" : "") + Math.round(x * 100); }
  function copy(text, done) {
    function fb() { var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }
  function sigil(vals, px, glow) {
    var n = vals.length, R = 44, h = '<svg viewBox="0 0 100 100" width="' + px + '" height="' + px + '" aria-hidden="true"' + (glow ? ' class="sig glow"' : ' class="sig"') + ">";
    vals.forEach(function (v, i) {
      var L = R * (0.22 + 0.78 * ((v == null ? 0 : v) + 1) / 2), w = L * 0.36, c = "var(--c-" + M.axes[i].id + ")";
      h += '<g transform="translate(50 50) rotate(' + (i * 360 / n) + ')"><path d="M0 0C' + w * 0.95 + " " + -L * 0.28 + " " + w * 0.75 + " " + -L * 0.78 + " 0 " + -L + "C" + -w * 0.75 + " " + -L * 0.78 + " " + -w * 0.95 + " " + -L * 0.28 + ' 0 0Z" fill="' + c + '" fill-opacity=".5" stroke="' + c + '" stroke-width="1.4"/></g>';
    });
    return h + "</svg>";
  }
  /* portraits: figures/thumbs/<name>.jpg, then figures/<name>.jpg, then initials */
  function figSlug(n) { return n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l").replace(/Ł/g, "L").replace(/ø/g, "o").replace(/Ø/g, "O").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  window.NeoFigSlug = figSlug;
  function portraits(names) {
    return '<ul class="figs">' + names.map(function (n) {
      var ini = n.split(" ").filter(function (w) { return /^[A-ZÀ-Ž]/.test(w); }).map(function (w) { return w.charAt(0); });
      return '<li><span class="fig" data-ini="' + esc(ini.length > 1 ? ini[0] + ini[ini.length - 1] : ini.join("")) + '"><img src="figures/thumbs/' + figSlug(n) + '.jpg" alt="" loading="lazy" decoding="async"></span><span>' + esc(n) + "</span></li>";
    }).join("") + "</ul>";
  }
  document.addEventListener("error", function (e) {
    var img = e.target; if (!img.parentNode || img.parentNode.className !== "fig") return;
    if (img.src.indexOf("/thumbs/") >= 0) img.src = img.src.replace("/thumbs/", "/"); else img.remove();
  }, true);
  var figCss = document.createElement("style");
  figCss.textContent = ".figs{list-style:none;margin:.5rem 0 1rem;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:.8rem}.figs li{text-align:center;font-size:.76rem;line-height:1.25}" +
    ".fig{position:relative;display:block;aspect-ratio:3/4;margin-bottom:.35rem;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:rgba(255,255,255,.05)}" +
    ".fig::before{content:attr(data-ini);position:absolute;inset:0;display:grid;place-items:center;font:800 1.2rem var(--font-display);color:var(--muted)}.fig img{position:relative;width:100%;height:100%;object-fit:cover;object-position:50% 20%}";
  document.head.appendChild(figCss);

  function setScreen(s) { st.screen = s; document.body.dataset.screen = s; window.scrollTo(0, 0); }

  /* ---------- history: every screen is a real page, so the browser's back and forward buttons work ---------- */
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  function here() { return location.hash.replace(/^#\/?/, ""); }
  /** route: "" (intro), "test", "code" or "result/<code>". Adds a history entry, or swaps the current one. */
  function go(route, replace) {
    if (here() === route) return;
    try { history[replace ? "replaceState" : "pushState"](null, "", route ? "#/" + route : location.pathname + location.search); } catch (e) {}
  }
  /** Draw whatever the address bar says, without adding history entries. Runs on load and on back / forward. */
  function apply() {
    clearTimeout(timer); if (window.NeoBloom) window.NeoBloom.stopReplay();
    var r = here(), d, res, code;
    if (r === "test") {
      if (st.order.length && st.idx < st.order.length) renderQuiz();
      else if ((d = load())) { st.mode = d.mode; st.order = d.order; st.idx = d.idx; st.answers = d.answers; renderQuiz(); }
      else { renderIntro(); go("", true); }
    } else if (r === "code") openCode();
    else if (r.indexOf("result/") === 0) {
      try { code = decodeURIComponent(r.slice(7)); } catch (e) { code = ""; }
      if (st.result && !st.fromCode && S.encode(M, st.result) === code) renderResults();
      else if ((res = S.decode(M, code))) { st.result = res; st.fromCode = true; renderResults(); }
      else { renderIntro(); go("", true); }
    } else renderIntro();
  }
  window.addEventListener("popstate", apply);

  /* ---------- intro ---------- */
  function renderIntro() {
    setScreen("intro"); document.title = "NeoAxes: an eight-axis political test";
    var saved = load();
    $app.innerHTML =
      '<section class="intro"><p class="eyebrow">An eight-axis political test</p><h1 class="word">NeoAxes</h1>' +
      '<p class="lede">Eight axes, balanced statements, and a result that shows where you pull both ways. Nothing is forced into a single label.</p>' +
      '<div class="modes" role="group" aria-label="Choose a reading length">' +
      ["standard", "long", "quick"].map(function (k) {
        var m = MODES[k], n = subset(k).length;
        return '<button class="mode' + (k === "standard" ? " rec" : "") + '" data-action="start" data-mode="' + k + '"><span class="mode-n">' + n + '</span><span class="mode-t">' + m.name + '</span><span class="mode-s">about ' + m.min + " min</span><span class=\"mode-d\">" + m.note + "</span>" + (k === "standard" ? '<i class="tag">Recommended</i>' : "") + "</button>";
      }).join("") + "</div>" +
      (saved ? '<p class="resume"><button class="btn ghost" data-action="resume">Resume your ' + MODES[saved.mode].name.toLowerCase() + " reading (" + saved.idx + " of " + saved.order.length + ' done)</button></p>' : "") +
      '<ul class="facts"><li><b>Balanced wording.</b> Every axis is tested with equal numbers of statements pointing each way, so saying yes to everything cancels out.</li>' +
      '<li><b>Private by design.</b> Your answers never leave this device. There is no account and no analytics. The only outside request is for the fonts, which load from Google Fonts.</li>' +
      '<li><b>Honest about doubt.</b> Each result shows a margin of error and flags axes where your answers pull both ways.</li></ul>' +
      '<p class="codeopen"><button class="link" data-action="opencode">Have a result code? Open it</button></p>' +
      '<p class="hoverhint">Move over the flower to read the eight axes. Click a petal to play it.</p></section>';
  }

  /* ---------- the petal fan ---------- */
  var STANCE = [["Reject", "Strongly disagree"], ["Doubt", "Disagree"], ["Torn", "Neutral or unsure"], ["Lean in", "Agree"], ["Embrace", "Strongly agree"]];
  var ANG = [-64, -32, 0, 32, 64], LEN = [12, 10.5, 9, 10.5, 12], FILL = [0, 0.1, 0.38, 0.68, 1];
  var PETAL = "M20 118C8 92 1 58 8 34C12 18 17 8 20 2C23 8 28 18 32 34C39 58 32 92 20 118Z";
  function fanHTML(axis) {
    var h = '<div class="nf" style="--c:var(--c-' + axis + ')"><div class="nf-fan" role="radiogroup" aria-labelledby="stmt">';
    for (var v = 1; v <= 5; v++) {
      h += '<button type="button" class="nf-p" role="radio" aria-checked="false" data-action="answer" data-v="' + v + '" aria-label="' + STANCE[v - 1][0] + ", " + STANCE[v - 1][1].toLowerCase() + '" style="--a:' + ANG[v - 1] + "deg;--h:" + LEN[v - 1] + "em;--fo:" + FILL[v - 1] + ";--i:" + (v - 1) + '">' +
        '<svg viewBox="0 0 40 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="nfg' + v + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="currentColor" stop-opacity=".04"/><stop offset="1" stop-color="currentColor" stop-opacity=".95"/></linearGradient></defs><path class="nf-body" d="' + PETAL + '" fill="url(#nfg' + v + ')"/><path class="nf-vein" d="M20 110V16"/></svg><i class="nf-key" aria-hidden="true">' + v + "</i></button>";
    }
    return h + '<span class="nf-end l">Disagree</span><span class="nf-end r">Agree</span></div><p class="nf-word idle" aria-hidden="true"></p></div>';
  }
  function pick(fan, e) {
    var r = fan.getBoundingClientRect(), fs = parseFloat(getComputedStyle(fan).fontSize) || 16;
    var dx = e.clientX - (r.left + r.width / 2), dy = (r.bottom - 0.4 * fs) - e.clientY, d = Math.hypot(dx, dy);
    if (d < 1.2 * fs || d > 15 * fs || dy < -0.6 * fs) return 0;
    var th = Math.atan2(dx, dy) * 180 / Math.PI; if (Math.abs(th) > 88) return 0;
    return Math.min(5, Math.max(1, Math.round(th / 32) + 3));
  }
  function fanWord(fan) {
    var w = fan.parentNode.querySelector(".nf-word"), v = +fan.dataset.hot || +fan.dataset.sel || 0;
    w.classList.toggle("idle", !v);
    w.innerHTML = v ? "<b>" + STANCE[v - 1][0] + "</b><span>" + STANCE[v - 1][1] + "</span>" : "<b>Pick a petal</b><span>Tap, or sweep and release. Keys 1 to 5 work too.</span>";
  }
  function setHot(fan, v) {
    if ((+fan.dataset.hot || 0) === v) return; fan.dataset.hot = v;
    [].forEach.call(fan.querySelectorAll(".nf-p"), function (b) { b.classList.toggle("hot", +b.dataset.v === v); }); fanWord(fan);
  }
  function syncFan() {
    var fan = $app.querySelector(".nf-fan"); if (!fan) return;
    var v = st.answers[st.order[st.idx]] || 0; fan.dataset.sel = v;
    [].forEach.call(fan.querySelectorAll(".nf-p"), function (b) { var on = +b.dataset.v === v; b.classList.toggle("sel", on); b.setAttribute("aria-checked", String(on)); });
    fanWord(fan);
  }
  function wireFan(fan) {
    var down = false;
    fan.addEventListener("pointermove", function (e) { if (e.pointerType === "touch" && !down) return; setHot(fan, pick(fan, e)); });
    fan.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return; var v = pick(fan, e); if (!v) return;
      down = true; try { fan.setPointerCapture(e.pointerId); } catch (x) {} setHot(fan, v); e.preventDefault();
    });
    fan.addEventListener("pointerup", function (e) {
      if (!down) return; down = false; try { fan.releasePointerCapture(e.pointerId); } catch (x) {}
      var v = pick(fan, e); setHot(fan, e.pointerType === "mouse" ? v : 0); if (v) answer(v);
    });
    fan.addEventListener("pointercancel", function () { down = false; setHot(fan, 0); });
    fan.addEventListener("pointerleave", function () { if (!down) setHot(fan, 0); });
  }

  /* ---------- quiz ---------- */
  function startQuiz(mode) { wipe(); st.refine = false; st.refined = false; st.extra = []; st.mode = mode; st.order = buildOrder(mode); st.idx = 0; st.answers = {}; st.result = null; st.fromCode = false; st.last = null; go("test"); renderQuiz(); }
  function renderQuiz() {
    setScreen("quiz"); var id = st.order[st.idx], it = BY[id], total = st.order.length, ax = M.axes.filter(function (a) { return a.id === it.axis; })[0];
    document.title = "NeoAxes · " + (st.idx + 1) + " of " + total;
    $app.innerHTML =
      '<section class="quiz"><div class="qtop"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + st.idx + '"><i style="width:' + (st.idx / total * 100) + '%"></i></div>' +
      '<p class="count"><b>' + (st.idx + 1) + "</b> / " + total + " · " + (st.refine ? "Follow-up statements" : MODES[st.mode].name) + "</p></div>" +
      '<p class="qaxis" style="--c:var(--c-' + ax.id + ')">' + esc(ax.name) + "</p>" +
      '<h2 class="statement" id="stmt" aria-live="polite">' + esc(it.text) + "</h2>" + fanHTML(it.axis) +
      '<div class="qnav"><button class="btn ghost" data-action="back"' + (st.idx === 0 ? " disabled" : "") + '>Back</button><button class="btn ghost" data-action="skip">Skip</button><button class="btn ghost" data-action="quit">Finish early</button></div>' +
      '<p class="hint">Keys: 1 to 5 to answer, S to skip, left arrow to go back.</p></section>';
    wireFan($app.querySelector(".nf-fan")); syncFan();
  }
  function answer(v) {
    if (st.screen !== "quiz") return; var id = st.order[st.idx];
    if (v == null) delete st.answers[id]; else st.answers[id] = v;
    st.last = { id: id, v: v, t: Date.now() }; save(); syncFan(); clearTimeout(timer);
    timer = setTimeout(function () { if (st.idx + 1 >= st.order.length) finish(); else { st.idx++; save(); renderQuiz(); } }, v == null ? 0 : 230);
  }
  function back() { if (st.idx === 0) return; clearTimeout(timer); st.idx--; save(); renderQuiz(); }
  function finish() { clearTimeout(timer); if (st.refine) { st.order = (st.base || []).concat(st.order); st.refine = false; st.refined = true; } st.result = S.score(M, ITEMS, st.answers, st.refined ? "long" : st.mode); st.fromCode = false; wipe(); renderResults(); go("result/" + st.code); }

  /* ---------- follow-ups: a few extra statements when the closest matches are nearly tied ---------- */
  function protoVec(id) { var p = M.prototypes.filter(function (q) { return q.id === id; })[0]; return p ? p.v : null; }
  /** Ids of unseen statements on the axes where your closest candidates differ most (empty when no follow-up is needed). */
  function refineQuestions(res, ms) {
    if (st.fromCode || st.mode === "long" || (st.extra || []).length >= 20 || !res || !ms || ms.length < 2 || !st.order.length) return { ids: [], why: "" };
    var NF = window.NeoFigures, fm = []; try { fm = NF ? NF.match(S, res) : []; } catch (e) {}
    var tie = ms[0].closeness - ms[1].closeness < 0.01, figTie = fm.length > 1 && fm[0].closeness - fm[1].closeness < 0.005;
    var missing = res.axes.some(function (a) { return a.score === null; });
    if (!tie && !figTie && !missing) return { ids: [], why: "" };
    var cands = ms.slice(0, 3).map(function (m) { return protoVec(m.id); }).concat(fm.slice(0, 3).map(function (m) { return m.v; })).filter(Boolean);
    var seen = {}; st.order.concat(st.extra || []).forEach(function (id) { seen[id] = 1; });
    var fringe = cands.filter(function (v) { return v.reduce(function (s, x) { return s + Math.abs(x); }, 0) / v.length > 0.55; }).length >= cands.length / 2;
    var ranked = M.axes.map(function (ax, i) {
      var spread = 0; for (var a = 0; a < cands.length; a++) for (var b = a + 1; b < cands.length; b++) spread += Math.abs(cands[a][i] - cands[b][i]);
      var r = res.axes[i], unc = r.score === null ? 1 : Math.min(1, r.se || 0.3);
      return { i: i, w: (r.score === null ? 5 : spread) * ax.weight * (0.5 + unc) };
    }).sort(function (x, y) { return y.w - x.w; });
    var ids = [], dir = 1;
    ranked.slice(0, 5).forEach(function (r) {
      var pool = ITEMS.filter(function (it) { return it.axis === M.axes[r.i].id && !seen[it.id]; });
      if (fringe) pool.sort(function (x, y) { return (+/\d+/.exec(y.id)[0] > 25) - (+/\d+/.exec(x.id)[0] > 25); }); /* far-edge candidates: ask the niche statements first */
      for (var k = 0; k < 2; k++) {
        var pick = pool.filter(function (it) { return it.key === dir; })[0] || pool[0]; if (!pick) break;
        ids.push(pick.id); pool = pool.filter(function (it) { return it !== pick; }); dir = -dir;
      }
    });
    ids = shuffle(ids.slice(0, 10));
    var why = missing ? "Some axes have too few answers for a firm reading." : tie ? "Your closest traditions, " + ms[0].name + " and " + ms[1].name + ", are nearly tied." : "Your two closest figures are nearly tied.";
    return { ids: ids, why: why };
  }
  function refinePanel(res, ms) {
    var q = refineQuestions(res, ms); if (!q.ids.length) return "";
    return '<section class="panel" style="margin-bottom:1.2rem"><h3>Sharpen your result</h3><p class="sub">' + esc(q.why) + " " + q.ids.length + " more statements, chosen to tell your closest matches apart, can settle it.</p>" +
      '<div class="actions"><button class="btn primary" data-action="refine">Answer ' + q.ids.length + " more</button></div></section>";
  }
  function startRefine() {
    var q = refineQuestions(st.result, st.matches); if (!q.ids.length) return;
    st.base = st.order; st.extra = (st.extra || []).concat(q.ids); st.order = q.ids; st.idx = 0; st.refine = true; st.last = null; go("test"); renderQuiz();
  }

  /* ---------- results ---------- */
  function lean(a, ax) {
    if (a.score === null) return "Not enough answers";
    var w = S.strength(a.score); if (w === "balanced") return "Balanced between " + ax.left.toLowerCase() + " and " + ax.right.toLowerCase();
    return w.charAt(0).toUpperCase() + w.slice(1) + " " + (a.score < 0 ? ax.left : ax.right).toLowerCase();
  }
  function splitBar(a, color) {
    if (a.score === null) return '<div class="split off"></div>';
    var lp = Math.round((1 - a.score) / 2 * 100), rp = 100 - lp;
    return '<div class="split" style="--c:' + color + ";--l:" + lp + "%;--lo:" + (a.lo + 1) / 2 * 100 + "%;--hi:" + (a.hi + 1) / 2 * 100 + '%"><i class="sg sl"><b' + (lp < 14 ? ' class="q"' : "") + ">" + lp + '%</b></i><i class="sg sr"><b' + (rp < 14 ? ' class="q"' : "") + ">" + rp + '%</b></i><i class="hatch"></i></div>';
  }
  function track(a, ax) { return splitBar(a, "var(--c-" + ax.id + ")"); }
  function axesPanel(res) {
    return '<section class="panel"><h3>Your eight axes</h3><p class="sub">Each bar splits 100% between the two ends. The hatched strip is the margin of error.</p><div class="axes">' +
      M.axes.map(function (ax, i) {
        var a = res.axes[i];
        return '<div class="axrow" style="--c:var(--c-' + ax.id + ')"><div class="axhead"><b>' + esc(ax.name) + "</b><span>" + esc(lean(a, ax)) + (a.score !== null ? ' <em>' + sgn(a.score) + "</em>" : "") + "</span></div>" +
          track(a, ax) + '<div class="poles"><span>' + esc(ax.left) + "</span><span>" + esc(ax.right) + "</span></div>" +
          '<p class="axnote">' + (a.score === null ? "Needs at least " + (st.mode === "quick" ? 3 : 5) + " answers on this axis." : (a.mixed ? "Your answers pull both ways here, so this score is an average of opposing views. " : "") + (a.n ? "Based on " + a.n + " answers." : "")) + "</p></div>";
      }).join("") + "</div></section>";
  }
  function matchList(ms) {
    return ms.map(function (m, k) {
      var t = TRAD[m.id] || {}, close = pctText(m.closeness);
      return '<details class="trad"' + (k === 0 && ms.length < 6 ? " open" : "") + '><summary><span class="tn">' + esc(m.name) + '</span><span class="tbar"><i style="width:' + close + '%"></i></span><span class="tp">' + close + "%</span></summary>" +
        '<div class="tbody"><p>' + esc(m.desc) + "</p>" + (t.m ? '<p><b>Movements:</b> ' + t.m.map(esc).join(" · ") + "</p>" : "") + (t.f ? '<p><b>Associated figures:</b></p>' + portraits(t.f) : "") +
        (t.v ? '<p><b>What supporters emphasise:</b> ' + esc(t.v) + "</p>" : "") + (t.c ? '<p><b>What critics say:</b> ' + esc(t.c) + "</p>" : "") +
        (m.gaps.length ? '<p class="gap"><b>Biggest differences from you:</b> ' + m.gaps.slice(0, 2).map(function (g) { var ax = M.axes.filter(function (x) { return x.id === g.axis; })[0]; return esc(ax.name) + " (" + (g.gap > 0 ? "you are more " + ax.right.toLowerCase() : "you are more " + ax.left.toLowerCase()) + ")"; }).join(", ") + ".</p>" : "") + "</div></details>";
    }).join("");
  }
  function mapSVG(res, xi, yi, ms) {
    var P = 36, Z = 400 - 2 * P, X = function (s) { return P + (s + 1) / 2 * Z; }, Y = function (s) { return P + (1 - (s + 1) / 2) * Z; }, ax = M.axes;
    var top = {}; ms.slice(0, 3).forEach(function (m) { top[m.id] = 1; });
    var h = '<svg viewBox="0 0 400 400" class="map" role="img" aria-label="Map of traditions on ' + esc(ax[xi].name) + " and " + esc(ax[yi].name) + '">' +
      '<rect x="' + P + '" y="' + P + '" width="' + Z + '" height="' + Z + '" class="mframe"/><line x1="200" y1="' + P + '" x2="200" y2="' + (P + Z) + '" class="mgrid"/><line x1="' + P + '" y1="200" x2="' + (P + Z) + '" y2="200" class="mgrid"/>' +
      '<text x="' + P + '" y="' + (P + Z + 22) + '" class="mlab">' + esc(ax[xi].left) + '</text><text x="' + (P + Z) + '" y="' + (P + Z + 22) + '" class="mlab" text-anchor="end">' + esc(ax[xi].right) + "</text>" +
      '<text x="' + (P - 10) + '" y="' + (P + Z) + '" class="mlab" transform="rotate(-90 ' + (P - 10) + " " + (P + Z) + ')">' + esc(ax[yi].left) + '</text><text x="' + (P - 10) + '" y="' + P + '" class="mlab" text-anchor="end" transform="rotate(-90 ' + (P - 10) + " " + P + ')">' + esc(ax[yi].right) + "</text>";
    M.prototypes.forEach(function (p) {
      var x = X(p.v[xi]), y = Y(p.v[yi]);
      h += '<g class="mp' + (top[p.id] ? " top" : "") + '"><circle cx="' + x + '" cy="' + y + '" r="' + (top[p.id] ? 5 : 3.4) + '"><title>' + esc(p.name) + "</title></circle>" + (top[p.id] ? '<text x="' + (x + 8) + '" y="' + (y + 3) + '">' + esc(p.name) + "</text>" : "") + "</g>";
    });
    var a = res.axes[xi], b = res.axes[yi];
    if (a.score !== null && b.score !== null) h += '<g class="me"><circle cx="' + X(a.score) + '" cy="' + Y(b.score) + '" r="14" class="halo"/><circle cx="' + X(a.score) + '" cy="' + Y(b.score) + '" r="6"/><text x="' + X(a.score) + '" y="' + (Y(b.score) - 16) + '" text-anchor="middle">You</text></g>';
    else h += '<text x="200" y="200" text-anchor="middle" class="mlab">Not enough answers on these two axes</text>';
    return h + "</svg>";
  }
  function summaryText(res, title, ms, code) {
    return "NeoAxes: " + title + "\nClosest tradition: " + ms[0].name + " (" + pctText(ms[0].closeness) + "% match)\n" +
      M.axes.map(function (ax, i) { return ax.name + ": " + lean(res.axes[i], ax) + (res.axes[i].score !== null ? " (" + sgn(res.axes[i].score) + ")" : ""); }).join("\n") + "\nCode: " + code;
  }
  function renderResults() {
    setScreen("results"); var res = st.result, ms = S.match(M, res), title = S.titleFor(M, res), code = S.encode(M, res), sig = S.signature(M, res);
    var nu = st.fromCode ? [] : S.nuances(M, res, ITEMS, st.answers), stl = res.style;
    document.title = "NeoAxes · " + title.text; st.matches = ms; st.title = title; st.code = code;
    var n8 = res.axes.filter(function (a) { return a.score !== null; }).length;
    $app.innerHTML =
      '<section class="results"><div class="hero"><div class="hero-t"><p class="eyebrow">' + (st.fromCode ? "A shared result" : "Your reading · " + res.answered + " of " + res.total + " statements · " + MODES[st.mode].name + (st.refined ? " + follow-ups" : "")) + "</p>" +
      '<h1 class="rtitle">' + esc(title.text) + "</h1>" +
      (n8 ? '<p class="rsub">Closest tradition: <b>' + esc(ms[0].name) + "</b>, a " + pctText(ms[0].closeness) + "% match" + (n8 < NA ? " (using " + n8 + " of " + NA + " axes)" : "") + ".</p>" : '<p class="rsub">Not enough answers to place you yet. Answer at least ' + (st.mode === "quick" ? 3 : 5) + " statements per axis for a full reading.</p>") +
      '<div class="actions"><button class="btn primary" data-action="card">Download bloom card</button><button class="btn" data-action="hear">Hear your bloom</button>' + (st.fromCode ? "" : '<button class="btn" data-action="replay">Watch it form</button>') +
      '<button class="btn" data-action="copysummary">Copy summary</button><button class="btn ghost" data-action="again">Take it again</button></div><p class="toast" id="toast" role="status"></p></div>' +
      '<div class="res-flower" id="res-flower" aria-hidden="true"></div></div>' + refinePanel(res, ms) +
      '<div class="grid2">' +
      '<section class="panel"><h3>Your signature</h3>' + (sig.length ? sig.map(function (s) { return '<p class="sig-row">' + '<span class="pair"><i style="background:var(--c-' + M.axes[s.a].id + ')"></i><i style="background:var(--c-' + M.axes[s.b].id + ')"></i></span>' + esc(s.text) + "</p>"; }).join("") : '<p class="muted">No strong two-axis combination stands out. Your views are spread fairly evenly.</p>') +
      '<h3 class="h3b">Where you pull both ways</h3>' + (nu.length ? nu.map(function (x) { return '<div class="nuance" style="--c:var(--c-' + M.axes[x.i].id + ')"><b>' + esc(M.axes[x.i].name) + '</b><p>You answered <em>' + STANCE[x.pos.r - 1][1].toLowerCase() + "</em> to “" + esc(x.pos.it.text) + "” but <em>" + STANCE[x.neg.r - 1][1].toLowerCase() + "</em> to “" + esc(x.neg.it.text) + "”.</p></div>"; }).join("") : '<p class="muted">' + (st.fromCode ? "Individual answers are not stored in a code, so this section is only available on your own device." : "Your answers are consistent within each axis. Nothing pulls hard in two directions.") + "</p>") + "</section>" +
      axesPanel(res) + "</div>" +
      '<section class="panel"><h3>Closest traditions</h3><p class="sub">Matches are distances on all axes you answered, not verdicts about who you are. Open one to see its history, its supporters and its critics.</p>' + matchList(ms.slice(0, 3)) + "</section>" +
      (window.NeoProfiles ? window.NeoProfiles.panel(res, ms) : "") +
      (window.NeoCabinet ? window.NeoCabinet.panel(res) : "") +
      '<section class="panel"><h3>The map</h3><p class="sub">Choose any two axes to see where you sit among the traditions.</p><div class="mapctl"><label>Across <select id="mx">' + M.axes.map(function (a, i) { return '<option value="' + i + '"' + (i === 0 ? " selected" : "") + ">" + esc(a.name) + "</option>"; }).join("") + '</select></label><label>Up <select id="my">' + M.axes.map(function (a, i) { return '<option value="' + i + '"' + (i === 1 ? " selected" : "") + ">" + esc(a.name) + "</option>"; }).join("") + '</select></label></div><div id="mapbox">' + mapSVG(res, 0, 1, ms) + "</div></section>" +
      '<section class="panel"><h3>The full atlas</h3><p class="sub">All ' + M.prototypes.length + " reference traditions, closest first.</p>" + matchList(ms.slice(3)) + "</section>" +
      '<div class="grid2"><section class="panel"><h3>Share and compare</h3><p class="sub">This code holds only your scores, never your answers.</p><div class="codebox"><code id="code">' + esc(code) + '</code><button class="btn" data-action="copycode">Copy</button></div><button class="btn" data-action="copylink" style="margin-top:.6rem">Copy link to this result</button>' +
      '<label class="cmp">Compare with a friend’s code<input id="cmpin" placeholder="NAX2-…" autocomplete="off" spellcheck="false"></label><button class="btn" data-action="compare">Compare</button><div id="cmpout" aria-live="polite"></div></section>' +
      '<section class="panel"><h3>How to read this</h3><p class="muted">Each axis is the average of ' + (st.mode === "long" ? "25" : st.mode === "standard" ? "12" : "6") + " statements, half worded one way and half the other, so agreeing with everything cancels out. The band is an 80% margin of error from your own answers." +
      (stl && stl.agreeShare !== null ? " You agreed with " + pctText(stl.agreeShare) + "% of statements, disagreed with " + pctText(stl.disagreeShare) + "%, and chose an extreme answer " + pctText(stl.extremeShare) + "% of the time." : "") +
      " Traditions are simplified reference points, not boxes. This is a thinking tool, not a diagnosis, and scores shift with how a statement is worded.</p></section></div></section>";
    var mx = document.getElementById("mx"), my = document.getElementById("my");
    function redraw() { document.getElementById("mapbox").innerHTML = mapSVG(res, +mx.value, +my.value, ms); }
    mx.addEventListener("change", redraw); my.addEventListener("change", redraw);
  }
  function toast(msg) { var t = document.getElementById("toast"); if (!t) return; t.textContent = msg; clearTimeout(t._h); t._h = setTimeout(function () { t.textContent = ""; }, 2600); }
  function compare() {
    var out = document.getElementById("cmpout"), other = S.decode(M, document.getElementById("cmpin").value), mine = st.result;
    if (!other) { out.innerHTML = '<p class="err">That does not look like a NeoAxes code. It should start with NAX2- and have eight groups.</p>'; return; }
    var sim = S.similarity(M, mine, other);
    out.innerHTML = '<p class="simbig"><b>' + (sim === null ? "n/a" : pctText(sim) + "%") + "</b> alike" + "</p>" + M.axes.map(function (ax, i) {
      var a = mine.axes[i], b = other.axes[i]; if (a.score === null || b.score === null) return "";
      return '<div class="cmprow" style="--c:var(--c-' + ax.id + ')"><span>' + esc(ax.name) + '</span><div class="track"><i class="mid"></i><i class="dot" style="left:' + (a.score + 1) / 2 * 100 + '%"></i><i class="dot you2" style="left:' + (b.score + 1) / 2 * 100 + '%"></i></div><em>' + Math.round(Math.abs(a.score - b.score) * 50) + " apart</em></div>";
    }).join("") + '<p class="muted">Filled dot: you. Ring: them.</p>';
  }
  function openCode() {
    setScreen("results"); document.title = "NeoAxes · open a code";
    $app.innerHTML = '<section class="intro"><p class="eyebrow">Open a result</p><h1 class="word small">Paste a code</h1><div class="codebox"><input id="codein" placeholder="NAX2-…" autocomplete="off" spellcheck="false" aria-label="Result code"><button class="btn primary" data-action="loadcode">Open</button></div><p class="err" id="codeerr" role="alert"></p><p><button class="link" data-action="home">Back</button></p></section>';
    document.getElementById("codein").focus();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-action]"); if (!t) return; var a = t.getAttribute("data-action");
    if (window.NeoBloom && a !== "replay") window.NeoBloom.stopReplay();
    if (a === "answer") answer(parseInt(t.getAttribute("data-v"), 10));
    else if (a === "start") startQuiz(t.getAttribute("data-mode"));
    else if (a === "refine") startRefine();
    else if (a === "resume") { var d = load(); if (d) { st.refine = false; st.refined = false; st.extra = []; st.mode = d.mode; st.order = d.order; st.idx = d.idx; st.answers = d.answers; go("test"); renderQuiz(); } }
    else if (a === "back") back();
    else if (a === "skip") answer(null);
    else if (a === "quit") { if (Object.keys(st.answers).length < 5) { renderIntro(); wipe(); go(""); } else finish(); }
    else if (a === "again" || a === "home") { wipe(); renderIntro(); go(""); }
    else if (a === "opencode") { go("code"); openCode(); }
    else if (a === "loadcode") { var r = S.decode(M, document.getElementById("codein").value); if (!r) { document.getElementById("codeerr").textContent = "That does not look like a NeoAxes code. It should start with NAX2- and have eight groups."; return; } st.result = r; st.fromCode = true; renderResults(); go("result/" + st.code); }
    else if (a === "copycode") copy(st.code, function () { toast("Code copied"); t.textContent = "Copied"; setTimeout(function () { t.textContent = "Copy"; }, 1500); });
    else if (a === "copylink") copy(location.href.split("#")[0] + "#/result/" + st.code, function () { toast("Link copied"); });
    else if (a === "copysummary") copy(summaryText(st.result, st.title.text, st.matches, st.code), function () { toast("Summary copied"); });
    else if (a === "compare") compare();
    else if (a === "card" && window.NeoBloom) window.NeoBloom.card(st.result, st.title.text, st.matches[0], st.code);
    else if (a === "hear" && window.NeoBloom) { window.NeoBloom.hear(st.result); toast("Playing your bloom"); }
    else if (a === "replay" && window.NeoBloom) window.NeoBloom.replay();
  });
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape" && window.NeoBloom) window.NeoBloom.stopReplay();
    if (st.screen !== "quiz") return;
    if (e.key >= "1" && e.key <= "5") answer(parseInt(e.key, 10));
    else if (e.key === "s" || e.key === "S") answer(null);
    else if (e.key === "ArrowLeft" || e.key === "Backspace") { e.preventDefault(); back(); }
  });
  document.getElementById("logo").innerHTML = sigil(M.axes.map(function () { return 0.85; }), 30, true);
  apply();
})();
