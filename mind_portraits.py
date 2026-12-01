#!/usr/bin/env python3
"""Portraits for the NeoMind thinkers.

Why the pictures are missing: neoaxes-mind.js asks for figures/thumbs/<name>.jpg for every thinker listed under a
school ("Thomas Hobbes", "John Rawls", ...). The figures/ folder only holds the political thinkers, so the page falls back
to initials. Nothing is broken in the code; the files do not exist yet.

Usage (repo root, needs internet and Pillow: pip install pillow):
  python3 mind_portraits.py             # patch the slug fallback in neoaxes-mind.js, then list who is missing (no network)
  python3 mind_portraits.py --fetch     # also download them from Wikimedia Commons

What --fetch does, per missing thinker:
  1. asks Wikipedia for the page's lead image and keeps it only if the file lives on Wikimedia Commons, because those
     are free-licensed; images that exist only on en.wikipedia are usually non-free and are skipped (the page shows initials);
  2. saves figures/<slug>.jpg (960 px wide) and figures/thumbs/<slug>.jpg (240 px wide), the same layout as the political set;
  3. adds a row to figures/metadata.csv (same columns as before) and one to figures/mind-credits.csv with the licence and author,
     because many of these images need attribution (CC BY / CC BY-SA).
It only adds files; existing portraits are never overwritten. Re-run it any time to retry the failures.
"""
import csv, io, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request

DATA, MIND_JS, FIG, THUMBS = "neoaxes-mind-data.js", "neoaxes-mind.js", "figures", "figures/thumbs"
META, CREDITS = "figures/metadata.csv", "figures/mind-credits.csv"
UA = "NeoAxes-portraits/1.0 (https://github.com/gniewomir924/NeoAxes; portrait lookup for a free philosophy quiz)"
# page titles that are not the bare name (disambiguation pages, nicknames)
TITLE = {"Seneca": "Seneca the Younger", "Richard Joyce": "Richard Joyce (philosopher)", "William James": "William James"}


def slug(n):
    """Same as figSlug in neoaxes-app.js: fold accents, ł -> l, lower case, non-alphanumerics -> '-'."""
    s = "".join(c for c in unicodedata.normalize("NFD", str(n)) if not unicodedata.combining(c))
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s.replace("ł", "l").replace("Ł", "L").lower()))


def plain(n):
    return re.sub(r"\s*\([^)]*\)\s*$", "", n)


def thinkers(path=DATA):
    """[(name, [schools])] in the order they first appear."""
    src = open(path, encoding="utf-8").read()
    out, idx = [], {}
    for m in re.finditer(r'\{\s*id:\s*"\w+",\s*name:\s*"([^"]+)".*?who:\s*\[(.*?)\]', src, re.S):
        for w in re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2)):
            n = plain(w)
            if n not in idx:
                idx[n] = len(out)
                out.append((n, []))
            out[idx[n]][1].append(m.group(1))
    return out


def patch_slug():
    """neoaxes-mind.js falls back to a slug that keeps accents out of the match ("René" -> "ren"); make it match figSlug."""
    old = 'function (n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };'
    new = 'function (n) { return String(n).normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").replace(/\u0142/g, "l").replace(/\u0141/g, "L").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };'
    if not os.path.exists(MIND_JS):
        return "skipped (no %s here)" % MIND_JS
    s = open(MIND_JS, encoding="utf-8").read()
    if new in s:
        return "already patched"
    if s.count(old) != 1:
        return "NOT patched: anchor found %d times" % s.count(old)
    open(MIND_JS, "w", encoding="utf-8").write(s.replace(old, new))
    return "patched (accents are now folded, so René Descartes -> rene-descartes)"


def http_get(url, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30) as r:
                return r.read()
        except Exception as e:  # 429 / network: back off and retry
            if k == tries - 1:
                raise
            time.sleep(2 * (k + 1))


def get_json(url):
    return json.loads(http_get(url).decode("utf-8"))


def api(host, **q):
    q.update(format="json", formatversion="2")
    return get_json("https://%s/w/api.php?%s" % (host, urllib.parse.urlencode(q)))


