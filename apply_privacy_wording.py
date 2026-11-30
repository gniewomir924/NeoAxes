#!/usr/bin/env python3
"""Make the privacy claims match what the page really does.

Usage (repo root):  python3 apply_privacy_wording.py

What is true today: answers never leave the device and there is no account or analytics, but index.html loads the
fonts from Google Fonts, so every visit sends a request (IP address, browser) to Google. "No tracking" and "nothing is
sent anywhere" therefore overstate it. This edits those two sentences (neoaxes-app.js and README.md) and nothing else.
All edits are checked first; if any anchor is missing, nothing is written.
"""
import difflib, shutil, subprocess, sys

EDITS = [
    ("neoaxes-app.js",
     "Your answers never leave this device. There is no account and no tracking.</li>",
     "Your answers never leave this device. There is no account and no analytics. The only outside request is for the fonts, which load from Google Fonts.</li>"),
    ("README.md",
     "- **Private:** everything runs in the page. Nothing is sent anywhere.",
     "- **Private:** everything runs in the page and your answers never leave your device. The only outside request is for the fonts, which load from Google Fonts."),
]

new = {}
for path, old, rep in EDITS:
    try:
        src = open(path, encoding="utf-8").read()
    except OSError as e:
        sys.exit("Cannot read %s: %s. Nothing written." % (path, e))
    if rep in src:
        sys.exit("Already applied (%s)." % path)
    if src.count(old) != 1:
        sys.exit("Anchor not found exactly once in %s (%d). Nothing written." % (path, src.count(old)))
    new[path] = (src, src.replace(old, rep))

for path, (src, out) in new.items():
    open(path, "w", encoding="utf-8").write(out)
    for l in difflib.unified_diff(src.splitlines(), out.splitlines(), "a/" + path, "b/" + path, n=0, lineterm=""):
        print(l)
if shutil.which("node"):
    r = subprocess.run(["node", "--check", "neoaxes-app.js"], capture_output=True, text=True)
    print("\nnode --check neoaxes-app.js:", "OK" if r.returncode == 0 else "FAILED\n" + r.stderr)
    sys.exit(r.returncode)
