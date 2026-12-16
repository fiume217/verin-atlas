#!/usr/bin/env python3
"""Provjera sadržaja probe 2.0 (izvor/sadrzaj.js): građa lekcija i svaki račun na karticama.

    python3 provjera.py [druga datoteka sa sadržajem]

Račun se provjerava neovisno o aplikaciji, u Pythonu (fractions):
- svaki red računa (polje m): sve strane znaka = moraju biti jednake, i prije i poslije kraćenja;
- kraćenje: novi broj dijeli stari, a umnožak skraćenih faktora gore jednak je umnošku dolje;
- riješeni primjer i „sad ti”: zadnji korak mora dati vrijednost zadatka;
- polje chk: dodatne tvrdnje uz tekst pitanja, objašnjenja i zamki.
"""
import json, pathlib, re, subprocess, sys
from fractions import Fraction as F

HERE = pathlib.Path(__file__).resolve().parent
NODE = r"""
const fs=require('fs'),vm=require('vm');const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx);process.stdout.write(JSON.stringify(ctx.SADRZAJ));
"""
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "sadrzaj.js"
D = json.loads(subprocess.run(["node", "-e", NODE, str(SRC)], capture_output=True, text=True, check=True).stdout)

errs = []
def err(gdje, msg):
    errs.append(f"{gdje}: {msg}")

TOKEN = re.compile(r"\{([^{}]+)\}")
MIXED = re.compile(r"^(\d+) (\d+(?:>\d+)?)/(\d+(?:>\d+)?)$")
KRATI = re.compile(r"(\d+)>(\d+)")

def cisto(s):
    return s.replace("[[", "").replace("]]", "").replace("}!", "}").replace("<b>", "").replace("</b>", "")

def dio(expr, poslije):
    e = KRATI.sub(lambda m: m.group(2) if poslije else m.group(1), expr.strip()).replace("·", "*")
    if not re.fullmatch(r"[\d\s*]+", e):
        raise ValueError(f"nepoznat zapis „{expr}”")
    v = 1
    for x in e.split("*"):
        v *= int(x)
    return v

def razlomak(u, poslije):
    m = MIXED.match(u)
    if m:
        return F(int(m.group(1))) + F(dio(m.group(2), poslije), dio(m.group(3), poslije))
    if u.count("/") != 1:
        raise ValueError(f"razlomak „{u}” nema točno jednu crtu")
    n, d = u.split("/")
    return F(dio(n, poslije), dio(d, poslije))

def strana(s, poslije):
    """Vrijednost jedne strane jednakosti."""
    T, out, pos = [], [], 0
    for m in TOKEN.finditer(s):
        out.append(("txt", s[pos:m.start()])); out.append(("tok", m.group(1))); pos = m.end()
    out.append(("txt", s[pos:]))
    e = ""
    for kind, x in out:
        if kind == "tok":
            T.append(razlomak(x, poslije)); e += f" T[{len(T)-1}] "
        else:
            x = x.replace("·", "*").replace(":", "/").replace("−", "-")
            if not re.fullmatch(r"[\d\s*/+\-()]*", x):
                raise ValueError(f"u računu je tekst „{x.strip()}”")
            e += re.sub(r"\d+", lambda m: f"F({m.group(0)})", x)
    return eval(e, {"__builtins__": {}}, {"F": F, "T": T})

def kracenje(s, gdje):
    """Svaki par prekrižen/novi mora biti dijeljenje, a faktori gore i dolje moraju se poklopiti."""
    gore, dolje = 1, 1
    for u in TOKEN.findall(s):
        m = MIXED.match(u)
        n, d = (m.group(2), m.group(3)) if m else u.split("/")
        for expr, je_gore in ((n, True), (d, False)):
            for a, b in KRATI.findall(expr):
                a, b = int(a), int(b)
                if b == 0 or a % b or a == b:
                    err(gdje, f"kraćenje {a}>{b} nije dijeljenje")
                    continue
                if je_gore: gore *= a // b
                else: dolje *= a // b
    if gore != dolje:
        err(gdje, f"kraćenje gore (ukupno s {gore}) i dolje (ukupno s {dolje}) se ne poklapa: „{s}”")

def red(s, gdje):
    """Provjeri red računa; vrati vrijednost zadnje strane."""
    s = cisto(s)
    zadnja = None
    try:
        for st in s.split("="):
            prije, poslije = strana(st, False), strana(st, True)
            if prije != poslije:
                err(gdje, f"kraćenje mijenja vrijednost u „{st.strip()}”: {prije} ≠ {poslije}")
            if zadnja is not None and poslije != zadnja:
                err(gdje, f"„{s}”: strane nisu jednake ({zadnja} ≠ {poslije})")
            zadnja = poslije
        kracenje(s, gdje)
    except Exception as e:  # noqa: BLE001
        err(gdje, f"„{s}”: {e}")
    return zadnja

def tekst(s, gdje):
    """U tekstu se provjerava samo zapis razlomaka i broj riječi."""
    c = cisto(s)
    if c.count("{") != c.count("}") or s.count("[[") != s.count("]]"):
        err(gdje, f"nezatvorene zagrade u „{s}”")
    for u in TOKEN.findall(c):
        try: razlomak(u, False)
        except Exception as e:  # noqa: BLE001
            err(gdje, f"„{s}”: {e}")
    return len(TOKEN.sub("x", c).split())

def chk(c, gdje):
    for x in c.get("chk", []):
        try:
            if eval(x, {"__builtins__": {}}, {"F": F}) is not True:
                err(gdje, f"tvrdnja nije točna: {x}")
        except Exception as e:  # noqa: BLE001
            err(gdje, f"tvrdnja {x}: {e}")

