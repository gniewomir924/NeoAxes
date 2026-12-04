/* Checks the "ideal government" seating: unique seats, the right roles, sensible variety, and the too-few-answers case. Run: node --test neoaxes-cabinet.test.js */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), vm = require("vm");
const g = {}; g.window = g; g.document = { addEventListener() {}, createElement() { return {}; }, head: { appendChild() {} } }; vm.createContext(g);
["neoaxes-data.js", "neoaxes-atlas.js", "neoaxes-ideologies-more.js", "neoaxes-figures.js", "neoaxes-cabinet.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(__dirname + "/" + f, "utf8"), g); });
const S = require("./neoaxes-engine.js"), M = g.MODEL, F = g.NeoFigures, C = g.NeoCabinet;
const res = function (v) { return { axes: v.map(function (s) { return { score: s }; }) }; };
const seat = function (r) { return C.assemble(M, r, F.match(S, r)); };

test("a full result seats ten different figures: leader, deputy and eight ministers", function () {
  [[0.8, 0.7, -0.5, -0.6, 0.6, -0.3, 0.5, -0.4], [-0.9, -0.8, 0.8, 0.9, -0.5, 0.3, 0.1, 0.8], [0, 0, 0, 0, 0, 0, 0, 0], [0.5, -0.5, 0.5, -0.5, 0.5, -0.5, 0.5, -0.5]].forEach(function (v) {
    const s = seat(res(v));
    assert.strictEqual(s.length, 10);
    assert.strictEqual(new Set(s.map(function (x) { return x.name; })).size, 10);
    assert.deepStrictEqual(s.map(function (x) { return x.key; }).filter(function (k) { return k !== "LEAD" && k !== "DEPUTY"; }).sort(), M.axes.map(function (a) { return a.id; }).sort());
    assert.ok(s.every(function (x) { return x.name in F.V && x.role && x.why; }));
  });
});

test("different people get different governments, and the leader is the closest figure", function () {
  const a = seat(res([0.8, 0.7, -0.5, -0.6, 0.6, -0.3, 0.5, -0.4])), b = seat(res([-0.9, -0.8, 0.8, 0.9, -0.5, 0.3, 0.1, 0.8]));
  const A = new Set(a.map(function (x) { return x.name; })), overlap = b.filter(function (x) { return A.has(x.name); }).length;
  assert.ok(overlap <= 2, "overlap " + overlap);
  assert.strictEqual(a[0].name, F.match(S, res([0.8, 0.7, -0.5, -0.6, 0.6, -0.3, 0.5, -0.4]))[0].name);
});

test("unanswered axes get no ministry, and fewer than three answered axes gives no table", function () {
  const s = seat(res([0.5, null, -0.4, null, 0.3, null, null, null]));
  assert.strictEqual(s.length, 5);
  assert.strictEqual(seat(res([0.5, null, null, null, 0.3, null, null, null])).length, 0);
});
