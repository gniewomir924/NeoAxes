/* Run with: node neoaxes-profiles.test.js. Checks the country reference data against the model's axes. */
const vm = require("vm"), fs = require("fs"), assert = require("assert");
const win = { addEventListener() {}, document: { addEventListener() {}, createElement: () => ({ style: {}, appendChild() {} }), head: { appendChild() {} } } };
const ctx = vm.createContext(Object.assign(win, { window: win, document: win.document, console }));
vm.runInContext(fs.readFileSync("neoaxes-data.js", "utf8") + "\nwindow.MODEL = MODEL;", ctx);
vm.runInContext(fs.readFileSync("neoaxes-profiles.js", "utf8"), ctx);
const P = ctx.window.NeoProfiles, M = ctx.window.MODEL; let n = 0; const t = (name, f) => { try { f(); n++; } catch (e) { console.error("FAIL", name, "\n ", e.message); process.exitCode = 1; } };
t("axis order matches the model", () => assert.strictEqual(JSON.stringify(P.AXIS_ORDER), JSON.stringify(M.axes.map(a => a.id))));
t("every country has one value per axis, inside [-1, 1]", () => P.COUNTRIES.forEach(c => { assert.strictEqual(c.v.length, M.axes.length, c.id); c.v.forEach(x => assert(typeof x === "number" && x >= -1 && x <= 1, c.id)); }));
t("country ids and names are unique", () => { assert.strictEqual(new Set(P.COUNTRIES.map(c => c.id)).size, P.COUNTRIES.length); assert.strictEqual(new Set(P.COUNTRIES.map(c => c.name)).size, P.COUNTRIES.length); });
t("no two countries share the same profile", () => assert.strictEqual(new Set(P.COUNTRIES.map(c => c.v.join())).size, P.COUNTRIES.length));
t("flower() draws one petal per axis and handles nulls", () => { const svg = P.flower([0.5, null, -1, 1, 0, 0, 0, 0], 60); assert.strictEqual((svg.match(/class="pf-pet"/g) || []).length, 8); });
t("historical states each carry an era and are flagged hist", () => { const h = P.COUNTRIES.filter(c => c.hist); assert(h.length >= 70, "only " + h.length); h.forEach(c => assert(typeof c.era === "string" && c.era.length > 2 && /^h-/.test(c.id), c.id)); P.COUNTRIES.filter(c => !c.hist).forEach(c => assert(!c.era && !/^h-/.test(c.id), c.id)); });
t("present-day list is unchanged at 32 countries", () => assert.strictEqual(P.COUNTRIES.filter(c => !c.hist).length, 32));
t("panel() shows closest overall, present-day and historical lists", () => {
  const S = { match(m, res) { return m.prototypes.map(p => { let d = 0; p.v.forEach((x, i) => { d += (x - res.axes[i].score) ** 2; }); return { id: p.id, name: p.name, dist: Math.sqrt(d), closeness: Math.max(0, 1 - Math.sqrt(d) / 2.5), gaps: [{ axis: "ECON", gap: 0.3 }] }; }).sort((a, b) => a.dist - b.dist); } };
  ctx.window.__neoaxes = { MODEL: M, S };
  const res = { axes: M.axes.map(() => ({ score: 0.9 })) }, html = P.panel(res, [{ id: "x", name: "X", closeness: 0.5 }]);
  const keys = ["all", "now", "past"], at = k => html.indexOf('data-pf-seg="' + k + '"'), end = k => { const nx = keys[keys.indexOf(k) + 1]; return nx ? at(nx) : html.indexOf('data-pf-panel="movements"'); };
  const grid = k => html.slice(at(k), end(k));
  assert.strictEqual((grid("all").match(/class="pf-card"/g) || []).length, 8);
  assert.strictEqual((grid("now").match(/class="pf-card"/g) || []).length, 6);
  assert.strictEqual((grid("past").match(/class="pf-card"/g) || []).length, 8);
  const subs = k => (grid(k).match(/<span>[^<]*<\/span>/g) || []).map(x => x.slice(6, -7));
  subs("past").forEach(x => assert(/^[^·]*\d[^·]* · \d+% close$/.test(x), "historical card shows its era: " + x));
  subs("now").forEach(x => assert(/^[A-Z]{2} · \d+% close$/.test(x), "present-day card shows a country code: " + x));
});
console.log(n + " checks passed");
