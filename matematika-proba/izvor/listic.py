#!/usr/bin/env python3
"""Slaže listić za ispis uz cjelinu Množenje: ../listici/mnozenje.pdf (A4, 3 stranice).

    python3 listic.py [sjeme]

Zadaci razine 1 i 2 dolaze iz generatora verzije 1.0 (../../matematika/izvor/math.js), s čvrstim sjemenom,
pa je listić svaki put isti. Svaki se rezultat neovisno računa u Pythonu (fractions) i uspoređuje s rješenjem
iz generatora; tek tada se slaže PDF. Zadaci riječima i zadatak sa 6/7 pisani su ručno i provjeravaju se jednako.
"""
import json, pathlib, re, subprocess, sys
from fractions import Fraction as F

HERE = pathlib.Path(__file__).resolve().parent
MATH = HERE.parents[1] / "matematika" / "izvor" / "math.js"
OUT = HERE.parent / "listici" / "mnozenje.pdf"
SJEME = int(sys.argv[1]) if len(sys.argv) > 1 else 2026

NODE = r"""
const fs=require('fs'),vm=require('vm');const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx);
function mb(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
ctx.__r=mb(+process.argv[2]);vm.runInContext('Math.random=__r',ctx);
const out={};for(const id of ['m1','m2','m3','m4','m5','m6']){out[id]=[];for(let i=0;i<80;i++){const t=ctx.gen(id,null,0);out[id].push({tip:id,q:t.q,s:t.s,ex:t.ex,a:[t.parts[0].a.n,t.parts[0].a.d]})}}
process.stdout.write(JSON.stringify(out));
"""
K = json.loads(subprocess.run(["node", "-e", NODE, str(MATH), str(SJEME)], capture_output=True, text=True, check=True).stdout)

def fr(n, d): return f'<span class="fr"><i>{n}</i><i>{d}</i></span>'
def mx(w, n, d): return f'<span class="mx">{w}{fr(n, d)}</span>'
def sm(t): return f"<small>{t}</small>"

def operandi(ex): return [(int(a), int(b)) for a, b in re.findall(r"F\((\d+),(\d+)\)", ex)]
def pravi(ex): return all(n < d for n, d in operandi(ex) if d != 1)

def biraj(tip, koliko, uvjet, razliciti=True):
    """Prvih „koliko” kandidata koji zadovoljavaju uvjet (redom kojim ih je dao generator)."""
    out = []
    for t in K[tip]:
        if not uvjet(t): continue
        if razliciti and any(set(operandi(t["ex"])) & set(operandi(x["ex"])) for x in out): continue
        if any(x["a"] == t["a"] for x in out): continue
        out.append(t)
        if len(out) == koliko: return out
    raise SystemExit(f"Nema dovoljno zadataka tipa {tip} za sjeme {SJEME}")

m1 = biraj("m1", 2, lambda t: pravi(t["ex"]) and t["a"][1] != 1)
m2 = biraj("m2", 2, lambda t: pravi(t["ex"]) and t["a"][1] <= 60)
m3 = biraj("m3", 2, lambda t: pravi(t["ex"]) and t["a"][1] <= 40 and t["a"] != [6, 7])
m4 = biraj("m4", 1, lambda t: pravi(t["ex"]) and max(max(o) for o in operandi(t["ex"])) <= 20)
m5 = biraj("m5", 1, lambda t: t["a"][0] <= 80 and t["a"][1] <= 12 and t["a"][1] != 1)
m6 = biraj("m6", 1, lambda t: t["a"][0] / t["a"][1] <= 60)
sest7 = {"tip": "ručno", "q": fr(2, 3) + " · " + fr(9, 7), "ex": "F(2,3)*F(9,7)", "a": [6, 7],
         "s": fr(2, 3) + " · " + fr(9, 7) + " = " + fr(2, 1) + " · " + fr(3, 7) + " = <b>" + fr(6, 7) + "</b><br>" + sm("Kratimo 9 i 3 s 3.")}
