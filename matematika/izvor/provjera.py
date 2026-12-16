#!/usr/bin/env python3
"""Provjera sadržaja 6/7 razlomaka (izvor/sadrzaj.js): građa lekcija i svaki račun na karticama.

    python3 provjera.py [druga datoteka sa sadržajem]

Račun se provjerava neovisno o aplikaciji, u Pythonu (fractions):
- svaki red računa (polja m, objm, mini, rac): sve strane znaka = moraju biti jednake, i prije i poslije kraćenja;
- kraćenje: novi broj dijeli stari, a umnožak skraćenih faktora gore jednak je umnošku dolje;
- riješeni primjer i „sad ti”: zadnji korak mora dati vrijednost zadatka (ili polja rac kad je zadatak zadan riječima);
- pitanje koje je samo račun: točan odgovor mora biti njegova vrijednost, a krivi odgovori ne smiju;
- zapis sa slovima (polje mt, zadaci sim): umnošci brojeva i slova na svim stranama znaka = moraju biti isti;
- račun s prirodnim brojevima usred rečenice (5 · 4 + 3 = 23; 43 : 12 = 3 i ostatak 7) mora biti točan;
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
MAX_RIJECI = 22

def cisto(s):
    return s.replace("[[", "").replace("]]", "").replace("}!", "}").replace("<b>", "").replace("</b>", "")

def dio(expr, poslije):
    """Brojnik ili nazivnik: brojevi, · + − ² i kraćenje (stari>novi)."""
    e = KRATI.sub(lambda m: m.group(2) if poslije else m.group(1), expr.strip())
    e = e.replace("·", "*").replace("−", "-").replace("²", "**2")
    if not re.fullmatch(r"[\d\s*+\-]+", e):
        raise ValueError(f"nepoznat zapis „{expr}”")
    v = eval(e, {"__builtins__": {}}, {})
    if not isinstance(v, int) or v < 0:
        raise ValueError(f"„{expr}” nije prirodni broj")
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
    """Vrijednost jedne strane jednakosti. <<A//B>> je dvojni razlomak, n % je n/100, ² je kvadrat."""
    T, e, pos = [], "", 0
    def izvan(x):
        if not re.fullmatch(r"[\d\s·:+−()²%<>/]*", x):
            raise ValueError(f"u računu je tekst „{x.strip()}”")
        x = x.replace("<<", "((").replace("//", ")/(").replace(">>", "))")
        if "<" in x or ">" in x or re.search(r"(?<!\))/(?!\()", x):
            raise ValueError(f"nepoznat zapis „{x.strip()}”")
        x = x.replace("·", "*").replace(":", "/").replace("−", "-").replace("²", "**2")
        x = re.sub(r"\d+", lambda m: f"F({m.group(0)})", x)
        return re.sub(r"(F\(\d+\))\s*%", r"(\1/100)", x)
    for m in TOKEN.finditer(s):
        e += izvan(s[pos:m.start()]); T.append(razlomak(m.group(1), poslije)); e += f" T[{len(T)-1}] "; pos = m.end()
    e += izvan(s[pos:])
    if not e.strip():
        raise ValueError("prazna strana")
    return F(eval(e, {"__builtins__": {}}, {"F": F, "T": T}))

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
    br["redova računa"] += 1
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

FAKTOR = re.compile(r"(\{[^{}]+\}|\d+(?:,\d+)?)?([a-z]*)")
def monom(s):
    """(koeficijent, slova po abecedi) ako je zapis umnožak brojeva i slova (3bc · 4d, {1/2}a, 0,5b), inače None."""
    k, slova = F(1), ""
    for f in cisto(s).replace("!", "").split("·"):
        m = FAKTOR.fullmatch(f.strip())
        if not m or not (m.group(1) or m.group(2)): return None
        if m.group(1):
            try: k *= razlomak(m.group(1)[1:-1], False) if m.group(1).startswith("{") else F(m.group(1).replace(",", "."))
            except Exception: return None  # noqa: BLE001
        slova += m.group(2)
    return (k, "".join(sorted(slova)))

