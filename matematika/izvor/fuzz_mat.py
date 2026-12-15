#!/usr/bin/env python3
"""Provjera podataka i generatora zadataka za Tajnu razlomaka.

    python3 fuzz_mat.py [broj izvlačenja po tipu, zadano 500]

1. Podaci: svaka lekcija koristi postojeće tipove, svaki tip je u barem jednoj lekciji, ispit koristi postojeće tipove.
2. Generatori: N izvlačenja po tipu. Rezultat se neovisno računa u Pythonu (fractions) i uspoređuje s rješenjem iz igre.
   Provjerava se i: rezultat pozitivan, skraćen, nazivnik najviše 100, trag ne otkriva rezultat, zadnji korak = rezultat.
"""
import json, pathlib, re, subprocess, sys
from fractions import Fraction as F

HERE = pathlib.Path(__file__).resolve().parent
N = int(sys.argv[1]) if len(sys.argv) > 1 else 500

NODE = r"""
const fs=require('fs'),vm=require('vm');const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx);
const N=+process.argv[2],out={skills:ctx.SKL.map(s=>({id:s.id,st:s.st,nm:s.nm,fx:s.fx})),stations:ctx.STS.map(S=>({id:S.id,nm:S.nm,les:S.les.map(L=>({id:L.id,nm:L.nm,cards:L.cards.length,empty:L.cards.some(c=>!c.h||!c.b),seq:L.seq,html:L.cards.map(c=>c.b)}))})),exam:ctx.EXAM,tasks:[]};
for(const s of ctx.SKL)for(let i=0;i<N;i++){const v=s.fx?i%s.fx:null,g=i%2,t=ctx.gen(s.id,v,g);
  const ans=p=>p.k==='f'?[p.a.n,p.a.d]:p.a;
  const fin=p=>p.k==='f'&&p.a.d>1?[ctx.fh(p.a.n,p.a.d),ctx.MH(p.a)]:[];
  const rec={sk:s.id,v:t.v,q:t.q,h:t.h,s:t.s,ex:t.ex||null,ex2:t.ex2||null,parts:t.parts.map(p=>({k:p.k,a:ans(p),raw:!!p.raw,one:!!p.one,fin:fin(p),o:p.o?p.o.length:0})),steps:(t.steps||[]).map(p=>({k:p.k,a:ans(p),raw:!!p.raw,imp:!!p.imp,hasW:!!p.w,hasP:!!p.p}))};
  if(s.id==='s5')rec.okChart=t.parts[0].o[t.parts[0].a]===ctx.chart(ctx.DS[t.v].c,ctx.DS[t.v].f,1)&&new Set(t.parts[0].o).size===3;
  out.tasks.push(rec)}
out.ds=ctx.DS.map(D=>({c:D.c,f:D.f,d:D.d}));
process.stdout.write(JSON.stringify(out));
"""
raw = subprocess.run(["node", "-e", NODE, str(HERE / "math.js"), str(N)], capture_output=True, text=True, check=True).stdout
D = json.loads(raw)
errs = []

def err(msg):
    if len(errs) < 40:
        errs.append(msg)

# ---- 1. podaci ----
ids = [s["id"] for s in D["skills"]]
used = set()
les_ids = []
for S in D["stations"]:
    for L in S["les"]:
        les_ids.append(L["id"])
        if not L["cards"] or L["empty"]:
            err(f"lekcija {L['id']} nema pravilo")
        for x in L["seq"]:
            if x["sk"] not in ids:
                err(f"lekcija {L['id']}: nepoznat tip {x['sk']}")
            used.add(x["sk"])
            fx = next(s["fx"] for s in D["skills"] if s["id"] == x["sk"])
            if x["v"] is not None and x["v"] >= fx:
                err(f"lekcija {L['id']}: inačica {x['sk']}#{x['v']} ne postoji")
            if fx and x["v"] is None:
                err(f"lekcija {L['id']}: stalni zadatak {x['sk']} bez inačice")
if len(set(les_ids)) != len(les_ids): err("id lekcija se ponavlja")
if len(set(ids)) != len(ids): err("id tipa se ponavlja")
for i in ids:
    if i not in used: err(f"tip {i} nije ni u jednoj lekciji")
for alt in D["exam"]:
    for i in alt:
        if i not in ids: err(f"ispit: nepoznat tip {i}")
if len(D["exam"]) != 12: err("ispit nema 12 zadataka")