RAZ1 = [m1[0], m2[0], m1[1], m2[1]]
RAZ2 = [m3[0], m3[1], sest7, m4[0], m5[0], m6[0]]
RAZ3 = [
    {"tip": "riječima", "q": f"Boca soka ima {fr(3, 4)} litre. Koliko litara soka ima u 6 takvih boca?", "ex": "6*F(3,4)", "a": [9, 2],
     "s": f"6 · {fr(3, 4)} = {fr(6, 1)} · {fr(3, 4)} = {fr(3, 1)} · {fr(3, 2)} = {fr(9, 2)} = <b>{mx(4, 1, 2)}</b><br>" + sm("Kratimo 6 i 4 s 2."),
     "odg": f"U 6 boca ima {mx(4, 1, 2)} litre soka."},
    {"tip": "riječima", "q": f"Staza oko jezera duga je {mx(2, 2, 5)} km. Iva je pretrčala {fr(5, 6)} staze. Koliko je kilometara pretrčala?", "ex": "F(5,6)*(2+F(2,5))", "a": [2, 1],
     "s": f"{fr(5, 6)} od {mx(2, 2, 5)} = {fr(5, 6)} · {fr(12, 5)} = {fr(1, 1)} · {fr(2, 1)} = <b>2</b><br>" + sm("Riječ „od” znači puta. Kratimo 5 i 5 s 5, 12 i 6 sa 6."),
     "odg": "Iva je pretrčala 2 km."},
    {"tip": "riječima", "q": f"U 6. a ima 28 učenika. {fr(3, 7)} učenika trenira neki sport, a {fr(2, 3)} tih sportaša trenira odbojku. Koliko učenika trenira odbojku?", "ex": "F(2,3)*(F(3,7)*28)", "a": [8, 1],
     "s": sm("Sportaši:") + f" {fr(3, 7)} od 28 = {fr(3, 7)} · 28 = 3 · 4 = 12<br>" + sm("Odbojka:") + f" {fr(2, 3)} od 12 = {fr(2, 3)} · 12 = 2 · 4 = <b>8</b>",
     "odg": "Odbojku trenira 8 učenika."},
]
SVI = RAZ1 + RAZ2 + RAZ3

# ---- neovisna provjera: izraz „ex” izračunat u Pythonu mora dati rezultat iz rješenja ----
errs = []
for i, t in enumerate(SVI, 1):
    v = eval(t["ex"], {"__builtins__": {}}, {"F": F})
    if v != F(*t["a"]): errs.append(f"zadatak {i}: {t['ex']} = {v}, a rješenje kaže {t['a']}")
    if F(*t["a"]).numerator != t["a"][0] or F(*t["a"]).denominator != t["a"][1]: errs.append(f"zadatak {i}: rezultat {t['a']} nije skraćen")
    # zadnji istaknuti broj u rješenju mora biti taj rezultat (razlomak, mješoviti ili prirodni broj)
    kraj = re.findall(r"<b>(.*?)</b>", t["s"])[-1]
    br = [int(x) for x in re.findall(r"\d+", kraj)]
    prikaz = F(br[0]) if len(br) == 1 else F(br[0], br[1]) if len(br) == 2 else br[0] + F(br[1], br[2])
    if prikaz != v: errs.append(f"zadatak {i}: istaknuti rezultat {kraj} ≠ {v}")
if len({json.dumps(t["a"]) for t in SVI}) != len(SVI): errs.append("dva zadatka imaju isti rezultat")
if sum(1 for t in SVI if t["a"] == [6, 7]) != 1: errs.append("točno jedan zadatak mora imati rezultat 6/7")
# zadaci riječima: provjeri i međukorake iz teksta rješenja
assert F(3, 7) * 28 == 12 and F(2, 3) * 12 == 8 and 2 + F(2, 5) == F(12, 5) and F(6, 1) * F(3, 4) == F(3, 1) * F(3, 2) == F(9, 2)
if errs:
    print("GREŠKE:"); [print("  -", e) for e in errs]; sys.exit(1)