def red_slova(s, gdje):
    """Zapis sa slovima: ako su sve strane umnošci brojeva i slova, moraju biti jednake. Vrati zadnju stranu ili None."""
    strane = [monom(x) for x in cisto(s).split("=")]
    if any(x is None for x in strane): return None
    br["zapisa sa slovima"] += 1
    if any(x != strane[0] for x in strane): err(gdje, f"„{s}”: strane nisu isti umnožak")
    return strane[-1]

def vrijednost(s):
    """Vrijednost zapisa ako je cijeli samo račun bez znaka =, inače None."""
    c = cisto(s)
    if "=" in c or ">" in TOKEN.sub("", c).replace(">>", ""): return None
    try: return strana(c, False)
    except Exception: return None  # noqa: BLE001

OST = re.compile(r"(?<![·:+−}] )(?<![\d,])(\d+) : (\d+) = (\d+) i ostatak (\d+)")
JED = re.compile(r"(?<![·:+−}] )(?<![\d,])(\d+(?: [·:+−] \d+)+) = (\d+)(?! [·:+−%]|\d|,\d| i ostatak)")
def racun_u_tekstu(c, gdje):
    """Račun s prirodnim brojevima usred rečenice (5 · 4 + 3 = 23; 43 : 12 = 3 i ostatak 7) mora biti točan."""
    for m in OST.finditer(c):
        a, b, q, r = map(int, m.groups()); br["računa u tekstu"] += 1
        if divmod(a, b) != (q, r): err(gdje, f"u tekstu: {m.group(0)}")
    for m in JED.finditer(c):
        br["računa u tekstu"] += 1
        e = re.sub(r"\d+", lambda x: f"F({x.group(0)})", m.group(1).replace("·", "*").replace("−", "-").replace(":", "/"))
        if eval(e, {"__builtins__": {}}, {"F": F}) != int(m.group(2)): err(gdje, f"u tekstu: {m.group(0)}")

def tekst(s, gdje, granica=True, racun=True):
    """U tekstu se provjerava zapis razlomaka, broj riječi i račun usred rečenice."""
    if not isinstance(s, str) or not s.strip():
        err(gdje, "prazan tekst"); return 0
    c = cisto(s)
    if racun: racun_u_tekstu(c, gdje)
    if c.count("{") != c.count("}") or s.count("[[") != s.count("]]") or c.count("<<") != c.count(">>"):
        err(gdje, f"nezatvorene zagrade u „{s}”")
    for u in TOKEN.findall(c):
        try: razlomak(u, False)
        except Exception as e:  # noqa: BLE001
            err(gdje, f"„{s}”: {e}")
    n = len(TOKEN.sub("x", c).split())
    br["tekstova"] += 1
    if granica and n > MAX_RIJECI: err(gdje, f"tekst ima {n} riječi (najviše {MAX_RIJECI}): „{s}”")
    return n

def chk(c, gdje):
    for x in c.get("chk", []):
        br["tvrdnji"] += 1
        try:
            if eval(x, {"__builtins__": {}}, {"F": F, "all": all, "any": any, "range": range, "max": max, "min": min, "sum": sum}) is not True:
                err(gdje, f"tvrdnja nije točna: {x}")
        except Exception as e:  # noqa: BLE001
            err(gdje, f"tvrdnja {x}: {e}")

