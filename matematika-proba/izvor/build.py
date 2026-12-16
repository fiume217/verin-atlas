#!/usr/bin/env python3
"""Slaže matematika-proba/index.html iz stil.css, sadrzaj.js, crtezi.js i app.js (jedna datoteka, kao i ostale učilice).

    python3 build.py            # piše ../index.html
"""
import pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "index.html"

HEAD = """<!DOCTYPE html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Tajna razlomaka – proba 2.0</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#FCFCF9">
<meta name="description" content="Proba: Tajna razlomaka kao kratke kartice. Množenje razlomaka, 6. razred.">
<link rel="icon" href="../matematika/icon-192.png" type="image/png">
<link rel="preload" href="fonts/shantell-sans-latin-full-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>
"""
MID = """</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<filter id="drhtaj" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="1" seed="4" result="sum"/><feDisplacementMap in="SourceGraphic" in2="sum" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs></svg>
<div class="app" id="app"></div>
<noscript><p style="padding:2em">Za ovu stranicu treba uključiti JavaScript.</p></noscript>
<script>
/* Tajna razlomaka, proba 2.0. Izvor je u mapi izvor/ (stil.css, sadrzaj.js, crtezi.js, app.js); ovu datoteku slaže izvor/build.py */
"""
TAIL = """</script>
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script>
</body>
</html>
"""

def read(name):
    return (HERE / name).read_text(encoding="utf-8")

html = HEAD + read("stil.css") + MID + read("sadrzaj.js") + "\n" + read("crtezi.js") + "\n" + read("app.js") + TAIL
OUT.write_text(html, encoding="utf-8")
print(f"{OUT} · {len(html.encode('utf-8'))} bajtova")
