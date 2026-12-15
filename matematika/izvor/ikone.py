#!/usr/bin/env python3
"""Crta ikone učilice (sova i razlomak na narančastoj podlozi) i sprema ih u mapu matematika/."""
import pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OWL = '<polygon points="28,40 38,22 48,44" fill="#a86f38"/><polygon points="92,40 82,22 72,44" fill="#a86f38"/><ellipse cx="60" cy="70" rx="40" ry="44" fill="#c98b4f"/><ellipse cx="22" cy="74" rx="9" ry="26" fill="#a86f38"/><ellipse cx="98" cy="74" rx="9" ry="26" fill="#a86f38"/><ellipse cx="60" cy="84" rx="25" ry="27" fill="#f6e3c4"/><circle cx="44" cy="58" r="15" fill="#fff"/><circle cx="76" cy="58" r="15" fill="#fff"/><circle cx="46" cy="59" r="7" fill="#1b1a1f"/><circle cx="74" cy="59" r="7" fill="#1b1a1f"/><circle cx="48" cy="56" r="2.4" fill="#fff"/><circle cx="76" cy="56" r="2.4" fill="#fff"/><polygon points="60,64 53,75 67,75" fill="#ffc21a"/><ellipse cx="48" cy="114" rx="9" ry="4" fill="#ff9a1a"/><ellipse cx="72" cy="114" rx="9" ry="4" fill="#ff9a1a"/>'

def page(rx, scale):
    art = f'''<g transform="translate(256 256) scale({scale}) translate(-256 -256)">
<g transform="translate(40 118) scale(2.9)">{OWL}</g>
<circle cx="386" cy="150" r="98" fill="#fff"/><circle cx="386" cy="150" r="98" fill="none" stroke="#8f2f06" stroke-opacity=".18" stroke-width="6"/>
<text x="386" y="140" text-anchor="middle" font-family="'Baloo 2'" font-weight="800" font-size="92" fill="#c2410c">3</text>
<rect x="340" y="146" width="92" height="10" rx="5" fill="#c2410c"/>
<text x="386" y="226" text-anchor="middle" font-family="'Baloo 2'" font-weight="800" font-size="92" fill="#c2410c">4</text></g>'''
    return f'''<!DOCTYPE html><html><head><link rel="stylesheet" href="fonts.css"><style>html,body{{margin:0;background:transparent}}svg{{display:block}}</style></head><body>
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#e8590c"/><stop offset="1" stop-color="#a83808"/></linearGradient></defs>
<rect width="512" height="512" rx="{rx}" fill="url(#g)"/>{art}</svg><span style="font:800 10px 'Baloo 2'">.</span></body></html>'''

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, size, rx, scale in [("icon-512.png", 512, 96, 1), ("icon-192.png", 192, 96, 1), ("apple-touch-icon.png", 180, 0, .92), ("icon-maskable-512.png", 512, 0, .74)]:
        tmp = ROOT / "_ikona.html"
        tmp.write_text(page(rx, scale), encoding="utf-8")
        pg = b.new_page(viewport={"width": 512, "height": 512}, device_scale_factor=size / 512)
        pg.goto(tmp.as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
        pg.locator("svg").screenshot(path=str(ROOT / name), omit_background=True)
        pg.close(); tmp.unlink()
        print(name, size)
    b.close()
