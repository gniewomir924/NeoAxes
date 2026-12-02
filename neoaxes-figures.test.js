/* Checks the figure scores: every listed figure is scored, values are valid, and a respondent who holds a figure's views gets that figure back. Run: node --test neoaxes-figures.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), vm = require("vm");
const g = {}; g.window = g; vm.createContext(g);
["neoaxes-data.js", "neoaxes-atlas.js", "neoaxes-ideologies-more.js", "neoaxes-figures.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(__dirname + "/" + f, "utf8"), g); });
const S = require("./neoaxes-engine.js"), M = g.MODEL, F = g.NeoFigures, ITEMS = S.markQuick(g.ITEMS_RAW);
const listed = new Set(Object.values(g.TRAD).flatMap(function (t) { return t.f || []; }));

test("every listed figure has eight valid scores and nobody extra is scored", function () {
  assert.deepStrictEqual([...listed].filter(function (n) { return !(n in F.V); }), []);
  assert.deepStrictEqual(Object.keys(F.V).filter(function (n) { return !listed.has(n); }), []);
  Object.keys(F.V).forEach(function (n) { assert.strictEqual(F.V[n].length, M.axes.length, n); F.V[n].forEach(function (x) { assert.ok(typeof x === "number" && x >= -1 && x <= 1, n); }); });
});

test("answering as a figure ranks that figure in the top three at least 95% of the time (standard length, noisy answers)", function () {
  var seed = 99, rnd = function () { return (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296; };
  var gauss = function () { return Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd()); };
  var ids = M.axes.map(function (a) { return a.id; }), hit = 0, n = 0;
  Object.keys(F.V).forEach(function (name) {
    for (var k = 0; k < 3; k++) {
      var ans = {}; ITEMS.forEach(function (it) { if (!it.standard) return; var s = Math.max(-1, Math.min(1, F.V[name][ids.indexOf(it.axis)] + gauss() * 0.35)); ans[it.id] = Math.max(1, Math.min(5, Math.round(3 + 2 * s * it.key))); });
      var res = S.score(M, ITEMS, ans, "standard"); n++;
      if (F.match(S, res).slice(0, 3).some(function (m) { return m.name === name; })) hit++;
    }
  });
  assert.ok(hit / n >= 0.95, "recovered " + Math.round(100 * hit / n) + "%");
});
