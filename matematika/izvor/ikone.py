#!/usr/bin/env python3
"""Crta ikone učilice (žuta naljepnica 6/7) i sprema ih u mapu matematika/.

    python3 ikone.py
"""
import pathlib
from playwright.sync_api import sync_playwright

APP = pathlib.Path(__file__).resolve().parent.parent

def stranica(rx, mjerilo):
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:'Shantell Sans';font-weight:300 800;src:url(fonts/shantell-sans-latin-full-normal.woff2) format('woff2')}}
html,body{{margin:0;background:transparent}}
.i{{position:relative;width:512px;height:512px;overflow:hidden;border-radius:{rx}px;background:#FFE45E}}
.k{{position:absolute;inset:0;background-image:linear-gradient(rgba(29,33,80,.09) 3px,transparent 3px),linear-gradient(90deg,rgba(29,33,80,.09) 3px,transparent 3px);background-size:64px 64px;background-position:-2px -2px}}
.r{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-7deg) scale({mjerilo});
  font:800 236px/0.94 'Shantell Sans';font-variation-settings:'INFM' 100,'BNCE' 25,'SPAC' 0;color:#1D2150}}
.c{{width:236px;height:26px;margin:6px 0 2px;border-radius:13px;background:#1D2150;transform:rotate(-2deg)}}
.z{{position:absolute;right:{round(256 - 186 * mjerilo - 38 * mjerilo)}px;top:{round(256 - 194 * mjerilo)}px;width:{round(76 * mjerilo)}px;height:{round(76 * mjerilo)}px;background:#2446D6;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)}}
</style></head><body><div class="i"><div class="k"></div><div class="r"><span>6</span><span class="c"></span><span>7</span></div><div class="z"></div></div></body></html>'''

with sync_playwright() as p:
    b = p.chromium.launch()
    for ime, vel, rx, mj in [("icon-512.png", 512, 96, .88), ("icon-192.png", 192, 96, .88), ("apple-touch-icon.png", 180, 0, .88), ("icon-maskable-512.png", 512, 0, .72)]:
        tmp = APP / "_ikona.html"
        tmp.write_text(stranica(rx, mj), encoding="utf-8")
        pg = b.new_page(viewport={"width": 512, "height": 512}, device_scale_factor=vel / 512)
        pg.goto(tmp.as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
        pg.locator(".i").screenshot(path=str(APP / ime), omit_background=True)
        pg.close(); tmp.unlink()
        print(ime, vel)
    b.close()