def crtez(o, gdje):
    v = o.get("vrsta")
    try:
        if v == "epizode": assert 0 < o["n"] <= o["d"] and o["k"] >= 1
        elif v == "zbroj": assert o["n"] > 0 and o["d"] > 0
        elif v == "trake": assert o["r"] and all(0 <= n <= d and d > 0 for n, d in o["r"])
        elif v == "cokolada": assert 0 < o["stupci"] <= o["s"] and 0 <= o["redovi"] <= o["r"]
        elif v == "pizze": assert o["d"] >= 2 and 0 <= o.get("n", 0) + o.get("jos", 0) <= o["d"] and (o.get("cijele", 0) or o.get("n", 0))
        elif v == "sto": assert 0 < o["p"] <= 100 and ("blok" not in o or o["blok"][0] * o["blok"][1] == o["p"])
        elif v == "stupci": assert len(o["c"]) == len(o["f"]) >= 2 and all(isinstance(x, int) and 0 < x <= 12 for x in o["f"])
        else: err(gdje, f"nepoznat crtež {o}")
    except (AssertionError, KeyError, TypeError) as e:
        err(gdje, f"crtež {o} nije dobro zadan ({type(e).__name__})")
    br["crteža"] += 1

def blokovi(bl, gdje):
    if not isinstance(bl, list) or not bl:
        err(gdje, "nema sadržaja"); return
    for b in bl:
        if "m" in b: red(b["m"], gdje)
        elif "mt" in b: tekst(b["mt"], gdje, False); red_slova(b["mt"], gdje)
        elif "t" in b: tekst(b["t"], gdje)
        elif "crt" in b: crtez(b["crt"], gdje)
        elif "tab" in b:
            if not all(len(r) == len(b["tab"]["h"]) for r in b["tab"]["r"]): err(gdje, "tablica ima neujednačene retke")
        else: err(gdje, f"nepoznat blok {b}")

def zadatak(z, o, koraci, gdje, zasto):
    """Zadatak s koracima. o = kartica (primjer) ili zadatak (sad ti): polja rac, sim, crtaj, uz."""
    br["zadataka"] += 1
    tekst(z, gdje + " zadatak", False)
    if "uz" in o: tekst(o["uz"], gdje + " uz", False)
    cilj, cilj_s, zadnji_s = None, None, None
    if o.get("crtaj"): pass
    elif o.get("sim"):
        if "rac" in o: err(gdje, "zadatak sa slovima ne može imati rac")
        cilj_s = monom(z)
        if cilj_s is None: err(gdje, f"zadatak sa slovima „{z}” nije umnožak brojeva i slova")
    else:
        cilj = red(o["rac"] if "rac" in o else z, gdje + (" rac" if "rac" in o else " zadatak"))
    zadnji, racuna = None, 0
    if not koraci: err(gdje, "nema koraka")
    for i, k in enumerate(koraci):
        gk = f"{gdje} korak {i+1}"
        if "m" in k: zadnji = red(k["m"], gk); racuna += 1
        elif "mt" in k:
            tekst(k["mt"], gk, False); zadnji_s = red_slova(k["mt"], gk)
            if o.get("sim") and zadnji_s is None: err(gk, f"korak „{k['mt']}” nije umnožak brojeva i slova")
        elif "crt" in k: crtez(k["crt"], gk)
        else: err(gk, "korak nema ni račun ni crtež")
        if "z" in k: tekst(k["z"], gk)
        elif zasto: err(gk, "korak riješenog primjera mora imati „zašto”")
    if cilj is not None:
        if not racuna: err(gdje, "nema nijednog koraka s računom")
        elif zadnji != cilj: err(gdje, f"zadnji korak daje {zadnji}, a zadatak vrijedi {cilj}")
    elif racuna and o.get("sim"): err(gdje, "zadatak sa slovima smije imati samo korake mt")
    if cilj_s is not None and zadnji_s != cilj_s: err(gdje, f"zadnji korak daje {zadnji_s}, a zadatak je {cilj_s}")

