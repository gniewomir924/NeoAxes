#!/usr/bin/env python3
"""Update NeoAxes index.html title and social-preview tags for the two tests.
Usage: python3 apply_meta.py path/to/index.html   (prints each replacement, changes nothing if any line is not found)"""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else "index.html"
s = open(p, encoding="utf-8").read()
R = [
 ("<title>NeoAxes: an eight-axis political test</title>",
  "<title>NeoAxes: a political test and a philosophy test</title>"),
 ('<meta name="description" content="NeoAxes maps your politics on eight axes with balanced statements, honest margins of error and 34 reference traditions. Private: your answers never leave your device.">',
  '<meta name="description" content="Map your politics and your philosophy on eight axes each, with balanced statements, 24 thought experiments, honest margins of error and 34 + 18 reference schools. Private: your answers never leave your device.">'),
 ('<meta property="og:title" content="NeoAxes: an eight-axis political test">',
  '<meta property="og:title" content="NeoAxes: a political test and a philosophy test">'),
 ('<meta property="og:description" content="Eight axes, balanced statements, and a result that shows where you pull both ways.">',
  '<meta property="og:description" content="Two tests, eight axes each, and results that show where you pull both ways.">'),
 ('og-image.png">', 'og-image.png?v=2">'),
 ('content="NeoAxes wordmark beside a glowing eight-petal flower, one petal per axis"',
  'content="NeoAxes wordmark beside a glowing flower with two rings of petals, one for the political axes and one for the philosophy axes"'),
]
for a, b in R:
    if s.count(a) != 1:
        sys.exit("NOT FOUND (or not unique), nothing written: " + a[:70])
for a, b in R:
    s = s.replace(a, b); print("ok:", b[:78])
open(p, "w", encoding="utf-8").write(s)
