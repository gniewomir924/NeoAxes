/* Run with: node neoaxes-ideologies-more.test.js
   Loads the real neoaxes-data.js and neoaxes-atlas.js, then neoaxes-ideologies-more.js, and checks the combined result. */
"use strict";
var fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
function load(ctx, f) { vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx); }
var ctx = vm.createContext({}); load(ctx, "neoaxes-data.js"); load(ctx, "neoaxes-atlas.js");
var before = ctx.MODEL.prototypes.length, beforeIds = ctx.MODEL.prototypes.map(function (p) { return p.id; }), oldTrad = JSON.stringify(ctx.TRAD);
load(ctx, "neoaxes-ideologies-more.js");
var M = ctx.MODEL, T = ctx.TRAD, MORE = ctx.NEO_MORE, NA = M.axes.length, passed = 0, failed = 0;
function test(name, fn) { try { fn(); passed++; console.log("PASS " + name); } catch (e) { failed++; console.log("FAIL " + name + "\n     " + String(e.message).split("\n")[0]); } }
var added = M.prototypes.slice(before);
test("adds traditions to all three families (" + added.length + " new, " + M.prototypes.length + " in total)", function () {
  assert.ok(added.length >= 30); assert.ok(MORE.ids.third.length >= 10 && MORE.ids.left.length >= 10 && MORE.ids.right.length >= 10);
  assert.strictEqual(MORE.ids.third.length + MORE.ids.left.length + MORE.ids.right.length, added.length); assert.strictEqual(MORE.count, M.prototypes.length);
});
test("ids and names are unique across old and new traditions", function () {
  assert.strictEqual(new Set(M.prototypes.map(function (p) { return p.id; })).size, M.prototypes.length);
  assert.strictEqual(new Set(M.prototypes.map(function (p) { return p.name; })).size, M.prototypes.length);
});
test("every new tradition has one value per axis, inside -1..1, a name and a description", function () {
  added.forEach(function (p) { assert.strictEqual(p.v.length, NA, p.id); p.v.forEach(function (x) { assert.ok(typeof x === "number" && x >= -1 && x <= 1, p.id + " " + x); }); assert.ok(p.name && p.desc.length > 60, p.id); });
});
test("no new tradition has exactly the same profile as another", function () {
  assert.strictEqual(new Set(M.prototypes.map(function (p) { return p.v.join(); })).size, M.prototypes.length);
});
test("no new tradition sits almost on top of another (distance under 0.25)", function () {
  var close = []; added.forEach(function (a) { M.prototypes.forEach(function (b) { if (a.id === b.id) return; var d = Math.sqrt(a.v.reduce(function (s, x, i) { return s + (x - b.v[i]) * (x - b.v[i]); }, 0)); if (d < 0.25) close.push(a.id + "~" + b.id + " " + d.toFixed(2)); }); });
  assert.strictEqual(close.join(", "), "", "too close: " + close.join(", "));
});
test("every new tradition has atlas text: movements, figures, supporters and critics", function () {
  added.forEach(function (p) { var t = T[p.id]; assert.ok(t, p.id); assert.ok(Array.isArray(t.m) && t.m.length >= 2, p.id + " movements"); assert.ok(Array.isArray(t.f) && t.f.length >= 1, p.id + " figures"); assert.ok(t.v && t.v.length > 40, p.id + " supporters"); assert.ok(t.c && t.c.length > 40, p.id + " critics"); });
});
test("every tradition in the model (old and new) has atlas text", function () { M.prototypes.forEach(function (p) { assert.ok(T[p.id], p.id); }); });
test("existing traditions and their atlas text are untouched", function () {
  assert.strictEqual(JSON.stringify(M.prototypes.slice(0, before).map(function (p) { return p.id; })), JSON.stringify(beforeIds)); /* compared as JSON: the vm realm has its own Array */
  Object.keys(JSON.parse(oldTrad)).forEach(function (k) { assert.strictEqual(JSON.stringify(T[k]), JSON.stringify(JSON.parse(oldTrad)[k]), k); });
});
test("loading the file twice adds nothing the second time", function () { var n = M.prototypes.length; load(ctx, "neoaxes-ideologies-more.js"); assert.strictEqual(M.prototypes.length, n); });
test("the families sit where their names say (sanity checks on a few axes)", function () {
  var by = {}; M.prototypes.forEach(function (p) { by[p.id] = p.v; });
  assert.ok(by.anarcap[0] < -0.9 && by.anarcap[2] < -0.9, "anarcho-capitalist is market-led and liberty-first");
  assert.ok(by.ecoanarch[4] > 0.9 && by.ecoanarch[2] < -0.9, "social ecologist is ecology-first and liberty-first");
  assert.ok(by.stalinist[0] > 0.9 && by.stalinist[2] > 0.9, "Stalinist is state-led and order-first");
  assert.ok(by.neocon[7] > 0.9, "neoconservative is strength-first"); assert.ok(by.anarchopac[7] <= -0.99, "anarcho-pacifist is peace-first");
  assert.ok(by.effaccel[6] >= 0.99 && by.traditionalist[6] <= -0.8, "tech accelerationist vs traditionalist on technology");
  MORE.ids.third.forEach(function (id) { assert.ok(by[id][3] >= 0.5 || id === "gaullism" || id === "kemalism" || id === "solidarism", id + " is nation-first"); });
});
console.log("\n" + passed + " passed, " + failed + " failed"); process.exit(failed ? 1 : 0);
