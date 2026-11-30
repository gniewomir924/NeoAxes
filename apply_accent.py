#!/usr/bin/env python3
"""Add one site-wide accent to NeoAxes: the eight petal colours as a single spectrum.

Usage (repo root):  python3 apply_accent.py [index.html]

Only index.html changes, and only by adding one CSS block at the end of the main <style>.
Both tests (NeoAxes and NeoMind) share these classes, so both pick it up.
To undo: delete everything from the /* nx-accent */ comment to the closing /* /nx-accent */ comment.
"""
import difflib, sys

path = sys.argv[1] if len(sys.argv) > 1 else "index.html"
src = open(path, encoding="utf-8").read()
if "/* nx-accent */" in src:
    sys.exit("Already applied.")
if src.count("</style>") != 1:
    sys.exit("Expected exactly one </style>, found %d. Nothing written." % src.count("</style>"))

CSS = r'''/* nx-accent */
:root{--spectrum:linear-gradient(90deg,var(--c-ECON),var(--c-NAT),var(--c-ECOL),var(--c-LIB),var(--c-INST),var(--c-CULT),var(--c-TECH),var(--c-ECON))}
html{accent-color:var(--c-LIB);scrollbar-width:thin;scrollbar-color:rgba(170,180,230,.35) transparent}
::selection{background:color-mix(in srgb,var(--c-CULT) 55%,transparent);color:#fff}
:focus-visible{outline-color:var(--c-LIB)}
/* a thin spectrum line along the top edge of every screen */
body::before{content:"";position:fixed;left:0;right:0;top:0;height:2px;z-index:9;pointer-events:none;background:var(--spectrum);background-size:200% 100%;box-shadow:0 0 16px rgba(130,150,255,.5);animation:nx-flow 18s linear infinite}
@keyframes nx-flow{to{background-position:200% 0}}
/* the wordmark, panel headings and links carry it too */
.top .name{background:var(--spectrum);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:nx-flow 18s linear infinite}
.panel h3::after{content:"";display:block;width:2.2rem;height:2px;margin-top:.55rem;border-radius:2px;background:var(--spectrum)}
.panel::before{background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--c-INST) 60%,#fff),transparent)}
.link{text-decoration-color:rgba(38,211,224,.55)}.link:hover{text-decoration-color:var(--c-LIB)}
.bar i{box-shadow:0 0 12px rgba(120,160,255,.55)}
/* cards light a spectrum edge on hover */
.mode::after,.mn-entry::after{content:"";position:absolute;left:14%;right:14%;top:-1px;height:1px;background:var(--spectrum);opacity:0;transition:opacity .25s;pointer-events:none}
.mode:hover::after,.mn-entry:hover::after{opacity:.95}
@media(prefers-reduced-motion:reduce){body::before,.top .name{animation:none}}
/* /nx-accent */
'''
out = src.replace("</style>", CSS + "</style>")
open(path, "w", encoding="utf-8").write(out)
for l in difflib.unified_diff(src.splitlines(), out.splitlines(), "a/" + path, "b/" + path, n=0, lineterm=""):
    print(l)
depth = 0
for ch in CSS:
    depth += (ch == "{") - (ch == "}")
print("\nbraces balanced:", depth == 0)
sys.exit(0 if depth == 0 else 1)