def blokovi(bl, gdje):
    for b in bl:
        if "m" in b: red(b["m"], gdje); br["redova računa"] += 1
        elif "t" in b:
            n = tekst(b["t"], gdje); br["tekstova"] += 1
            if n > 22: err(gdje, f"tekst ima {n} riječi (najviše 22): „{b['t']}”")
        elif "crt" in b:
            if b["crt"].get("vrsta") not in ("epizode", "zbroj", "cokolada", "pizze"): err(gdje, f"nepoznat crtež {b['crt']}")
        else: err(gdje, f"nepoznat blok {b}")

def zadatak(z, koraci, gdje):
    vrijednost = red(z, gdje + " zadatak")
    zadnji = None
    for i, k in enumerate(koraci):
        zadnji = red(k["m"], f"{gdje} korak {i+1}"); br["redova računa"] += 1
        if "z" in k:
            n = tekst(k["z"], f"{gdje} korak {i+1}")
            if n > 22: err(gdje, f"„zašto” ima {n} riječi: „{k['z']}”")
    if zadnji != vrijednost:
        err(gdje, f"zadnji korak daje {zadnji}, a zadatak {z} vrijedi {vrijednost}")
    return vrijednost

br = {"redova računa": 0, "tekstova": 0, "zadataka": 0, "pitanja": 0, "tvrdnji": 0, "kartica": 0}
ids = []
cj = D["cjeline"]
if len(cj) != 10: err("put", f"očekivano 10 redaka (9 cjelina i priprema za ispit), ima ih {len(cj)}")
if [bool(c.get("uskoro")) for c in cj] != [False, False] + [True] * 8: err("put", "samo prve dvije cjeline smiju imati lekcije")

for c in cj:
    ids.append(c["id"])
    for L in c.get("lekcije", []):
        ids.append(L["id"]); g = f"{L['id']}"
        vrste = [k["v"] for k in L["kartice"]]
        sest7 = 0
        for i, k in enumerate(L["kartice"]):
            gk = f"{g} kartica {i+1} ({k['v']})"; br["kartica"] += 1
            chk(k, gk); br["tvrdnji"] += len(k.get("chk", []))
            sest7 += json.dumps(k, ensure_ascii=False).count("{6/7}!")
            if k["v"] in ("tekst", "kuka"):
                blokovi(k["b"], gk)
                if k["v"] == "kuka":
                    if not k.get("o") or not k.get("gumb"): err(gk, "kuka nema otkrivanje ili gumb")
                    blokovi(k["o"], gk + " otkrivanje")
            elif k["v"] == "primjer":
                zadatak(k["zad"], k["k"], gk); br["zadataka"] += 1
                if not all("z" in x for x in k["k"]): err(gk, "svaki korak riješenog primjera mora imati „zašto”")
            elif k["v"] == "ti":
                for skup in ("zad", "drugi"):
                    if len(k.get(skup, [])) != 2: err(gk, f"{skup}: očekivana 2 zadatka")
                    for z in k.get(skup, []):
                        zadatak(z["z"], z["k"], f"{gk} {skup} {z['oz']}"); br["zadataka"] += 1
            elif k["v"] == "pravilo":
                tekst(k["p"], gk); tekst(k["zamka"], gk); red(k["mini"], gk + " primjer"); br["redova računa"] += 1
            elif k["v"] == "pitanje":
                br["pitanja"] += 1
                tekst(k["q"], gk); tekst(k["obj"], gk)
                if "objm" in k: red(k["objm"], gk + " objašnjenje"); br["redova računa"] += 1
                if sum(1 for o in k["op"] if o.get("ok")) != 1: err(gk, "pitanje mora imati točno jedan točan odgovor")
                if len(k["op"]) < 3: err(gk, "pitanje mora imati barem 3 odgovora")
                if len({o["t"] for o in k["op"]}) != len(k["op"]): err(gk, "odgovori se ponavljaju")
                for o in k["op"]: tekst(o["t"], gk)
            else:
                err(gk, "nepoznata vrsta kartice")
        if c["id"] == "c1":
            if vrste != ["tekst", "pitanje", "pitanje", "pitanje"]: err(g, f"ulazna provjera: tekst i 3 pitanja, a ima {vrste}")
        else:
            # građa lekcije: (sjećaš se), kuka, riješeni primjeri, sad ti, pravilo, 3 pitanja
            jezgra = [v for v, k in zip(vrste, L["kartice"]) if not k.get("pon")]
            if jezgra[0] != "kuka": err(g, "lekcija mora početi kukom")
            if jezgra[-3:] != ["pitanje"] * 3 or jezgra.count("pitanje") != 3: err(g, "lekcija mora završiti s točno 3 pitanja")
            if jezgra[-4] != "pravilo" or jezgra[-5] != "ti": err(g, "prije pitanja idu „sad ti” pa pravilo")
            if "primjer" not in jezgra: err(g, "nema riješenog primjera")
            if jezgra.index("primjer") > jezgra.index("ti"): err(g, "riješeni primjer mora biti prije „sad ti”")
            if sest7 != 1: err(g, f"u lekciji mora biti točno jedan skriveni 6/7, a ima ih {sest7}")
if len(set(ids)) != len(ids): err("put", "id se ponavlja")
if not D["cjeline"][1].get("listic") or not D["cjeline"][1].get("video"): err("c2", "nema listića ili videa")

print("Sadržaj:", ", ".join(f"{v} {k}" for k, v in br.items()))
if errs:
    print(f"GREŠKE ({len(errs)}):")
    for e in errs: print("  -", e)
    sys.exit(1)
print("Sve provjere sadržaja prošle.")
