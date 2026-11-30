g/* NeoAxes engine. Pure functions, no DOM. Works for any number of axes, in the browser and in Node. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NeoAxesScoring = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var CODE_PREFIX = "NAX2-";

  /** Flag the balanced subsets: quick = 3 per direction per axis, standard = the first 12 per axis. */
  function markQuick(items) {
    var seen = {}, perAxis = {};
    return items.map(function (it) {
      var k = it.axis + ":" + it.key;
      seen[k] = (seen[k] || 0) + 1; perAxis[it.axis] = (perAxis[it.axis] || 0) + 1;
      return Object.assign({}, it, { quick: seen[k] <= 3, standard: perAxis[it.axis] <= 12 });
    });
  }
  /** Answer 1..5 -> -1..+1, times the item key so +1 always means "toward the right pole". */
  function itemSignal(item, response) { return ((response - 3) / 2) * item.key; }
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
  function sampleSd(a) {
    if (a.length < 2) return 0;
    var m = mean(a);
    return Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1));
  }
  function empty(id) { return { id: id, score: null, n: 0, se: null, sd: null, lo: null, hi: null, mixed: false }; }

  /* ---------- validation: nothing reaches the maths unless it is well-formed ---------- */
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function fin(x) { return typeof x === "number" && isFinite(x); }
  /** A valid answer is a whole number 1..5 (a numeric string such as "4" from storage is accepted). Anything else returns null. */
  function cleanResponse(r) {
    if (typeof r === "string" && /^\s*[1-5]\s*$/.test(r)) r = Number(r);
    return typeof r === "number" && r >= 1 && r <= 5 && Math.floor(r) === r ? r : null;
  }
  /** Structural problems in the model, as a list of readable strings (empty = fine). */
  function checkModel(model) {
    var bad = [];
    if (!model || typeof model !== "object") return ["model is missing"];
    if (!Array.isArray(model.axes) || !model.axes.length) bad.push("model.axes must be a non-empty array");
    else {
      var ids = {};
      model.axes.forEach(function (ax, i) {
        if (!ax || typeof ax.id !== "string" || !ax.id) { bad.push("axis " + i + " has no id"); return; }
        if (has(ids, ax.id)) bad.push("duplicate axis id " + ax.id); ids[ax.id] = 1;
        if (!fin(ax.weight) || ax.weight <= 0) bad.push("axis " + ax.id + " needs a positive weight");
      });
    }
    var c = model.scoring;
    if (!c || typeof c !== "object") bad.push("model.scoring is missing");
    else {
      ["minAnswersPerAxisQuick", "minAnswersPerAxisFull"].forEach(function (k) { if (!fin(c[k]) || c[k] < 1 || Math.floor(c[k]) !== c[k]) bad.push("scoring." + k + " must be a whole number >= 1"); });
      ["intervalZ", "matchMaxDist"].forEach(function (k) { if (!fin(c[k]) || c[k] <= 0) bad.push("scoring." + k + " must be a positive number"); });
      if (!fin(c.mixedSd) || c.mixedSd < 0) bad.push("scoring.mixedSd must be a number >= 0");
    }
    if (model.prototypes != null) {
      if (!Array.isArray(model.prototypes)) bad.push("model.prototypes must be an array");
      else {
        var pid = {}, na = Array.isArray(model.axes) ? model.axes.length : 0;
        model.prototypes.forEach(function (p, i) {
          if (!p || typeof p.id !== "string") { bad.push("prototype " + i + " has no id"); return; }
          if (has(pid, p.id)) bad.push("duplicate prototype id " + p.id); pid[p.id] = 1;
          if (!Array.isArray(p.v) || p.v.length !== na) bad.push("prototype " + p.id + " needs " + na + " values");
          else p.v.forEach(function (x, j) { if (x != null && (!fin(x) || x < -1 || x > 1)) bad.push("prototype " + p.id + " value " + j + " is outside -1..1"); });
        });
      }
    }
    return bad;
  }
  /** Structural problems in the item list: unique ids, a known axis, a key of exactly +1 or -1. */
  function checkItems(model, items) {
    var bad = [], ids = {}, axes = {};
    if (!Array.isArray(items) || !items.length) return ["items must be a non-empty array"];
    if (model && Array.isArray(model.axes)) model.axes.forEach(function (ax) { if (ax) axes[ax.id] = 1; });
    items.forEach(function (it, i) {
      if (!it || typeof it.id !== "string" || !it.id) { bad.push("item " + i + " has no id"); return; }
      if (has(ids, it.id)) bad.push("duplicate item id " + it.id); ids[it.id] = 1;
      if (!has(axes, it.axis)) bad.push("item " + it.id + " belongs to unknown axis " + it.axis);
      if (it.key !== 1 && it.key !== -1) bad.push("item " + it.id + " must have key +1 or -1");
    });
    return bad;
  }
  /** How many statements point each way on every axis, for the quick, standard and full sets. */
  function balance(model, items) {
    var marked = items.some(function (i) { return i.quick === undefined || i.standard === undefined; }) ? markQuick(items) : items, out = {};
    [["quick", "quick"], ["standard", "standard"], ["long", null]].forEach(function (m) {
      out[m[0]] = model.axes.map(function (ax) {
        var plus = 0, minus = 0;
        marked.forEach(function (it) { if (it.axis !== ax.id || (m[1] && !it[m[1]])) return; if (it.key > 0) plus++; else if (it.key < 0) minus++; });
        return { id: ax.id, plus: plus, minus: minus, balanced: plus === minus, bias: plus + minus ? (plus - minus) / (plus + minus) : 0 };
      });
    });
    return out;
  }
  /** Full audit: { ok, problems (must fix), warnings (worth knowing), balance }. Safe to call from tests or a console. */
  function validate(model, items) {
    var problems = checkModel(model).concat(checkItems(model, items)), warnings = [], bal = null;
    if (!problems.length) {
      bal = balance(model, items);
      Object.keys(bal).forEach(function (mode) { bal[mode].forEach(function (b) {
        if (!b.balanced) warnings.push(b.id + " (" + mode + "): " + b.plus + " statements point right, " + b.minus + " point left; answering yes to everything would score " + (b.bias > 0 ? "+" : "") + b.bias.toFixed(3));
      }); });
    }
    return { ok: !problems.length, problems: problems, warnings: warnings, balance: bal };
  }

  /** answers: { itemId: 1..5 }, missing = skipped. mode: quick | standard | long. */
  function score(model, items, answers, mode) {
    var bad = checkModel(model).concat(checkItems(model, items));
    if (bad.length) throw new TypeError("NeoAxes: invalid model or items: " + bad.slice(0, 4).join("; ") + (bad.length > 4 ? " (+" + (bad.length - 4) + " more)" : ""));
    if (!answers || typeof answers !== "object") throw new TypeError("NeoAxes: answers must be an object of itemId -> 1..5");
    var cfg = model.scoring, invalid = [], minN = mode === "quick" ? cfg.minAnswersPerAxisQuick : cfg.minAnswersPerAxisFull;
    var used = mode === "quick" ? items.filter(function (i) { return i.quick; }) : mode === "standard" ? items.filter(function (i) { return i.standard; }) : items;
    var raw = [], known = {};
    items.forEach(function (it) { known[it.id] = 1; });
    var unknown = Object.keys(answers).filter(function (k) { return !has(known, k); });
    var axes = model.axes.map(function (ax) {
      var sig = [];
      used.forEach(function (it) {
        if (it.axis !== ax.id) return;
        if (!has(answers, it.id) || answers[it.id] == null) return;
        var r = cleanResponse(answers[it.id]); if (r === null) { invalid.push(it.id); return; }
        raw.push(r); sig.push(itemSignal(it, r));
      });
      var n = sig.length; if (n < minN) { var e = empty(ax.id); e.n = n; return e; }
      var s = mean(sig), sd = sampleSd(sig), se = sd / Math.sqrt(n), half = cfg.intervalZ * se;
      return { id: ax.id, score: s, n: n, se: se, sd: sd, lo: Math.max(-1, s - half), hi: Math.min(1, s + half), mixed: sd >= cfg.mixedSd };
    });
    var cnt = function (f) { return raw.filter(f).length; }, a = raw.length;
    return {
      axes: axes, answered: a, total: used.length, invalid: invalid, unknown: unknown, complete: axes.every(function (x) { return x.score !== null; }),
      style: { agreeShare: a ? cnt(function (r) { return r >= 4; }) / a : null, disagreeShare: a ? cnt(function (r) { return r <= 2; }) / a : null,
        extremeShare: a ? cnt(function (r) { return r === 1 || r === 5; }) / a : null, neutralShare: a ? cnt(function (r) { return r === 3; }) / a : null }
    };
  }

  function strength(s) { var a = Math.abs(s); return a < 0.12 ? "balanced" : a < 0.35 ? "leaning" : a < 0.65 ? "clearly" : "strongly"; }

  /** Weighted distance to each tradition over the axes that have a score. */
  function match(model, result) {
    var cfg = model.scoring, full = model.axes.reduce(function (s, ax) { return s + ax.weight; }, 0);
    return model.prototypes.map(function (p) {
      var sum = 0, wsum = 0, gaps = [];
      model.axes.forEach(function (ax, i) {
        var a = result.axes[i]; if (!a || a.score === null || p.v[i] == null) return;
        var d = a.score - p.v[i]; sum += ax.weight * d * d; wsum += ax.weight;
        gaps.push({ axis: ax.id, gap: d, weighted: Math.abs(d) * Math.sqrt(ax.weight) });
      });
      var dist = wsum ? Math.sqrt(sum * (full / wsum)) : Infinity;
      gaps.sort(function (x, y) { return y.weighted - x.weighted; });
      return { id: p.id, name: p.name, desc: p.desc, dist: dist, closeness: Math.max(0, 1 - dist / cfg.matchMaxDist), gaps: gaps };
    }).sort(function (a, b) { return a.dist - b.dist; });
  }

  function hex2(n) { n = Math.max(0, Math.min(255, Math.round(n))); return (n < 16 ? "0" : "") + n.toString(16); }
  /** Result code: per axis 7 hex chars = score(2) se(2) sd(2) n(1). */
  function encode(model, result) {
    return CODE_PREFIX + result.axes.map(function (a) {
      if (a.score === null || !fin(a.score) || !fin(a.se) || !fin(a.sd)) return "0000000";
      return hex2(a.score * 100 + 100) + hex2(Math.min(99, a.se * 100)) + hex2(Math.min(99, a.sd * 100)) + Math.min(15, a.n).toString(16);
    }).join("-");
  }
  /** Reads NAX2 codes, and the six-axis codes (NAX1 and earlier working names), padding the new axes as "not answered". */
  function decode(model, code) {
    if (typeof code !== "string") return null;
    var c = code.trim(), m = /^(NAX2|NAX1|PLX1|SXT1)-/.exec(c); if (!m) return null;
    var parts = c.slice(m[0].length).split("-"), want = m[1] === "NAX2" ? model.axes.length : 6;
    if (parts.length !== want || want > model.axes.length) return null;
    while (parts.length < model.axes.length) parts.push("0000000");
    var cfg = model.scoring, axes = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i]; if (!/^[0-9a-fA-F]{7}$/.test(p)) return null;
      var n = parseInt(p.charAt(6), 16);
      if (n === 0) { if (p !== "0000000") return null; axes.push(empty(model.axes[i].id)); continue; } /* "not answered" has exactly one spelling */
      var s = (parseInt(p.slice(0, 2), 16) - 100) / 100; if (s < -1 || s > 1) return null;
      var se = parseInt(p.slice(2, 4), 16) / 100, sd = parseInt(p.slice(4, 6), 16) / 100, half = cfg.intervalZ * se;
      if (se > sd || (n === 1 && (se !== 0 || sd !== 0))) return null; /* se = sd / sqrt(n) can never exceed sd, and one answer has no spread */
      axes.push({ id: model.axes[i].id, score: s, n: n, se: se, sd: sd, lo: Math.max(-1, s - half), hi: Math.min(1, s + half), mixed: sd >= cfg.mixedSd });
    }
    return { axes: axes, answered: null, total: null, complete: axes.every(function (a) { return a.score !== null; }), style: null };
  }

  /** How alike two people are, 0..1, over the axes both have. */
  function similarity(model, a, b) {
    var sum = 0, wsum = 0, full = model.axes.reduce(function (s, ax) { return s + ax.weight; }, 0);
    model.axes.forEach(function (ax, i) {
      if (a.axes[i].score === null || b.axes[i].score === null) return;
      var d = a.axes[i].score - b.axes[i].score; sum += ax.weight * d * d; wsum += ax.weight;
    });
    return wsum ? Math.max(0, 1 - Math.sqrt(sum * (full / wsum)) / model.scoring.matchMaxDist) : null;
  }

  /* ---------- the words that describe a reading ---------- */
  var POLE = {
    ECON: { L: ["Market-minded", "Enterpriser"], R: ["Solidarist", "Egalitarian"] },
    CULT: { L: ["Traditional", "Custodian"], R: ["Progressive", "Reformer"] },
    LIB: { L: ["Liberty-first", "Libertarian"], R: ["Order-minded", "Guardian"] },
    NAT: { L: ["Cosmopolitan", "Internationalist"], R: ["Patriotic", "Patriot"] },
    ECOL: { L: ["Growth-minded", "Builder"], R: ["Ecological", "Steward"] },
    INST: { L: ["Institutional", "Pragmatist"], R: ["Insurgent", "Disruptor"] },
    TECH: { L: ["Cautious", "Sceptic"], R: ["Tech-forward", "Accelerator"] },
    FORCE: { L: ["Peace-first", "Peacemaker"], R: ["Security-minded", "Hawk"] }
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
    { a: "LIB", sa: -1, b: "NAT", sb: 1, t: "Strong on personal freedom and on national self-rule at the same time." },
    { a: "TECH", sa: 1, b: "ECOL", sb: 1, t: "Ecology-first and tech-forward: innovation as the way to heal the planet, from clean energy to lab-grown food." },
    { a: "TECH", sa: -1, b: "ECOL", sb: 1, t: "Ecology-first and tech-cautious: a slower, smaller, more local way of living, close to the degrowth outlook." },
    { a: "TECH", sa: 1, b: "ECON", sb: -1, t: "Tech-forward and market-led: let builders build and let competition sort it out, the accelerationist mix." },
    { a: "TECH", sa: 1, b: "LIB", sb: -1, t: "Tech-forward and liberty-first: freedom to experiment with new tools and with one's own body and life." },
    { a: "FORCE", sa: -1, b: "NAT", sb: -1, t: "Peace-first and cosmopolitan: security through diplomacy, shared institutions and open borders." },
    { a: "FORCE", sa: 1, b: "NAT", sb: 1, t: "Strength-first and national-first: security nationalism, with a strong army behind firm borders." },
    { a: "FORCE", sa: -1, b: "LIB", sb: -1, t: "Peace-first and liberty-first: wary of state power both at home and in the use of the military abroad." },
    { a: "FORCE", sa: 1, b: "LIB", sb: 1, t: "Strength-first and order-first: a security-state outlook, at home and abroad." }
  ];
  function axIndex(model, id) { for (var i = 0; i < model.axes.length; i++) if (model.axes[i].id === id) return i; return -1; }

  /** A two-word name from the two strongest axes. */
  function titleFor(model, res) {
    var r = []; res.axes.forEach(function (a, i) { if (a.score !== null) r.push({ i: i, s: a.score, m: Math.abs(a.score) }); });
    r.sort(function (x, y) { return y.m - x.m; });
    if (!r.length) return { text: "Not enough answers yet", i1: 0, i2: 1 };
    var side = function (x) { return POLE[model.axes[x.i].id][x.s < 0 ? "L" : "R"]; };
    if (r[0].m < 0.15) return { text: "The Open Centre", i1: r[0].i, i2: r[0].i };
    if (r.length < 2 || r[1].m < 0.2) return { text: side(r[0])[0] + " at heart", i1: r[0].i, i2: r[0].i };
    return { text: side(r[0])[0] + " " + side(r[1])[1], i1: r[0].i, i2: r[1].i };
  }
  /** Pairs of strong axes that make a recognisable combination, strongest first. */
  function signature(model, res) {
    var out = [];
    COMBOS.forEach(function (c) {
      var ia = axIndex(model, c.a), ib = axIndex(model, c.b), A = res.axes[ia], B = res.axes[ib];
      if (!A || !B || A.score === null || B.score === null || A.score * c.sa < 0.25 || B.score * c.sb < 0.25) return;
      out.push({ a: ia, b: ib, text: c.t, power: Math.abs(A.score) * Math.abs(B.score) });
    });
    return out.sort(function (x, y) { return y.power - x.power; }).slice(0, 3);
  }
  /** On axes flagged "mixed", the two answers that pull hardest toward opposite poles. */
  function nuances(model, res, items, answers) {
    var out = [];
    res.axes.forEach(function (a, i) {
      if (a.score === null || !a.mixed) return;
      var id = model.axes[i].id, pos = null, neg = null;
      items.forEach(function (it) {
        if (it.axis !== id) return; var r = answers[it.id]; if (r == null) return;
        var sg = itemSignal(it, r);
        if (sg >= 0.5 && (!pos || sg > pos.sg)) pos = { it: it, r: r, sg: sg };
        if (sg <= -0.5 && (!neg || sg < neg.sg)) neg = { it: it, r: r, sg: sg };
      });
      if (pos && neg) out.push({ i: i, pos: pos, neg: neg, power: pos.sg - neg.sg });
    });
    return out.sort(function (x, y) { return y.power - x.power; }).slice(0, 3);
  }

  return { markQuick: markQuick, itemSignal: itemSignal, score: score, strength: strength, match: match, encode: encode, decode: decode, similarity: similarity, titleFor: titleFor, signature: signature, nuances: nuances, cleanResponse: cleanResponse, validate: validate, balance: balance };
});
