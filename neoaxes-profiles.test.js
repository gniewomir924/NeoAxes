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
console.log(n + " checks passed");