# ---- 2. generatori ----
FIXED = {  # stalni zadaci: rješenja izračunata ručno, neovisno o igri
    "w1": [[20], [150], [600]],
    "w2": [[F(37, 2) * F(5, 2)], [F(161, 2) * F(4, 3)], [(F(31, 2) + F(51, 4)) * 2]],
    "w4": [[5], [6], [105]],
    "w3": [[48, 272], [17, 68], [40.5, 409.5]],
    "s3": [[8, 5, 3, 6, 2], [9, 6, 7, 3], [10, 7, 5, 2]],
    "s4": [[0, 24, 2], [0, 25, 6], [0, 24, 5]],
}
def val(p):
    return F(p["a"][0], p["a"][1]) if p["k"] == "f" else p["a"]
def same(x, y):
    return abs(float(x) - float(y)) < 1e-9
seen_q = {}
for t in D["tasks"]:
    sk = t["sk"]; tag = f"{sk}: {re.sub('<[^>]+>', ' ', t['q'])[:70]}"
    seen_q.setdefault(sk, set()).add(t["q"])
    for p in t["parts"] + t["steps"]:
        if p["k"] == "f":
            n, d = p["a"]
            if n <= 0 or d <= 0: err(f"{tag}: rezultat nije pozitivan ({n}/{d})")
            if d > 100: err(f"{tag}: nazivnik {d} > 100")
            if F(n, d).numerator != n or F(n, d).denominator != d: err(f"{tag}: rješenje nije skraćeno ({n}/{d})")
        elif p["k"] != "c" and p["a"] < 0: err(f"{tag}: negativan rezultat")
    if not t["h"] or not t["s"]: err(f"{tag}: nema traga ili rješenja")
    if any(p["raw"] for p in t["parts"]): err(f"{tag}: konačni odgovor prima neskraćen zapis")
    for p in t["parts"]:
        for html in p["fin"]:
            if html in t["h"] and html not in t["q"]: err(f"{tag}: trag otkriva rezultat")  # razlomak iz samog zadatka ne otkriva ništa
    if t["ex"]:
        try:
            x = eval(t["ex"], {"__builtins__": {}}, {"F": F})
            if not same(x, val(t["parts"][0])): err(f"{tag}: igra kaže {t['parts'][0]['a']}, a {t['ex']} = {x}")
        except ZeroDivisionError:
            err(f"{tag}: dijeljenje nulom u {t['ex']}")
    elif sk not in FIXED and sk not in ("s1", "s5"):
        err(f"{tag}: nema izraza za neovisnu provjeru")
    if t["ex2"]:
        x = eval(t["ex2"], {"__builtins__": {}}, {"F": F})
        if not same(x, val(t["parts"][1])): err(f"{tag}: drugi dio {t['parts'][1]['a']} != {x}")
    if sk in FIXED:
        exp = FIXED[sk][t["v"]]
        got = [val(p) for p in t["parts"]]
        if len(exp) != len(got) or not all(same(a, b) for a, b in zip(exp, got)): err(f"{tag}: očekivano {exp}, igra kaže {got}")
    if sk in ("s1", "s2"):  # tablica u pitanju mora odgovarati rješenju
        nums = [int(x) for x in re.findall(r"<td>(\d+)</td>", t["q"])]
        if sk == "s1" and (t["parts"][1]["a"] != sum(nums) or t["parts"][0]["a"] not in nums): err(f"{tag}: tablica ne odgovara rješenju")
        if sk == "s2":
            name = re.search(r"podatka „([^”]+)”", t["q"]).group(1)
            f = int(re.search(r"<td>" + re.escape(name) + r"</td><td>(\d+)</td>", t["q"]).group(1))
            if val(t["parts"][0]) != F(f, sum(nums)): err(f"{tag}: relativna frekvencija ne odgovara tablici")
    if sk == "s5" and not t.get("okChart"): err(f"{tag}: točan dijagram ne odgovara tablici ili se ponuđeni dijagrami ponavljaju")
    if t["steps"]:
        if not all(s["hasW"] and s["hasP"] for s in t["steps"]): err(f"{tag}: korak bez upute ili objašnjenja")
        last = t["steps"][-1]
        if last["raw"] or not same(val(last), val(t["parts"][0])): err(f"{tag}: zadnji korak nije konačan rezultat")
