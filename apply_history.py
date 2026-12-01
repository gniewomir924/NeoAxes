#!/usr/bin/env python3
"""Browser history for NeoAxes and NeoMind: every stage is a page of its own, so the back and forward arrows work.

Usage (repo root):  python3 apply_history.py

Stages (the address bar shows them, and each can be opened directly or shared):
  #/             intro                      #/mind            NeoMind home
  #/test         the political quiz         #/mind/test       the NeoMind quiz
  #/code         "paste a code"             #/mind/code
  #/result/CODE  a result                   #/mind/result/CODE
Finishing a quiz replaces the quiz entry with the result, so Back from a result goes to the intro, not into a finished quiz.
Leaving a quiz with Back keeps your progress (the intro offers "Resume"). The in-page Back/Skip buttons still move between questions.

Edits neoaxes-app.js (required) and neoaxes-mind.js (if present). Every anchor must match exactly once, otherwise nothing is
written to either file. The older neoaxes-history.patch in the repo targeted a previous app.js and covered only the political test;
this replaces it, so you can delete that file.
"""
import difflib, os, re, shutil, subprocess, sys

APP, MIND = "neoaxes-app.js", "neoaxes-mind.js"


def edit(text, rules, label):
    for old, new in rules:
        n = text.count(old)
        if n != 1:
            sys.exit("%s: anchor found %d times (need 1): %s\nNothing written." % (label, n, old[:90]))
        text = text.replace(old, new)
    return text


APP_ROUTER = r'''function setScreen(s) { st.screen = s; document.body.dataset.screen = s; window.scrollTo(0, 0); }

  /* ---------- history: every screen is a page of its own, so the browser's back and forward buttons work ---------- */
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) {}
  function here() { return location.hash.replace(/^#\/?/, ""); }
  /** Routes: "" (intro), "test", "code", "result/<code>", and "mind", "mind/test", "mind/code", "mind/result/<code>" (neoaxes-mind.js).
      Adds a history entry, or swaps the current one when replace is true. */
  function go(route, replace) {
    if (here() === route) return;
    try { history[replace ? "replaceState" : "pushState"](null, "", route ? "#/" + route : location.pathname + location.search); } catch (e) {}
  }
  /** Draws whatever the address bar says, without adding entries. Runs on load and on back / forward. */
  function apply() {
    clearTimeout(timer); if (window.NeoBloom) window.NeoBloom.stopReplay();
    var r = here(), d, res, code;
    if (r === "mind" || r.indexOf("mind/") === 0) { if (window.NeoMind && window.NeoMind.route) window.NeoMind.route(r); else renderIntro(); }
    else if (r === "test") {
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
  window.NeoNav = { go: go, here: here };'''

APP_RULES = [
    ('function setScreen(s) { st.screen = s; document.body.dataset.screen = s; window.scrollTo(0, 0); }', APP_ROUTER),
    ('st.fromCode = false; st.last = null; renderQuiz(); }', 'st.fromCode = false; st.last = null; go("test"); renderQuiz(); }'),
    ('st.fromCode = false; wipe(); renderResults(); }', 'st.fromCode = false; wipe(); renderResults(); go("result/" + st.code, true); }'),
    ('st.answers = d.answers; renderQuiz(); } }', 'st.answers = d.answers; go("test"); renderQuiz(); } }'),
    ('{ renderIntro(); wipe(); } else finish(); }', '{ renderIntro(); wipe(); go("", true); } else finish(); }'),
    ('else if (a === "again" || a === "home") { wipe(); renderIntro(); }', 'else if (a === "again" || a === "home") { wipe(); renderIntro(); go(""); }'),
    ('else if (a === "opencode") openCode();', 'else if (a === "opencode") { go("code"); openCode(); }'),
    ('st.result = r; st.fromCode = true; renderResults(); }', 'st.result = r; st.fromCode = true; renderResults(); go("result/" + st.code); }'),
]

