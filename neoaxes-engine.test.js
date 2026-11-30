/* NeoAxes scoring tests. Run with:  node neoaxes-engine.test.js
   Checks the engine and the real data file together: input validation, the "equal statements each way" claim, score bounds, result codes. */
"use strict";
var fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
var E = require("./neoaxes-engine.js");
var ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(path.join(__dirname, "neoaxes-data.js"), "utf8"), ctx);
var MODEL = JSON.parse(JSON.stringify(ctx.MODEL)), ITEMS = E.markQuick(JSON.parse(JSON.stringify(ctx.ITEMS_RAW))), NA = MODEL.axes.length; /* cloned out of the vm realm so deepStrictEqual compares like with like */
var passed = 0, failed = 0;
function test(name, fn) { try { fn(); passed++; console.log("PASS " + name); } catch (e) { failed++; console.log("FAIL " + name + "\n     " + String(e.message).split("\n")[0]); } }
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function all(v) { var a = {}; ITEMS.forEach(function (it) { a[it.id] = v; }); return a; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ---- the data itself ---- */
var audit = E.validate(MODEL, ITEMS);
test("model and 200 items are structurally valid (" + ITEMS.length + " items, " + NA + " axes, " + MODEL.prototypes.length + " traditions)", function () { assert.deepStrictEqual(audit.problems, []); });
test("quick and standard sets have exactly equal statements each way on every axis", function () {
  ["quick", "standard"].forEach(function (m) { audit.balance[m].forEach(function (b) { assert.ok(b.balanced, b.id + " " + m + ": " + b.plus + " vs " + b.minus); }); });
});
test("full set: imbalance is at most one statement per axis (known, reported below)", function () {
  audit.balance.long.forEach(function (b) { assert.ok(Math.abs(b.plus - b.minus) <= 1, b.id + ": " + b.plus + " vs " + b.minus); });
});
test("saying yes (or no) to everything cancels out in quick and standard, and stays under 0.05 in the full set", function () {
  [1, 5].forEach(function (v) { ["quick", "standard"].forEach(function (m) { E.score(MODEL, ITEMS, all(v), m).axes.forEach(function (a) { assert.ok(Math.abs(a.score) < 1e-12, m + " " + a.id + " " + a.score); }); });
    E.score(MODEL, ITEMS, all(v), "long").axes.forEach(function (a) { assert.ok(Math.abs(a.score) <= 0.05, a.id + " " + a.score); }); });
  E.score(MODEL, ITEMS, all(3), "long").axes.forEach(function (a) { assert.strictEqual(a.score, 0); });
});

/* ---- input validation ---- */
test("invalid answers are excluded and reported, never scored", function () {
  var ids = ITEMS.filter(function (i) { return i.axis === "ECON"; }).map(function (i) { return i.id; }), a = {}, junk = [0, 6, 3.5, "x", NaN, Infinity, true, {}, [], -1, "7"];
  ids.forEach(function (id) { a[id] = 5; }); junk.forEach(function (j, i) { a[ids[i]] = j; });
  var r = E.score(MODEL, ITEMS, a, "long"), econ = r.axes[0];
  assert.deepStrictEqual(r.invalid, ids.slice(0, junk.length)); assert.strictEqual(econ.n, ids.length - junk.length); assert.ok(econ.score >= -1 && econ.score <= 1);
});
test("numeric strings from storage are accepted, null counts as skipped", function () {
  var a = {}; ITEMS.slice(0, 20).forEach(function (it) { a[it.id] = "4"; }); a[ITEMS[0].id] = null; a[ITEMS[1].id] = " 5 ";
  var r = E.score(MODEL, ITEMS, a, "long"); assert.deepStrictEqual(r.invalid, []); assert.strictEqual(r.answered, 19);
});
test("answers for unknown items are reported and ignored (prototype names are not answers)", function () {
  var r = E.score(MODEL, ITEMS, { constructor: 5, __proto__x: 2, toString: 4, ZZ9: 1 }, "long"); assert.deepStrictEqual(r.unknown.sort(), ["ZZ9", "__proto__x", "constructor", "toString"].sort()); assert.strictEqual(r.answered, 0); assert.deepStrictEqual(r.invalid, []);
});
test("a broken model, broken items or non-object answers throw a clear TypeError", function () {
  var m1 = clone(MODEL); delete m1.scoring; var m2 = clone(MODEL); m2.axes[0].weight = 0; var m3 = clone(MODEL); m3.scoring.intervalZ = NaN;
  var i1 = clone(ITEMS); i1[1].id = i1[0].id; var i2 = clone(ITEMS); i2[0].key = 0; var i3 = clone(ITEMS); i3[0].axis = "NOPE";
  [[m1, ITEMS], [m2, ITEMS], [m3, ITEMS], [MODEL, i1], [MODEL, i2], [MODEL, i3], [MODEL, []]].forEach(function (c, i) { assert.throws(function () { E.score(c[0], c[1], {}, "long"); }, TypeError, "case " + i); });
  [null, undefined, "x", 5].forEach(function (a) { assert.throws(function () { E.score(MODEL, ITEMS, a, "long"); }, TypeError); });
});
test("validate() flags bad prototypes", function () {
  var m = clone(MODEL); m.prototypes[0].v[2] = 1.5; m.prototypes[1].v.pop(); m.prototypes[2].id = m.prototypes[3].id;
  var p = E.validate(m, ITEMS).problems.join("|"); assert.ok(/outside -1..1/.test(p) && /needs 8 values/.test(p) && /duplicate prototype/.test(p));
});

/* ---- fuzz: whatever goes in, scores stay inside their bounds ---- */
test("2000 random answer sets (20% junk): scores in [-1,1], lo <= score <= hi, counts add up", function () {
  var R = rng(7), pool = [1, 2, 3, 4, 5], junk = [0, 6, -3, 2.5, "q", NaN, Infinity, {}, true];
  for (var k = 0; k < 2000; k++) {
    var mode = ["quick", "standard", "long"][k % 3], a = {}, bad = {}, used = ITEMS.filter(function (i) { return mode === "quick" ? i.quick : mode === "standard" ? i.standard : true; });
    ITEMS.forEach(function (it) { var x = R(); if (x < 0.15) return; if (x < 0.35) { a[it.id] = junk[Math.floor(R() * junk.length)]; bad[it.id] = 1; } else a[it.id] = pool[Math.floor(R() * 5)]; });
    var r = E.score(MODEL, ITEMS, a, mode), nb = used.filter(function (i) { return bad[i.id]; }).length;
    assert.strictEqual(r.invalid.length, nb); assert.strictEqual(r.answered + nb, used.filter(function (i) { return i.id in a; }).length);
    r.axes.forEach(function (x) { if (x.score === null) return; assert.ok(x.score >= -1 && x.score <= 1 && x.lo <= x.score && x.score <= x.hi && x.se >= 0 && x.hi <= 1 && x.lo >= -1, "axis " + x.id); });
    E.match(MODEL, r).forEach(function (m) { assert.ok(isFinite(m.dist) || r.axes.every(function (x) { return x.score === null; })); });
  }
});
test("axes with too few answers stay unscored (quick needs 3, standard/full need 5)", function () {
  var a = {}; ITEMS.filter(function (i) { return i.axis === "NAT"; }).slice(0, 2).forEach(function (i) { a[i.id] = 5; });
  assert.strictEqual(E.score(MODEL, ITEMS, a, "quick").axes[3].score, null);
  var b = {}; ITEMS.filter(function (i) { return i.axis === "NAT" && i.standard; }).slice(0, 4).forEach(function (i) { b[i.id] = 5; });
  assert.strictEqual(E.score(MODEL, ITEMS, b, "standard").axes[3].score, null);
});

/* ---- result codes ---- */
function codeParts(c) { return c.slice(5).split("-"); }
function withPart(c, i, p) { var ps = codeParts(c); ps[i] = p; return "NAX2-" + ps.join("-"); }
test("500 round trips: decode(encode(result)) matches to 0.01", function () {
  var R = rng(11); for (var k = 0; k < 500; k++) {
    var a = {}; ITEMS.forEach(function (it) { if (R() > 0.25) a[it.id] = 1 + Math.floor(R() * 5); });
    var r = E.score(MODEL, ITEMS, a, "standard"), d = E.decode(MODEL, E.encode(MODEL, r)); assert.ok(d, "decode failed for " + E.encode(MODEL, r));
    r.axes.forEach(function (x, i) { if (x.score === null) assert.strictEqual(d.axes[i].score, null); else { assert.ok(Math.abs(d.axes[i].score - x.score) <= 0.0051); assert.strictEqual(d.axes[i].n, Math.min(15, x.n)); } });
  }
});
test("decode rejects codes no real result could produce", function () {
  var good = E.encode(MODEL, E.score(MODEL, ITEMS, all(4), "standard"));
  assert.ok(E.decode(MODEL, good));
  var bad = [withPart(good, 0, "6420105"), withPart(good, 0, "6401001"), withPart(good, 0, "6400000".replace(/0$/, "0") + "").replace("6400000", "64000a0"), withPart(good, 0, "c900005"), withPart(good, 0, "64000zz"), good.replace("NAX2-", "NAX9-"), good + "-6400005", good.slice(0, good.lastIndexOf("-")), null, 5, {}, "", "NAX2-"];
  bad.forEach(function (c, i) { assert.strictEqual(E.decode(MODEL, c), null, "should reject #" + i + ": " + c); });
  assert.ok(E.decode(MODEL, withPart(good, 0, "6400005")), "a plain valid axis still decodes");
  assert.ok(E.decode(MODEL, "NAX1-" + codeParts(good).slice(0, 6).join("-")), "six-axis legacy codes still decode");
});
test("encode never writes NaN into a code", function () {
  var r = E.score(MODEL, ITEMS, all(4), "standard"); r.axes[0].score = NaN; r.axes[1].se = NaN;
  var c = E.encode(MODEL, r); assert.ok(/^NAX2-([0-9a-f]{7}-){7}[0-9a-f]{7}$/.test(c), c); assert.ok(E.decode(MODEL, c));
});

console.log("\n" + passed + " passed, " + failed + " failed");
if (audit.warnings.length) { console.log("\nData warnings (not failures):"); audit.warnings.forEach(function (w) { console.log(" - " + w); }); }
process.exit(failed ? 1 : 0);