# ---- 3. prikazana rješenja: svaki red "x = y = z" mora biti točna jednakost ----
from html.parser import HTMLParser
class Tree(HTMLParser):
    def __init__(self):
        super().__init__(); self.root = {"tag": "root", "cls": "", "ch": []}; self.stack = [self.root]
    def handle_starttag(self, tag, attrs):
        node = {"tag": tag, "cls": dict(attrs).get("class", "") or "", "ch": []}
        self.stack[-1]["ch"].append(node)
        if tag != "br": self.stack.append(node)
    def handle_endtag(self, tag):
        if tag != "br" and len(self.stack) > 1: self.stack.pop()
    def handle_data(self, data):
        self.stack[-1]["ch"].append(data)
def expr(ch):
    out = ""
    for c in ch:
        if isinstance(c, str): out += c
        elif c["tag"] == "small": out += " "
        elif c["tag"] == "sup": out += "**" + expr(c["ch"])
        elif c["tag"] == "span" and "fr" in c["cls"].split():
            parts = [x for x in c["ch"] if not isinstance(x, str)]
            out += "((" + expr(parts[0]["ch"]) + ")/(" + expr(parts[1]["ch"]) + "))"
        elif c["tag"] == "span" and c["cls"] == "mx":
            w = "".join(x for x in c["ch"] if isinstance(x, str)); fr = [x for x in c["ch"] if not isinstance(x, str)]
            out += "(" + w + "+" + expr(fr) + ")"
        else: out += expr(c["ch"])
    return out
def lines(html):
    t = Tree(); t.feed(html); cur = []; res = []
    for c in t.root["ch"]:
        if not isinstance(c, str) and c["tag"] == "br": res.append(cur); cur = []
        else: cur.append(c)
    res.append(cur); return [expr(x) for x in res]
def value(seg):
    seg = seg.replace("€", "").replace("·", "*").replace(":", "/").replace("−", "-").replace("\xa0", " ").strip()
    seg = re.sub(r"(\d+),(\d+)", lambda m: f"D({m[1]}{m[2]},{10 ** len(m[2])})", seg)
    if not seg or re.search(r"[^0-9D(),+\-*/ .]", seg): return None
    seg = re.sub(r"\b\d+\b", lambda m: f"F({m[0]})", seg)
    try: return eval(seg, {"__builtins__": {}}, {"F": F, "D": lambda a, b: F(a) / F(b)})
    except Exception: return None
checked = 0
for t in D["tasks"]:
    tag = f"{t['sk']}: {re.sub('<[^>]+>', ' ', t['q'])[:70]}"; lastv = None
    for ln in lines(t["s"]):
        vals = [v for v in (value(x) for x in ln.split(" = ")) if v is not None]
        if len(vals) >= 2:
            checked += 1
            if any(v != vals[0] for v in vals): err(f"{tag}: rješenje ima netočan red: {ln[:120]}")
        if vals: lastv = vals[-1]
    if len(t["parts"]) == 1 and t["parts"][0]["k"] in ("f", "n") and t["sk"] not in ("d1",):
        if lastv is None or not same(lastv, val(t["parts"][0])): err(f"{tag}: rješenje ne završava rezultatom ({lastv} umjesto {t['parts'][0]['a']})")

# ---- 4. primjeri na karticama s pravilima: svaki red mora biti točna jednakost ----
cards = 0
for S in D["stations"]:
    for L in S["les"]:
        for html in L["html"]:
            for exh in re.findall(r'<p class="ex">(.*?)</p>', html, re.S):
                for ln in lines(exh):
                    vals = [v for v in (value(x) for x in ln.split(" = ")) if v is not None]
                    if len(vals) >= 2:
                        cards += 1
                        if any(v != vals[0] for v in vals): err(f"kartica {L['id']}: netočan primjer: {ln[:120]}")

for s in D["skills"]:
    n = len(seen_q.get(s["id"], ()))
    if s["fx"]:
        if n != s["fx"]: err(f"{s['id']}: stalni zadatak ima {n} inačica, a treba {s['fx']}")
    elif n < min(N, 20) * 0.5: err(f"{s['id']}: premalo različitih zadataka ({n} od {N})")

print(f"tipova: {len(ids)} · lekcija: {len(les_ids)} · izvlačenja po tipu: {N} · zadataka: {len(D['tasks'])}")
if errs:
    print("GREŠKE:"); [print(" -", e) for e in errs]; sys.exit(1)
print(f"OK: svi rezultati potvrđeni neovisnim računom; pozitivni, skraćeni, nazivnik <= 100; tragovi ne otkrivaju rezultat; provjereno {checked} redova prikazanih rješenja i {cards} primjera na karticama")
