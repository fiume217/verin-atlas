#!/usr/bin/env python3
"""Slaže matematika/index.html iz stil.css, math.js i app.js (jedna datoteka, kao i ostale učilice).

    python3 build.py            # piše ../index.html
"""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "index.html"

HEAD = """<!DOCTYPE html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tajna razlomaka</title>
<link rel="stylesheet" href="fonts.css">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#e8590c">
<meta name="description" content="Učilica za matematiku: računanje s razlomcima (6. razred).">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<link rel="icon" href="icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<style>
"""
MID = """</style>
</head>
<body>
<div class="app" id="app"></div>
<div id="sp"></div>
<div id="ov"></div>
<script>
/* Tajna razlomaka – izvor je u mapi izvor/ (stil.css, math.js, app.js); ovu datoteku slaže izvor/build.py */
"""
TAIL = """</script>
</body>
</html>
"""

def read(name):
    return (HERE / name).read_text(encoding="utf-8")

html = HEAD + read("stil.css") + MID + read("math.js") + "\n" + read("app.js") + TAIL
OUT.write_text(html, encoding="utf-8")
print(f"{OUT} · {len(html.encode('utf-8'))} bajtova")