MIND_ROUTER = r'''/* ================= history (see NeoNav in neoaxes-app.js) ================= */
  function go(route, replace) { if (window.NeoNav) window.NeoNav.go(route, replace); }
  /** Draws the NeoMind stage the address bar names, without adding history entries. */
  function route(r) {
    clearTimeout(timer); var d, res, code;
    if (r === "mind/test") {
      if (st.order.length && st.idx < st.order.length) renderQuiz();
      else if ((d = load())) { st.mode = d.mode; st.order = d.order; st.idx = d.idx; st.answers = d.answers; st.perm = d.perm || {}; renderQuiz(); }
      else { renderHome(); go("mind", true); }
    } else if (r === "mind/code") openCode();
    else if (r.indexOf("mind/result/") === 0) {
      try { code = decodeURIComponent(r.slice(12)); } catch (e) { code = ""; }
      if (st.result && !st.fromCode && encode(st.result) === code) renderResults();
      else if ((res = decode(code))) { st.result = res; st.fromCode = true; st.answers = {}; renderResults(); }
      else { renderHome(); go("mind", true); }
    } else renderHome();
  }

  /* ================= events ================= */'''

MIND_RULES = [
    ('/* ================= events ================= */', MIND_ROUTER),
    ('st.result = null; st.fromCode = false; renderQuiz(); }', 'st.result = null; st.fromCode = false; go("mind/test"); renderQuiz(); }'),
    ('st.fromCode = false; wipe(); renderResults(); }', 'st.fromCode = false; wipe(); renderResults(); go("mind/result/" + st.code, true); }'),
    ('timer = setTimeout(function () { if (st.idx + 1 >= st.order.length) finish();',
     'timer = setTimeout(function () { if (document.body.dataset.screen !== "mind-quiz") return; if (st.idx + 1 >= st.order.length) finish();'),
    ('if (a === "open") renderHome();', 'if (a === "open") { go("mind"); renderHome(); }'),
    ('st.perm = d.perm || {}; renderQuiz(); } }', 'st.perm = d.perm || {}; go("mind/test"); renderQuiz(); } }'),
    ('{ wipe(); renderHome(); } else finish(); }', '{ wipe(); renderHome(); go("mind", true); } else finish(); }'),
    ('else if (a === "again") { wipe(); renderHome(); }', 'else if (a === "again") { wipe(); renderHome(); go("mind"); }'),
    ('else if (a === "opencode") openCode();', 'else if (a === "opencode") { go("mind/code"); openCode(); }'),
    ('st.fromCode = true; st.answers = {}; renderResults(); }', 'st.fromCode = true; st.answers = {}; renderResults(); go("mind/result/" + st.code); }'),
    ('window.NeoMind = { open: renderHome, engine:', 'window.NeoMind = { open: renderHome, route: route, engine:'),
    ('if ($app) { new MutationObserver(inject).observe($app, { childList: true }); inject(); }',
     'if ($app) { new MutationObserver(inject).observe($app, { childList: true }); inject(); }\n  if (window.NeoNav && /^mind(\\/|$)/.test(window.NeoNav.here())) route(window.NeoNav.here());'),
]

files = {}
for path, rules in ((APP, APP_RULES), (MIND, MIND_RULES)):
    if not os.path.exists(path):
        if path == APP:
            sys.exit("%s not found. Run this from the repo root." % APP)
        continue
    src = open(path, encoding="utf-8", newline="").read()
    if "window.NeoNav" in src or ("function route(r)" in src and path == MIND):
        sys.exit("%s already has the history code. Nothing written." % path)
    out = edit(src, rules, path)
    if path == APP:  # the last statement: draw the stage from the address bar instead of always the intro
        out, n = re.subn(r"renderIntro\(\);(\s*)\}\)\(\);(\s*)$", r"apply();\1})();\2", out)
        if n != 1:
            sys.exit("%s: could not find the final renderIntro(); to replace. Nothing written." % path)
    files[path] = (src, out)

for path, (src, out) in files.items():
    open(path, "w", encoding="utf-8", newline="").write(out)
    print("\n".join(difflib.unified_diff(src.splitlines(), out.splitlines(), "a/" + path, "b/" + path, n=0, lineterm="")))
    add = sum(1 for a, b in zip(src.splitlines(), out.splitlines()) if a != b)
    print("%s written" % path)
code = 0
if shutil.which("node"):
    for path in files:
        r = subprocess.run(["node", "--check", path], capture_output=True, text=True)
        print("node --check %s: %s" % (path, "OK" if r.returncode == 0 else "FAILED\n" + r.stderr))
        code |= r.returncode
sys.exit(code)