print(f"Listić: {len(SVI)} zadataka (sjeme {SJEME}), svi rezultati potvrđeni neovisnim računom.")
(HERE / "listic-mnozenje.json").write_text(json.dumps({"sjeme": SJEME, "zadaci": [{"br": i, "tip": t["tip"], "izraz": t["ex"], "rezultat": t["a"]} for i, t in enumerate(SVI, 1)]}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

# ---- HTML ----
def lanac(s):
    """Rješenje se smije prelomiti samo ispred znaka =."""
    out = []
    for red in s.split("<br>"):
        out.append(" ".join(f'<span class="kom">{"= " if i else ""}{x}</span>' for i, x in enumerate(red.split(" = "))))
    return "<br>".join(out)
def izraz(t): return t["q"].replace("Izračunaj: ", "")

FONT = (HERE.parent / "fonts").as_uri()
CSS = """
@font-face{font-family:'Shantell Sans';font-weight:300 800;src:url(%(f)s/shantell-sans-latin-ext-full-normal.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}
@font-face{font-family:'Shantell Sans';font-weight:300 800;src:url(%(f)s/shantell-sans-latin-full-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0}
body{font-family:'Shantell Sans',sans-serif;font-weight:500;font-variation-settings:'INFM' 0,'BNCE' 0,'SPAC' 0;color:#1D2150;font-size:11.5pt;line-height:1.4}
.str{position:relative;width:210mm;height:297mm;padding:13mm 15mm 14mm;page-break-after:always;overflow:hidden}
.str:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;padding-bottom:2.5mm;border-bottom:.7mm solid #1D2150}
h1{margin:0;white-space:nowrap;font-size:22pt;line-height:1.05;font-weight:800;font-variation-settings:'INFM' 80,'BNCE' 15,'SPAC' 0}
h1 span{padding:0 1.2mm;background:linear-gradient(transparent 58%%,#FFE45E 58%%,#FFE45E 93%%,transparent 93%%)}
.ime{font-size:10.5pt;white-space:nowrap}
.pr{display:inline-block;width:14mm;border-bottom:.35mm solid #1D2150}
.ime .pr{width:36mm;margin:0 3mm 0 1.5mm}
.ime .pr.kr{width:22mm;margin-right:0}
.uvod{margin:2.5mm 0 0;font-size:10.5pt}
h2{display:flex;align-items:baseline;gap:3mm;margin:5.5mm 0 2mm;font-size:14pt;font-weight:800;font-variation-settings:'INFM' 70,'BNCE' 0,'SPAC' 0}
h2 b{padding:.2mm 2.6mm;font-size:10.5pt;font-weight:700;background:#FFA6C4;transform:rotate(-1.6deg)}
h2 small{font-size:10pt;font-weight:500;font-variation-settings:'INFM' 0,'BNCE' 0,'SPAC' 0}
.mreza{display:grid;grid-template-columns:87.5mm 87.5mm;gap:3.2mm 5mm}
.zad{position:relative;break-inside:avoid}
/* zadatak je upisan u prvi red kockica, kao da ga je prepisala u bilježnicu; dalje piše sama */
.zad .gore{position:absolute;left:2.6mm;top:2.4mm;display:flex;align-items:center;gap:2mm;padding:.6mm 2mm .6mm 1.4mm;background:#fff;border-radius:1.5mm;font-size:16pt;font-weight:750;font-variation-settings:'INFM' 30,'BNCE' 0,'SPAC' 0}
.zad .br{flex:none;font-size:10.5pt;font-weight:800;color:#2446D6}
.kocke{display:block;overflow:hidden;border:.45mm solid #1D2150;border-radius:2.4mm 1.2mm 2.8mm 1.4mm;background:#fff}
.rijeci .zad{margin-bottom:4.5mm}
.rijeci .gore{position:static;align-items:flex-start;margin-bottom:1.6mm;padding:0;background:none;font-size:12.5pt;font-weight:600;line-height:1.55;font-variation-settings:'INFM' 0,'BNCE' 0,'SPAC' 0}
.rijeci .gore .br{padding-top:.5mm}
.odg{margin-top:2.2mm;font-size:11.5pt}
.odg .pr{width:148mm;margin-left:2mm}
.dolje{display:flex;justify-content:space-between;align-items:center;gap:6mm;margin-top:4mm;padding:2.5mm 4mm;border:.45mm dashed #1D2150;border-radius:3mm 1.4mm 3.2mm 1.6mm;font-size:11pt}
.noga{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;color:#5d6688}
.noga .fr{font-size:9.5pt;font-weight:800;color:#1D2150}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .14em;line-height:1.12}
.fr>i{display:block;padding:0 .2em;font-style:normal;white-space:nowrap}
.fr>i:first-child{padding-bottom:.05em;border-bottom:.09em solid currentColor}
.mx{white-space:nowrap}
.rje{columns:2;column-gap:9mm;margin-top:3mm}
.rj{display:flex;gap:2.5mm;break-inside:avoid;padding:1.9mm 0 2.3mm;border-bottom:.3mm dashed #9aa5c2}
.rj .br{flex:none;width:6.5mm;font-size:10.5pt;font-weight:800;color:#2446D6;padding-top:1.6mm}
.rj .s{font-size:12.5pt;font-weight:650;line-height:1.25}
.rj .s b{font-weight:800;padding:.4mm 1.2mm;background:#FFE45E;border-radius:1.6mm .8mm 1.8mm .8mm}
.rj small{font-size:9.5pt;font-weight:500;color:#2446D6}
.rj .kom{display:inline-block;white-space:nowrap;margin:.7mm 1mm .7mm 0}
.rj .o{display:block;margin-top:1mm;font-size:10.5pt;font-weight:600}
.savjet{margin-top:5mm;padding:3mm 4.5mm;background:#FFE45E;border-radius:1.2mm 3.2mm 1.6mm 3.6mm;font-size:10.5pt;transform:rotate(-.4deg)}
""" % {"f": FONT}

def kocke(w, h):
    """Kockice 5 mm kao prave crte (vektor), da ispis bude oštar; w i h su u milimetrima."""
    crte = "".join(f'<path d="M{x} 0V{h}"/>' for x in range(5, int(w) + 1, 5)) + "".join(f'<path d="M0 {y}H{w}"/>' for y in range(5, int(h) + 1, 5))
    return f'<svg class="kocke" width="{w}mm" height="{h}mm" viewBox="0 0 {w} {h}" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#B9C6DC" stroke-width=".18">{crte}</g></svg>'
VIS = {1: 30, 2: 43, 3: 43}  # visina kockica po razini, u mm
def zadatak(i, t, razina):
    if razina == 3:
        return f'<div class="zad"><div class="gore"><span class="br">{i}.</span><span>{izraz(t)}</span></div>{kocke(180, VIS[3])}<div class="odg">Odgovor:<span class="pr"></span></div></div>'
    return f'<div class="zad">{kocke(87.5, VIS[razina])}<div class="gore"><span class="br">{i}.</span><span>{izraz(t)} =</span></div></div>'
def noga(n): return f'<div class="noga"><span>Tajna razlomaka, listić uz cjelinu Množenje (udžbenik, str. 100–106)</span><span>stranica {fr(n, 3)}</span></div>'
n1, n2 = len(RAZ1), len(RAZ1) + len(RAZ2)
html = f"""<!DOCTYPE html><html lang="hr"><head><meta charset="utf-8"><title>Množenje razlomaka – listić</title><style>{CSS}</style></head><body>
<section class="str"><header><h1><span>Množenje razlomaka</span></h1><div class="ime">Ime:<span class="pr"></span>Datum:<span class="pr kr"></span></div></header>
<p class="uvod">Računaj u kockice, korak po korak, kao u bilježnici. Svaki rezultat skrati do kraja.</p>
<h2><b>razina 1</b>Kao u primjeru</h2><div class="mreza r1">{"".join(zadatak(i, t, 1) for i, t in enumerate(RAZ1, 1))}</div>
<h2><b>razina 2</b>Prvo skrati ili pretvori <small>mješoviti broj ide u nepravi razlomak</small></h2><div class="mreza r2">{"".join(zadatak(i, t, 2) for i, t in enumerate(RAZ2, n1 + 1))}</div>
{noga(1)}</section>
<section class="str"><header><h1><span>Množenje razlomaka</span></h1><div class="ime">Ime:<span class="pr"></span></div></header>
<h2><b>razina 3</b>Riječima <small>na kraju napiši odgovor rečenicom</small></h2><div class="rijeci">{"".join(zadatak(i, t, 3) for i, t in enumerate(RAZ3, n2 + 1))}</div>
<div class="dolje"><span>U jednom zadatku na ovom listiću rezultat je {fr(6, 7)}. U kojem? <span class="pr"></span></span><span>Točno: {fr("&nbsp;&nbsp;&nbsp;&nbsp;", len(SVI))}</span></div>
{noga(2)}</section>
<section class="str"><header><h1><span>Rješenja</span></h1><div class="ime">Množenje razlomaka, listić</div></header>
<div class="rje">{"".join(f'<div class="rj"><span class="br">{i}.</span><span class="s">{lanac(t["s"])}' + (f'<span class="o">Odgovor: {t["odg"]}</span>' if "odg" in t else "") + '</span></div>' for i, t in enumerate(SVI, 1))}</div>
<p class="savjet">Za provjeru: usporedi korake, ne samo rezultat. Rezultat koji nije skraćen do kraja računski je točan, ali ga treba skratiti. Skriveni {fr(6, 7)} je u zadatku {next(i for i, t in enumerate(SVI, 1) if t["a"] == [6, 7])}.</p>
{noga(3)}</section>
</body></html>"""
tmp = HERE / "_listic.html"
tmp.write_text(html, encoding="utf-8")

from playwright.sync_api import sync_playwright
OUT.parent.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page()
    page.goto(tmp.as_uri()); page.evaluate("document.fonts.ready"); page.wait_for_timeout(300)
    prelijeva = page.evaluate("[].map.call(document.querySelectorAll('.str'),function(s){return s.scrollHeight>s.clientHeight+1})")
    page.pdf(path=str(OUT), format="A4", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
    b.close()
tmp.unlink()
if any(prelijeva): sys.exit(f"Sadržaj ne stane na stranicu: {prelijeva}")
print(f"{OUT} · {OUT.stat().st_size} bajtova")