def pitanje(k, gk):
    br["pitanja"] += 1
    tekst(k["q"], gk, False, False); tekst(k["obj"], gk); tekst(k.get("tip", ""), gk)   # u pitanju „Nađi grešku” račun je namjerno kriv
    if "pr" in k: blokovi(k["pr"], gk + " prilog")
    if "objm" in k: red(k["objm"], gk + " objašnjenje")
    op = k.get("op", [])
    if sum(1 for o in op if o.get("ok")) != 1: err(gk, "pitanje mora imati točno jedan točan odgovor")
    if len(op) < 3: err(gk, "pitanje mora imati barem 3 odgovora")
    if len({o["t"] for o in op}) != len(op): err(gk, "odgovori se ponavljaju")
    for o in op: tekst(o["t"], gk, True, False)
    # pitanje koje je samo račun: točan odgovor mora biti njegova vrijednost, krivi ne smiju
    v, vr_ = vrijednost(k["q"]), vrijednost
    if v is None and "=" not in k["q"] and re.search(r"[a-z]", TOKEN.sub("", k["q"])):
        v, vr_ = monom(k["q"]), monom  # pitanje sa slovima: 2x · 7y
    tocan = next((o for o in op if o.get("ok")), None)
    if v is not None and tocan is not None and vr_(tocan["t"]) is not None:
        br["pitanja provjerenih računom"] += 1
        for o in op:
            vo = vr_(o["t"])
            if o.get("ok") and vo != v: err(gk, f"točan odgovor „{o['t']}” vrijedi {vo}, a pitanje {v}")
            if not o.get("ok") and vo is not None and vo == v: err(gk, f"krivi odgovor „{o['t']}” zapravo je točan ({v})")

br = {k: 0 for k in ("redova računa", "zapisa sa slovima", "računa u tekstu", "tekstova", "zadataka", "pitanja", "pitanja provjerenih računom", "tvrdnji", "crteža", "kartica", "lekcija")}
ids, prva = [], True
cj = D["cjeline"]
if len(cj) != 10: err("sadržaj", f"očekivano 10 cjelina (9 iz udžbenika i priprema za ispit), ima ih {len(cj)}")
if not re.fullmatch(r"Verzija \d+\.\d+, \d{1,2}\. \d{1,2}\. \d{4}\.", D.get("verzija", "")): err("sadržaj", "verzija nije u obliku „Verzija 2.0, 16. 12. 2026.”")