def lookup(name):
    """-> dict(url, license, author, page) or (None, reason). Only Commons-hosted (free) images are accepted."""
    title = TITLE.get(name, name.replace("\u2019", "'"))
    r = api("en.wikipedia.org", action="query", titles=title, redirects=1, prop="pageimages|pageprops", piprop="name", ppprop="disambiguation")
    pg = (r.get("query", {}).get("pages") or [{}])[0]
    if pg.get("missing"):
        return None, "no Wikipedia page called %r" % title
    if "disambiguation" in (pg.get("pageprops") or {}):
        return None, "%r is a disambiguation page; add it to TITLE" % title
    if not pg.get("pageimage"):
        return None, "the page has no lead image"
    f = "File:" + pg["pageimage"]
    c = api("commons.wikimedia.org", action="query", titles=f, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=960)
    cp = (c.get("query", {}).get("pages") or [{}])[0]
    ii = (cp.get("imageinfo") or [None])[0]
    if cp.get("missing") or not ii:
        return None, "lead image %s is not on Wikimedia Commons (likely non-free), skipped" % pg["pageimage"]
    md = ii.get("extmetadata") or {}
    strip = lambda k: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", (md.get(k) or {}).get("value", ""))).strip()
    return {"url": ii.get("thumburl") or ii["url"], "license": strip("LicenseShortName"), "author": strip("Artist"), "page": ii.get("descriptionurl", "")}, ""


def save_images(data, sl):
    from PIL import Image
    im = Image.open(io.BytesIO(data))
    im = im.convert("RGB")
    full = im if im.width <= 960 else im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS)
    th = im.resize((240, max(1, round(im.height * 240 / im.width))), Image.LANCZOS)
    full.save(os.path.join(FIG, sl + ".jpg"), "JPEG", quality=85, optimize=True)
    th.save(os.path.join(THUMBS, sl + ".jpg"), "JPEG", quality=82, optimize=True)


def merge_csv(path, header, rows, key):
    old = []
    if os.path.exists(path):
        with open(path, newline="", encoding="utf-8") as f:
            old = list(csv.DictReader(f))
    pos = {r[key]: i for i, r in enumerate(old)}
    for r in rows:
        if r[key] in pos:
            old[pos[r[key]]] = r
        else:
            pos[r[key]] = len(old)
            old.append(r)
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=header, lineterminator="\n")
        w.writeheader()
        w.writerows(old)


def main():
    fetch = "--fetch" in sys.argv
    print("neoaxes-mind.js slug:", patch_slug())
    if not os.path.exists(DATA):
        sys.exit("Run this from the repo root: %s not found." % DATA)
    people = thinkers()
    have = [n for n, _ in people if os.path.exists(os.path.join(THUMBS, slug(n) + ".jpg")) or os.path.exists(os.path.join(FIG, slug(n) + ".jpg"))]
    todo = [(n, s) for n, s in people if n not in have]
    print("\n%d thinkers in NeoMind, %d already have a portrait, %d missing:" % (len(people), len(have), len(todo)))
    for n, s in todo:
        print("  %-28s %-26s via %s" % (n, slug(n) + ".jpg", ", ".join(s)))
    if not fetch:
        print("\nNothing downloaded. Run with --fetch to get them.")
        return 0
    os.makedirs(THUMBS, exist_ok=True)
    meta, cred, fails = [], [], []
    for n, schools in todo:
        sl = slug(n)
        row = {"name": n, "filename": sl + ".jpg", "ideologies": "; ".join(schools), "status": "missing", "source_url": ""}
        try:
            info, why = lookup(n)
            if info:
                save_images(http_get(info["url"]), sl)
                row.update(status="downloaded", source_url=info["url"])
                cred.append({"name": n, "filename": sl + ".jpg", "license": info["license"], "author": info["author"], "source_page": info["page"]})
                print("  ok      %s  (%s)" % (n, info["license"] or "licence not stated"))
            else:
                fails.append((n, why))
                print("  skipped %s: %s" % (n, why))
        except Exception as e:
            row["status"] = "failed"
            fails.append((n, repr(e)))
            print("  FAILED  %s: %r" % (n, e))
        meta.append(row)
        time.sleep(1.0)
    merge_csv(META, ["name", "filename", "ideologies", "status", "source_url"], meta, "filename")
    if cred:
        merge_csv(CREDITS, ["name", "filename", "license", "author", "source_page"], cred, "filename")
    print("\nDownloaded %d of %d. %d stay as initials." % (len(cred), len(todo), len(fails)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