for c in cj:
    ids.append(c["id"])
    if c.get("boja") not in ("nar", "roz", "lil", "neb", "men", "zut"): err(c["id"], "nepoznata boja")
    if not c.get("nm") or not re.fullmatch(r"\d+–\d+", c.get("str", "")): err(c["id"], "nema naziva ili stranica udžbenika")
    if not c.get("lekcije"): err(c["id"], "cjelina nema lekcija")
    if not c.get("listic"): err(c["id"], "cjelina nema listić")
    for x in ([c["listic"]] if c.get("listic") else []) + c.get("ispiti", []):
        if not re.fullmatch(r"listici/[a-z0-9-]+\.pdf", x.get("dat", "")) or not x.get("nm"): err(c["id"], f"listić {x} nije dobro zadan")
    if "video" in c and (not re.fullmatch(r"[\w-]{11}", c["video"].get("yt", "")) or not c["video"].get("nm") or not c["video"].get("traje")): err(c["id"], "video nije dobro zadan")
    for L in c.get("lekcije", []):
        ids.append(L["id"]); g = L["id"]; br["lekcija"] += 1
        K = L["kartice"]
        for i, k in enumerate(K):
            gk = f"{g} kartica {i+1} ({k['v']})"; br["kartica"] += 1
            chk(k, gk)
            # pomoć „ne kužim”: sve kartice osim prve uvodne
            if "pom" in k:
                blokovi(k["pom"], gk + " pomoć")
                if not any("t" in b for b in k["pom"]): err(gk, "pomoć mora imati barem jednu rečenicu")
            elif not (prva and i == 0 and k["v"] == "tekst"): err(gk, "nema pomoći (pom)")
            if k["v"] in ("tekst", "kuka"):
                tekst(k["n"], gk); blokovi(k["b"], gk)
                if k["v"] == "kuka":
                    if not k.get("gumb"): err(gk, "kuka nema gumb")
                    blokovi(k.get("o"), gk + " otkrivanje")
            elif k["v"] == "primjer":
                tekst(k["n"], gk)
                if "pr" in k: blokovi(k["pr"], gk + " prilog")
                zadatak(k["zad"], k, k["k"], gk, True)
                if k.get("sim") and not k.get("chk"): err(gk, "primjer sa slovima mora imati tvrdnje (chk)")
            elif k["v"] == "ti":
                if "pom2" not in k: err(gk, "nema pomoći za drugi par (pom2)")
                else: blokovi(k["pom2"], gk + " pomoć 2")
                for skup in ("zad", "drugi"):
                    if len(k.get(skup, [])) != 2 or [z.get("oz") for z in k.get(skup, [])] != ["a", "b"]: err(gk, f"{skup}: očekivana 2 zadatka, a) i b)")
                    for z in k.get(skup, []):
                        zadatak(z["z"], z, z["k"], f"{gk} {skup} {z['oz']}", False)
                        if z.get("sim") and not k.get("chk"): err(gk, "zadaci sa slovima traže tvrdnje (chk) na kartici")
            elif k["v"] == "pravilo":
                tekst(k["n"], gk); tekst(k["p"], gk); tekst(k["zamka"], gk, False)
                if len(TOKEN.sub("x", cisto(k["zamka"])).split()) > 28: err(gk, "zamka je preduga")
                if k.get("sim"):
                    tekst(k["mini"], gk, False)
                    if red_slova(k["mini"], gk + " primjer") is None: err(gk, "primjer uz pravilo sa slovima nije umnožak brojeva i slova")
                else: red(k["mini"], gk + " primjer")
            elif k["v"] == "pitanje":
                pitanje(k, gk)
            else:
                err(gk, "nepoznata vrsta kartice")
        # građa lekcije: (uvod samo u prvoj) → (sjećaš se) → kuka → primjeri → sad ti → pravilo → 3 pitanja
        vrste = [k["v"] for k in K]
        uvod = 0
        while uvod < len(K) and K[uvod]["v"] == "tekst": uvod += 1
        if uvod and not prva: err(g, "samo prva lekcija smije početi uvodnim karticama")
        if prva and uvod != 2: err(g, "prva lekcija počinje s dvije uvodne kartice (kako ovo ide, dva gumba)")
        pon = [i for i, k in enumerate(K) if k.get("pon")]
        if prva:
            if pon: err(g, "prva lekcija nema što ponavljati")
        elif pon != [uvod] or K[uvod]["v"] != "pitanje": err(g, "lekcija mora početi jednim pitanjem ponavljanja (pon)")
        jezgra = [k["v"] for k in K[uvod + len(pon):]]
        if not jezgra or jezgra[0] != "kuka": err(g, "nakon ponavljanja mora doći kuka")
        if jezgra[-5:] != ["ti", "pravilo", "pitanje", "pitanje", "pitanje"]: err(g, "lekcija mora završiti s: sad ti, pravilo, 3 pitanja")
        if jezgra.count("pitanje") != 3 or jezgra.count("ti") != 1 or jezgra.count("pravilo") != 1: err(g, "točno jedan „sad ti”, jedno pravilo i 3 pitanja")
        if "primjer" not in jezgra: err(g, "nema riješenog primjera")
        sest7 = json.dumps(K, ensure_ascii=False).count("{6/7}!")
        u_ti = sum(json.dumps(k.get("zad", []), ensure_ascii=False).count("{6/7}!") for k in K if k["v"] == "ti")
        if sest7 > 1 or sest7 != u_ti: err(g, f"skriveni 6/7 smije biti najviše jedan i to u prvom paru „sad ti” (ima ih {sest7}, u „sad ti” {u_ti})")
        prva = False
if len(set(ids)) != len(ids): err("sadržaj", "id se ponavlja")

print("Sadržaj:", ", ".join(f"{v} {k}" for k, v in br.items()))
if errs:
    print(f"GREŠKE ({len(errs)}):")
    for e in errs: print("  -", e)
    sys.exit(1)
print("Sve provjere sadržaja prošle.")
