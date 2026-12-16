#!/usr/bin/env python3
"""Slaže listiće za ispis i probne ispite: ../listici/*.pdf (A4).

    python3 listic.py [sjeme]

Računski zadaci dolaze iz generatora verzije 1.0 (math.js), s čvrstim sjemenom, pa je svaki listić svaki put isti.
Zadaci riječima, zadaci s dijagramom i zadatak sa 6/7 pisani su ručno.
Prije slaganja PDF-a svaki se rezultat neovisno računa u Pythonu (fractions) i uspoređuje s rješenjem;
istaknuti rezultat u rješenju mora biti baš taj broj, skraćen do kraja.
Uz PDF-ove nastaje listici.json: popis zadataka, izraza i rezultata.
"""
import json, pathlib, re, shutil, subprocess, sys, tempfile
from fractions import Fraction as F

HERE = pathlib.Path(__file__).resolve().parent
APP = HERE.parent
MATH = next(p for p in (APP / "izvor-v1" / "math.js", APP.parent / "matematika" / "izvor-v1" / "math.js", APP.parent / "matematika" / "izvor" / "math.js") if p.exists())
OUT = APP / "listici"
SJEME = int(sys.argv[1]) if len(sys.argv) > 1 else 2026
IME = "6/7 razlomci"

# ---------- kandidati iz generatora ----------
OSTALI = ["z1", "z2", "z3", "z4", "z5", "z6", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "k1", "k2", "k3", "r1", "r2", "r3",
          "a1", "a2", "a3", "a4", "a5", "a6", "a7", "p2", "p3"]
NODE = r"""
const fs=require('fs'),vm=require('vm');const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx);
function mb(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function sij(s){ctx.__r=mb(s);vm.runInContext('Math.random=__r',ctx)}
function uzmi(id){const t=ctx.gen(id,null,0);return{tip:id,q:t.q,s:t.s,ex:t.ex,parts:t.parts.map(p=>({k:p.k,a:p.a,o:p.o}))}}
const S=+process.argv[2],out={};
sij(S);for(const id of ['m1','m2','m3','m4','m5','m6']){out[id]=[];for(let i=0;i<80;i++)out[id].push(uzmi(id))}   /* isti niz kao u prvom listiću (Množenje) */
JSON.parse(process.argv[3]).forEach((id,i)=>{sij(S*1000+i+1);out[id]=[];for(let j=0;j<160;j++)out[id].push(uzmi(id))});
process.stdout.write(JSON.stringify(out));
"""
K = json.loads(subprocess.run(["node", "-e", NODE, str(MATH), str(SJEME), json.dumps(OSTALI)], capture_output=True, text=True, check=True).stdout)

def fr(n, d): return f'<span class="fr"><i>{n}</i><i>{d}</i></span>'
def mx(w, n, d): return f'<span class="mx">{w}{fr(n, d)}</span>'
def dfr(a, b): return f'<span class="fr dbl"><i>{a}</i><i>{b}</i></span>'
def sm(t): return f"<small>{t}</small> "
def sq(x): return f"{x}<sup>2</sup>"
def par(x): return f'<span class="pa">(</span>{x}<span class="pa">)</span>'

def rez(t):
    p = t["parts"][0]
    if p["k"] == "f": return [p["a"]["n"], p["a"]["d"]]
    x = F(str(p["a"])); return [x.numerator, x.denominator]
for lista in K.values():
    for t in lista: t["a"] = rez(t)

def operandi(ex): return [(int(a), int(b)) for a, b in re.findall(r"F\((\d+),(\d+)\)", ex)]
def pravi(t): return all(n < d for n, d in operandi(t["ex"]) if d != 1)
def najveci(t): return max([max(o) for o in operandi(t["ex"])] + [0])
def vr(t): return F(*t["a"])

ZAUZETO = set()  # zadatak iz generatora smije se pojaviti samo jednom: ni na dva listića, ni na listiću i u probnom ispitu
class Izbor:
    """Bira zadatke za jedan listić: bez ponavljanja rezultata i brojeva unutar listića i bez već iskorištenih zadataka."""
    def __init__(self):
        self.svi, self.zauzeto = [], ZAUZETO
    def biraj(self, tip, koliko, uvjet=lambda t: True, razliciti=True):
        out = []
        for t in K[tip]:
            if t["ex"] in self.zauzeto or not uvjet(t): continue
            if t["a"] == [6, 7]: continue  # 6/7 je uvijek ručno pisan zadatak
            if razliciti and any(set(operandi(t["ex"])) & set(operandi(x["ex"])) for x in out): continue
            if any(x["a"] == t["a"] for x in out + self.svi): continue
            out.append(dict(t))
            if len(out) == koliko:
                self.svi += out; self.zauzeto |= {x["ex"] for x in out}
                return out
        raise SystemExit(f"Nema dovoljno zadataka tipa {tip} za sjeme {SJEME} (nađeno {len(out)} od {koliko})")
    def rucno(self, *zad):
        self.svi += zad; return list(zad)

def rucni(q, ex, a, s, vrsta="r", **kw):
    return dict(tip="ručno", q=q, ex=ex, a=a, s=s, vrsta=vrsta, **kw)
def rijecima(q, ex, a, s, odg, **kw):
    return dict(tip="riječima", q=q, ex=ex, a=a, s=s, odg=odg, vrsta="t", **kw)

# ---------- prikaz zadatka iz generatora ----------
def izraz(t):
    """Što piše u prvom retku kockica."""
    q = t["q"]
    if t.get("vrsta") in ("t", "c"): return q
    m = re.fullmatch(r"Izračunaj vrijednost izraza (.+) za (\w) = (.+)\.", q)
    if m: return f'{m.group(1)} =<small class="uz">za {m.group(2)} = {m.group(3)}</small>'
    m = re.fullmatch(r"(Zadano je .+\.)<br>Izračunaj: (.+)", q)
    if m: return f'<small class="uz gore-uz">{m.group(1)}</small>{m.group(2)} ='
    for p in ("Izračunaj dvojni razlomak: ", "Izračunaj: ", "Pojednostavi: "):
        if q.startswith(p): return q[len(p):] + " ="
    if t.get("vrsta") == "k" or q.rstrip().endswith("?"): return f'<span class="pit">{q}</span>'
    return q + " ="

# =====================================================================================
#  LISTIĆI
# =====================================================================================
L = []

# ---------- 1. Zbrajanje i oduzimanje ----------
I = Izbor()
z1a = I.biraj("z1", 1, lambda t: pravi(t) and "+" in t["ex"] and t["a"][1] not in (1, 7))
z1b = I.biraj("z1", 1, lambda t: pravi(t) and "-" in t["ex"] and vr(t) > 0 and t["a"][1] != 7 and operandi(t["ex"])[0][1] != 7)
s67 = I.rucno(rucni(fr(5, 7) + " + " + fr(1, 7), "F(5,7)+F(1,7)", [6, 7], fr(5, 7) + " + " + fr(1, 7) + " = " + fr("5 + 1", 7) + " = <b>" + fr(6, 7) + "</b>"))
z2 = I.biraj("z2", 1, lambda t: t["ex"].startswith("F(1,1)-") or re.match(r"F\([2-6],1\)-", t["ex"]))
z3 = I.biraj("z3", 2, lambda t: t["a"][1] <= 30)
z4 = I.biraj("z4", 2, lambda t: pravi(t) and t["a"][1] <= 30)
z5 = I.biraj("z5", 2, lambda t: t["a"][1] <= 24 and all(n > d for n, d in operandi(t["ex"])))
z6 = I.biraj("z6", 2, lambda t: t["a"][1] <= 24 and t["a"][1] != 1)
w = I.rucno(
    rijecima(f"Ana je u ponedjeljak pročitala {fr(1, 4)} knjige, a u utorak {fr(3, 8)} knjige. Koliki je dio knjige pročitala u ta dva dana?", "F(1,4)+F(3,8)", [5, 8],
             f"{fr(1, 4)} + {fr(3, 8)} = {fr(2, 8)} + {fr(3, 8)} = <b>{fr(5, 8)}</b>", f"Pročitala je {fr(5, 8)} knjige."),
    rijecima(f"U boci je {mx(1, 1, 2)} l soka. Luka popije {fr(3, 4)} l. Koliko je litara soka ostalo u boci?", "(1+F(1,2))-F(3,4)", [3, 4],
             f"{mx(1, 1, 2)} − {fr(3, 4)} = {fr(3, 2)} − {fr(3, 4)} = {fr(6, 4)} − {fr(3, 4)} = <b>{fr(3, 4)}</b>", f"U boci je ostalo {fr(3, 4)} l soka."))
L.append(dict(dat="zbrajanje-i-oduzimanje", naslov="Zbrajanje i oduzimanje", cjelina="Zbrajanje i oduzimanje (udžbenik, str. 84–99)", sest7=True,
    uvod="Računaj u kockice, korak po korak, kao u bilježnici. Svaki rezultat skrati do kraja.",
    stranice=[[dict(oz="razina 1", nm="Jednaki nazivnici", nap="brojnike zbroji ili oduzmi, nazivnik prepiši", zad=z1a + s67 + z1b + z2, vis=27),
               dict(oz="razina 2", nm="Različiti nazivnici", nap="prvo zajednički nazivnik", zad=[z3[0], z4[0], z3[1], z4[1]], vis=36)],
              [dict(oz="razina 3", nm="Mješoviti brojevi", nap="ako zapne, pretvori u neprave razlomke", zad=[z5[0], z6[0], z5[1], z6[1]], vis=36),
               dict(oz="razina 4", nm="Riječima", nap="na kraju napiši odgovor rečenicom", zad=w, vis=30)]]))

# ---------- 2. Množenje (isti zadaci kao u prvom listiću) ----------
I = Izbor()
m1 = I.biraj("m1", 2, lambda t: pravi(t) and t["a"][1] != 1)
m2 = I.biraj("m2", 2, lambda t: pravi(t) and t["a"][1] <= 60)
m3 = I.biraj("m3", 2, lambda t: pravi(t) and t["a"][1] <= 40)
m4 = I.biraj("m4", 1, lambda t: pravi(t) and najveci(t) <= 20)
m5 = I.biraj("m5", 1, lambda t: t["a"][0] <= 80 and t["a"][1] <= 12 and t["a"][1] != 1)
m6 = I.biraj("m6", 1, lambda t: vr(t) <= 60)
s67 = I.rucno(rucni(fr(2, 3) + " · " + fr(9, 7), "F(2,3)*F(9,7)", [6, 7],
                    fr(2, 3) + " · " + fr(9, 7) + " = " + fr(2, 1) + " · " + fr(3, 7) + " = <b>" + fr(6, 7) + "</b><br>" + sm("Kratimo 9 i 3 s 3.")))
w = I.rucno(
    rijecima(f"Boca soka ima {fr(3, 4)} litre. Koliko litara soka ima u 6 takvih boca?", "6*F(3,4)", [9, 2],
             f"6 · {fr(3, 4)} = {fr(6, 1)} · {fr(3, 4)} = {fr(3, 1)} · {fr(3, 2)} = {fr(9, 2)} = <b>{mx(4, 1, 2)}</b><br>" + sm("Kratimo 6 i 4 s 2."), f"U 6 boca ima {mx(4, 1, 2)} litre soka."),
    rijecima(f"Staza oko jezera duga je {mx(2, 2, 5)} km. Iva je pretrčala {fr(5, 6)} staze. Koliko je kilometara pretrčala?", "F(5,6)*(2+F(2,5))", [2, 1],
             f"{fr(5, 6)} od {mx(2, 2, 5)} = {fr(5, 6)} · {fr(12, 5)} = {fr(1, 1)} · {fr(2, 1)} = <b>2</b><br>" + sm("Riječ „od” znači puta. Kratimo 5 i 5 s 5, 12 i 6 sa 6."), "Iva je pretrčala 2 km.",
             tvrdnje=["2+F(2,5)==F(12,5)"]),
    rijecima(f"U 6. a ima 28 učenika. {fr(3, 7)} učenika trenira neki sport, a {fr(2, 3)} tih sportaša trenira odbojku. Koliko učenika trenira odbojku?", "F(2,3)*(F(3,7)*28)", [8, 1],
             sm("Sportaši:") + f" {fr(3, 7)} od 28 = {fr(3, 7)} · 28 = 3 · 4 = 12<br>" + sm("Odbojka:") + f" {fr(2, 3)} od 12 = {fr(2, 3)} · 12 = 2 · 4 = <b>8</b>", "Odbojku trenira 8 učenika.",
             tvrdnje=["F(3,7)*28==12", "F(2,3)*12==8"]))
L.append(dict(dat="mnozenje", naslov="Množenje razlomaka", cjelina="Množenje (udžbenik, str. 100–106)", sest7=True,
    uvod="Računaj u kockice, korak po korak, kao u bilježnici. Svaki rezultat skrati do kraja.",
    stranice=[[dict(oz="razina 1", nm="Kao u primjeru", zad=[m1[0], m2[0], m1[1], m2[1]], vis=30),
               dict(oz="razina 2", nm="Prvo skrati ili pretvori", nap="mješoviti broj ide u nepravi razlomak", zad=[m3[0], m3[1]] + s67 + m4 + m5 + m6, vis=43)],
              [dict(oz="razina 3", nm="Riječima", nap="na kraju napiši odgovor rečenicom", zad=w, vis=43)]]))

# ---------- 3. Kvadrati ----------
I = Izbor()
w = I.rucno(rijecima(f"Stol u obliku kvadrata ima stranicu dugu {mx(1, 1, 2)} m. Kolika je površina stola?", "(1+F(1,2))**2", [9, 4],
                     sq(par(mx(1, 1, 2))) + " = " + sq(par(fr(3, 2))) + " = " + fr(9, 4) + f" = <b>{mx(2, 1, 4)}</b><br>" + sm("Površina kvadrata je stranica puta stranica."), f"Površina stola je {mx(2, 1, 4)} m²."))
k1 = I.biraj("k1", 2, lambda t: pravi(t) and najveci(t) <= 9)
k3 = I.biraj("k3", 2, lambda t: vr(t) <= 20)
k2 = I.biraj("k2", 2, lambda t: True)
k2 = sorted(k2, key=lambda t: "**2," in t["ex"])  # jedan s kvadratom u nazivniku, jedan u brojniku ako ih ima
s67 = I.rucno(rucni(fr(sq(6), 42), "F(6**2,42)", [6, 7], fr(sq(6), 42) + " = " + fr("6 · 6", 42) + " = " + fr(36, 42) + " = <b>" + fr(6, 7) + "</b><br>" + sm("Kvadrira se samo brojnik. Kratimo 36 i 42 sa 6.")))
k1b = I.biraj("k1", 1, lambda t: not pravi(t) and najveci(t) <= 9 and t["a"] != [9, 4])
L.append(dict(dat="kvadrati", naslov="Kvadrat razlomka", cjelina="Kvadrati (udžbenik, str. 107–108)", sest7=True,
    uvod="Kvadrirati znači pomnožiti broj samim sobom. Pazi gdje stoji dvojka i ima li zagrade.",
    stranice=[[dict(oz="razina 1", nm="Sa zagradom", nap="kvadriraj i brojnik i nazivnik", zad=[k1[0], k3[0], k1[1], k3[1]], vis=30),
               dict(oz="razina 2", nm="Pazi na zagradu", nap="bez zagrade se kvadrira samo ono na čemu dvojka stoji", zad=[k2[0]] + s67 + [k2[1]] + k1b, vis=30),
               dict(oz="razina 3", nm="Riječima", nap="na kraju napiši odgovor rečenicom", zad=w, vis=27)]]))

# ---------- 4. Recipročni brojevi ----------
I = Izbor()
jeM = lambda t: " = " in t["s"] and "mx" in t["q"]
jeP = lambda t: "mx" not in t["q"] and 'class="fr"' not in t["q"]
jeR = lambda t: "mx" not in t["q"] and 'class="fr"' in t["q"] and t["a"][1] != 1
d1 = I.biraj("d1", 2, jeR, False) + I.biraj("d1", 1, jeP, False) + I.biraj("d1", 2, jeM, False)
s67 = I.rucno(rucni(f"Koji je broj recipročan broju {mx(1, 1, 6)}?", "1/(1+F(1,6))", [6, 7], f"{mx(1, 1, 6)} = {fr(7, 6)}, pa je recipročni broj <b>{fr(6, 7)}</b>"))
pr = I.rucno(
    rucni(f"Jesu li {mx(2, 1, 4)} i {fr(4, 9)} recipročni brojevi? Provjeri množenjem.", "(2+F(1,4))*F(4,9)", [1, 1],
          f"{mx(2, 1, 4)} · {fr(4, 9)} = {fr(9, 4)} · {fr(4, 9)} = <b>1</b><br>" + sm("Umnožak je 1, dakle jesu recipročni."), vrsta="t", odg="Jesu, jer je umnožak 1.", bez_odg=True),
    rucni(f"Jesu li {mx(1, 2, 5)} i {fr(5, 2)} recipročni brojevi? Provjeri množenjem.", "(1+F(2,5))*F(5,2)", [7, 2],
          f"{mx(1, 2, 5)} · {fr(5, 2)} = {fr(7, 5)} · {fr(5, 2)} = {fr(7, 2)} = <b>{mx(3, 1, 2)}</b><br>" + sm(f"Umnožak nije 1, dakle nisu. Recipročni broj od {mx(1, 2, 5)} je {fr(5, 7)}."), vrsta="t",
          odg="Nisu, jer umnožak nije 1.", bez_odg=True, tvrdnje=["1/(1+F(2,5))==F(5,7)"]),
    rucni(f"Kojim brojem treba pomnožiti {fr(3, 8)} da umnožak bude 1?", "1/F(3,8)", [8, 3],
          f"Recipročnim brojem: <b>{fr(8, 3)}</b><br>" + sm(f"Provjera: {fr(3, 8)} · {fr(8, 3)} = 1."), vrsta="t", odg=f"Treba ga pomnožiti s {fr(8, 3)}.", tvrdnje=["F(3,8)*F(8,3)==1"]))
L.append(dict(dat="reciprocni-brojevi", naslov="Recipročni brojevi", cjelina="Recipročni brojevi (udžbenik, str. 109–110)", sest7=True,
    uvod="Recipročni broj dobiješ kad brojniku i nazivniku zamijeniš mjesta. Broj i njegov recipročni broj pomnoženi daju 1.",
    stranice=[[dict(oz="razina 1", nm="Okreni", nap="prirodni broj zapiši s nazivnikom 1, mješoviti prvo pretvori", zad=[d1[0], d1[2], d1[1], d1[3]] + s67 + [d1[4]], vis=20),
               dict(oz="razina 2", nm="Provjeri množenjem", zad=pr, vis=20)]]))

# ---------- 5. Dijeljenje ----------
I = Izbor()
d2 = I.biraj("d2", 3, lambda t: pravi(t) and t["a"][1] <= 30 and najveci(t) <= 12)
s67 = I.rucno(rucni(fr(9, 14) + " : " + fr(3, 4), "F(9,14)/F(3,4)", [6, 7],
                    fr(9, 14) + " : " + fr(3, 4) + " = " + fr(9, 14) + " · " + fr(4, 3) + " = " + fr(3, 7) + " · " + fr(2, 1) + " = <b>" + fr(6, 7) + "</b><br>" + sm("Kratimo 9 i 3 s 3, 4 i 14 s 2.")))
d3 = I.biraj("d3", 2, lambda t: vr(t) <= 30 and najveci(t) <= 12)
d4 = I.biraj("d4", 2, lambda t: t["a"][1] <= 20 and t["a"][0] <= 40)
w = I.rucno(
    rijecima(f"U kanti je 6 l soka. Koliko se čaša od {fr(3, 10)} l može napuniti?", "6/F(3,10)", [20, 1],
             f"6 : {fr(3, 10)} = {fr(6, 1)} · {fr(10, 3)} = {fr(2, 1)} · {fr(10, 1)} = <b>20</b><br>" + sm("Kratimo 6 i 3 s 3."), "Može se napuniti 20 čaša."),
    rijecima(f"Traka duga {mx(4, 1, 2)} m reže se na komade duge {fr(3, 4)} m. Koliko komada nastane?", "(4+F(1,2))/F(3,4)", [6, 1],
             f"{mx(4, 1, 2)} : {fr(3, 4)} = {fr(9, 2)} · {fr(4, 3)} = {fr(3, 1)} · {fr(2, 1)} = <b>6</b><br>" + sm("Kratimo 9 i 3 s 3, 4 i 2 s 2."), "Nastane 6 komada."),
    rijecima(f"Tri prijatelja dijele {mx(2, 1, 4)} pizze na jednake dijelove. Koliko pizze dobije svatko?", "(2+F(1,4))/3", [3, 4],
             f"{mx(2, 1, 4)} : 3 = {fr(9, 4)} · {fr(1, 3)} = {fr(3, 4)} · {fr(1, 1)} = <b>{fr(3, 4)}</b><br>" + sm("Kratimo 9 i 3 s 3."), f"Svatko dobije {fr(3, 4)} pizze."))
L.append(dict(dat="dijeljenje", naslov="Dijeljenje razlomaka", cjelina="Dijeljenje (udžbenik, str. 111–117)", sest7=True,
    uvod="Prvi prepiši, drugi okreni, pa množi. Krati tek nakon okretanja. Svaki rezultat skrati do kraja.",
    stranice=[[dict(oz="razina 1", nm="Razlomak s razlomkom", nap="prvi prepiši, drugi okreni", zad=[d2[0], d2[1]] + s67 + [d2[2]], vis=38),
               dict(oz="razina 2", nm="Prirodni i mješoviti brojevi", nap="prvo sve zapiši kao razlomke", zad=[d3[0], d4[0], d3[1], d4[1]], vis=38)],
              [dict(oz="razina 3", nm="Riječima", nap="na kraju napiši odgovor rečenicom", zad=w, vis=43)]]))

# ---------- 6. Dvojni razlomci ----------
I = Izbor()
d5 = I.biraj("d5", 2, lambda t: pravi(t) and t["a"][1] <= 30 and najveci(t) <= 12)
s67 = I.rucno(rucni(dfr(fr(2, 7), fr(1, 3)), "F(2,7)/F(1,3)", [6, 7], dfr(fr(2, 7), fr(1, 3)) + " = " + fr(2, 7) + " : " + fr(1, 3) + " = " + fr(2, 7) + " · " + fr(3, 1) + " = <b>" + fr(6, 7) + "</b>"))
d6p = I.biraj("d6", 1, lambda t: "mx" not in t["q"] and "," not in t["q"] and vr(t) <= 30)  # s prirodnim brojem
d6m = I.biraj("d6", 1, lambda t: "mx" in t["q"] and "," not in t["q"] and t["a"][1] <= 20 and vr(t) <= 12)
d6d = I.biraj("d6", 1, lambda t: "," in t["q"] and t["a"][1] <= 20)
d7 = I.biraj("d7", 2, lambda t: t["a"][1] <= 12 and t["a"][0] <= 40)
L.append(dict(dat="dvojni-razlomci", naslov="Dvojni razlomci", cjelina="Dvojni razlomci (udžbenik, str. 118–119)", sest7=True,
    uvod="Glavna, duža crta znači dijeljenje: ono iznad nje podijeli onim ispod nje. Svaki rezultat skrati do kraja.",
    stranice=[[dict(oz="razina 1", nm="Razlomak kroz razlomak", nap="gornji podijeli donjim", zad=[d5[0]] + s67 + [d5[1]] + d6p, vis=44),
               dict(oz="razina 2", nm="Prvo sve zapiši kao razlomke", nap="mješoviti i decimalni broj", zad=d6m + d6d, vis=44)],
              [dict(oz="razina 3", nm="Račun iznad i ispod crte", nap="prvo izračunaj gore, zatim dolje, na kraju podijeli", zad=d7, vis=70, stupaca=1)]]))

# ---------- 7. Algebarski izrazi ----------
I = Izbor()
a3 = I.biraj("a3", 2, lambda t: vr(t) <= 20)
s67 = I.rucno(rucni(f"Izračunaj vrijednost izraza 3a za a = {fr(2, 7)}.", "3*F(2,7)", [6, 7], f"3a = 3 · {fr(2, 7)} = <b>{fr(6, 7)}</b>"))
a4 = I.biraj("a4", 1, lambda t: "−" in t["q"])
a1 = I.biraj("a1", 1)
a2 = I.biraj("a2", 1, lambda t: t["a"][1] != 1)
a5 = I.biraj("a5", 2)
a6 = I.biraj("a6", 3, razliciti=False)
a7 = I.biraj("a7", 3, razliciti=False)
L.append(dict(dat="algebarski-izrazi", naslov="Algebarski izrazi", cjelina="Algebarski izrazi (udžbenik, str. 120–122)", sest7=True,
    uvod="Umjesto slova upiši zadani broj, pa izračunaj. Između broja i slova je množenje: 5a znači 5 · a.",
    stranice=[[dict(oz="razina 1", nm="Uvrsti i izračunaj", zad=[a3[0]] + s67 + [a3[1]] + a4, vis=38),
               dict(oz="razina 2", nm="Više slova i kvadrat", nap="x² znači x · x", zad=a1 + a2 + a5, vis=44)],
              [dict(oz="razina 3", nm="Pojednostavi", nap="decimalni broj prvo zapiši kao razlomak", zad=[a6[0], a7[0], a6[1], a7[1], a6[2], a7[2]], vis=26)]]))

# ---------- 8. Postotak ----------
I = Izbor()
def kao_razlomak(p, n, d):
    return rucni(f"{p} %", f"F({p},100)", [n, d], f"{p} % = {fr(p, 100)} = <b>{fr(n, d)}</b>")
pk = I.rucno(kao_razlomak(20, 1, 5), kao_razlomak(75, 3, 4), kao_razlomak(4, 1, 25), kao_razlomak(60, 3, 5))
def popust(q, p, x, odg):
    y = F(p, 100) * x
    return dict(tip="riječima", vrsta="t", q=q, dijelovi=[dict(ex=f"F({p},100)*{x}", a=[y.numerator, y.denominator]), dict(ex=f"{x}-F({p},100)*{x}", a=[(x - y).numerator, (x - y).denominator])],
                s=sm("Popust:") + f"{p} % od {x} = {fr(p, 100)} · {x} = {fr(p * x, 100)} = <b>{y} €</b><br>" + sm("Nova cijena:") + f"{x} − {y} = <b>{x - y} €</b>", odg=odg, a=[(x - y).numerator, (x - y).denominator], ex=f"{x}-F({p},100)*{x}")
w = I.rucno(
    rijecima("U 6. b ima 24 učenika. 25 % učenika trenira košarku. Koliko učenika trenira košarku?", "F(25,100)*24", [6, 1],
             f"25 % od 24 = {fr(25, 100)} · 24 = {fr(1, 4)} · 24 = <b>6</b>", "Košarku trenira 6 učenika."),
    rijecima("U voćnjaku je 300 stabala. 35 % stabala su jabuke. Koliko je stabala jabuka u voćnjaku?", "F(35,100)*300", [105, 1],
             f"35 % od 300 = {fr(35, 100)} · 300 = 35 · 3 = <b>105</b>", "U voćnjaku je 105 stabala jabuka."),
    popust("Slušalice koštaju 60 €. Na sniženju su 25 %. Koliki je popust u eurima i koliko slušalice koštaju nakon sniženja?", 25, 60, "Popust je 15 €. Slušalice nakon sniženja koštaju 45 €."),
    popust("Jakna košta 120 €. Sniženje je 30 %. Koliki je popust u eurima i koliko jakna košta nakon sniženja?", 30, 120, "Popust je 36 €. Jakna nakon sniženja košta 84 €."))
p2 = I.biraj("p2", 4, lambda t: 3 <= vr(t) <= 400 and not t["ex"].startswith("F(50,"), False)
p3 = I.biraj("p3", 2, lambda t: int(re.search(r"\*(\d+)", t["ex"]).group(1)) <= 200, False)
L.append(dict(dat="postotak", naslov="Postotak", cjelina="Postotak (udžbenik, str. 123–125)", sest7=False,
    uvod="Postotak je razlomak s nazivnikom 100. Postotni iznos dobiješ kad postotak pomnožiš osnovnom vrijednošću.",
    stranice=[[dict(oz="razina 1", nm="Postotak kao razlomak", nap="zapiši kao razlomak i skrati", zad=pk, vis=22),
               dict(oz="razina 2", nm="Postotni iznos", nap="riječ „od” znači puta", zad=p2, vis=36),
               dict(oz="razina 3", nm="S decimalnim rezultatom", nap="dijeljenje sa 100 pomiče zarez dva mjesta ulijevo", zad=p3, vis=36)],
              [dict(oz="razina 4", nm="Riječima", nap="kod sniženja: prvo popust, onda nova cijena", zad=w, vis=28)]]))

# ---------- 9. Stupčasti dijagram ----------
BOJE = ["#FFE45E", "#FFA6C4", "#9EEBCF", "#D3C2FF", "#A6D8FF"]
def tablica(zag, redovi, prazno=False):
    return '<table class="ft"><tr>' + "".join(f"<th>{x}</th>" for x in zag) + "</tr>" + "".join(f'<tr><td>{a}</td><td>{"" if prazno else b}</td></tr>' for a, b in redovi) + "</table>"
def graf(c, f, u=5.2, sir=74, slova=2.9):
    """Stupčasti dijagram za ispis; mjere u milimetrima."""
    mx_, L_, T_, B_ = max(f), 8, 3, 7
    ph, pw = mx_ * u, (sir - L_ - 2) / len(c); bw = pw * .56
    s = f'<svg class="graf" width="{sir}mm" height="{T_ + ph + B_}mm" viewBox="0 0 {sir} {T_ + ph + B_}">'
    for y in range(mx_ + 1):
        yy = T_ + ph - y * u
        if y: s += f'<path d="M{L_} {yy:.2f}H{sir - 1}" stroke="#B9C6DC" stroke-width=".25"/>'
        s += f'<text x="{L_ - 1.6}" y="{yy + 1.2:.2f}" text-anchor="end">{y}</text>'
    for i, (ime, v) in enumerate(zip(c, f)):
        x = L_ + pw * i + (pw - bw) / 2
        s += f'<rect x="{x:.2f}" y="{T_ + ph - v * u:.2f}" width="{bw:.2f}" height="{v * u:.2f}" fill="{BOJE[i % 5]}" stroke="#1D2150" stroke-width=".5"/><text x="{x + bw / 2:.2f}" y="{T_ + ph + 4.4:.2f}" text-anchor="middle" style="font-size:{slova}px">{ime}</text>'
    return s + f'<path d="M{L_} {T_ - 2}V{T_ + ph}H{sir}" fill="none" stroke="#1D2150" stroke-width=".6"/></svg>'
def pod(*stavke):
    """Potpitanja: svako ima tekst i traku kockica za račun i odgovor."""
    return "".join(f'<div class="pp"><div class="ppt">{t}</div>@@KOCKE@@</div>' for t in stavke)
def slozeni(uvod_, prilog, potpitanja, dijelovi, s, **kw):
    return dict(tip="ručno", vrsta="c", q=uvod_, prilog=prilog, pot=potpitanja, dijelovi=dijelovi, s=s, a=dijelovi[-1]["a"], ex=dijelovi[-1]["ex"], **kw)

SK_C, SK_F = ["pješice", "autobus", "auto", "bicikl"], [10, 7, 5, 2]
VO_C, VO_F = ["jabuka", "banana", "jagoda", "naranča"], [7, 4, 9, 5]
PR_C, PR_F = ["matematika", "tjelesni", "likovni", "glazbeni"], [6, 9, 4, 5]
I = Izbor()
dij = I.rucno(
    slozeni("Učenici 6. a odgovorili su kako dolaze u školu.", tablica(["Način", "Frekvencija"], zip(SK_C, SK_F)),
            ["a) Koliko je ukupno podataka?", "b) Kolika je relativna frekvencija podatka „pješice”? Skrati.", "c) Kolika je relativna frekvencija podatka „bicikl”? Skrati."],
            [dict(ex="+".join(map(str, SK_F)), a=[24, 1]), dict(ex="F(10,24)", a=[5, 12]), dict(ex="F(2,24)", a=[1, 12])],
            "a) " + " + ".join(map(str, SK_F)) + f" = <b>24</b><br>b) {fr(10, 24)} = <b>{fr(5, 12)}</b><br>c) {fr(2, 24)} = <b>{fr(1, 12)}</b>"),
    slozeni("Dijagram prikazuje omiljeno voće učenika jednog razreda.", graf(VO_C, VO_F),
            ["a) Očitaj frekvencije: jabuka ____, banana ____, jagoda ____, naranča ____", "b) Koji podatak ima najveću frekvenciju?", "c) Koliko je ukupno podataka?", "d) Kolika je relativna frekvencija podatka „banana”?"],
            [dict(ex="+".join(map(str, VO_F)), a=[25, 1]), dict(ex="F(4,25)", a=[4, 25])],
            "a) " + ", ".join(f"{c} {f}" for c, f in zip(VO_C, VO_F)) + "<br>b) jagoda (9)<br>c) " + " + ".join(map(str, VO_F)) + f" = <b>25</b><br>d) <b>{fr(4, 25)}</b>",
            tvrdnje=[f"max({VO_F})==9", f"{VO_F}.index(9)==2"], uski=True),
    dict(tip="ručno", vrsta="c", q="Nacrtaj stupčasti dijagram za podatke iz tablice. Stupci moraju biti jednako široki.", prilog=tablica(["Predmet", "Frekvencija"], zip(PR_C, PR_F)),
         pot=[""], crtanje=True, dijelovi=[], a=None, ex=None, s="Visine stupaca: " + ", ".join(f"{c} {f}" for c, f in zip(PR_C, PR_F)) + ".<br>" + graf(PR_C, PR_F, 3.2, 70, 2.35)),
    rijecima(f"Od 28 učenika u razredu njih 24 ima kućnog ljubimca. Kolika je relativna frekvencija podatka „ima ljubimca”? Skrati do kraja.", "F(24,28)", [6, 7],
             f"{fr(24, 28)} = <b>{fr(6, 7)}</b><br>" + sm("Kratimo 24 i 28 s 4."), f"Relativna frekvencija je {fr(6, 7)}."))
L.append(dict(dat="dijagram", naslov="Stupčasti dijagram", cjelina="Stupčasti dijagram (udžbenik, str. 126–131)", sest7=True,
    uvod="Frekvencija je broj pojavljivanja podatka. Relativna frekvencija je frekvencija podijeljena ukupnim brojem podataka.",
    stranice=[[dict(oz="razina 1", nm="Tablica", zad=dij[:1], vis=62, stupaca=1), dict(oz="razina 2", nm="Očitaj dijagram", zad=dij[1:2], vis=84, stupaca=1)],
              [dict(oz="razina 3", nm="Nacrtaj dijagram", zad=dij[2:3], vis=95, stupaca=1), dict(oz="razina 4", nm="Riječima", zad=dij[3:], vis=32)]]))

# ---------- 10. Redoslijed računanja ----------
I = Izbor()
r1 = I.biraj("r1", 3, lambda t: t["a"][1] <= 30 and najveci(t) <= 8)
s67 = I.rucno(rucni(fr(2, 7) + " + " + fr(1, 2) + " · " + fr(8, 7), "F(2,7)+F(1,2)*F(8,7)", [6, 7],
                    sm("Prvo množenje:") + fr(1, 2) + " · " + fr(8, 7) + " = " + fr(4, 7) + "<br>" + sm("Zatim:") + fr(2, 7) + " + " + fr(4, 7) + " = <b>" + fr(6, 7) + "</b>", tvrdnje=["F(1,2)*F(8,7)==F(4,7)"]))
r2 = I.biraj("r2", 2, lambda t: t["a"][1] <= 30 and najveci(t) <= 8)
r3 = I.biraj("r3", 2, lambda t: t["a"][1] <= 40)
L.append(dict(dat="redoslijed-racunanja", naslov="Redoslijed računanja", cjelina="Priprema za ispit (udžbenik, str. 132–147)", sest7=True,
    uvod="Prvo zagrade, zatim kvadriranje, onda množenje i dijeljenje, na kraju zbrajanje i oduzimanje.",
    stranice=[[dict(oz="razina 1", nm="Bez zagrada", nap="množenje i dijeljenje idu prije zbrajanja i oduzimanja", zad=[r1[0], r1[1]] + s67 + [r1[2]], vis=42),
               dict(oz="razina 2", nm="Sa zagradama", zad=r2, vis=42),
               dict(oz="razina 3", nm="S kvadratom", zad=r3, vis=42)]]))

# ---------- probni ispiti ----------
def ispit(slovo, izbor, rijeci, zadnji):
    I = Izbor()
    Z = []
    for tip, uvjet in izbor: Z += I.biraj(tip, 1, uvjet, False)
    Z += I.rucno(rijeci, zadnji)
    return dict(dat=f"probni-ispit-{slovo.lower()}", naslov=f"Probni ispit {slovo}", cjelina="Razlomci, probni ispit", sest7=False, ispit=True,
        uvod="45 minuta. Bez kalkulatora, bez šalabahtera i bez pomoći. Svaki rezultat skrati do kraja.",
        stranice=[[dict(zad=Z[:8], vis=52)], [dict(zad=Z[8:10], vis=58), dict(zad=Z[10:11], vis=44), dict(zad=Z[11:], vis=58, stupaca=1)]])
VOC2, VOF2 = ["jabuka", "banana", "jagoda", "naranča"], [9, 6, 10, 5]
BOC, BOF = ["plava", "crvena", "zelena", "žuta"], [8, 5, 4, 3]
L.append(ispit("A",
    [("z3", lambda t: t["a"][1] <= 30), ("z4", lambda t: pravi(t) and t["a"][1] <= 30), ("m3", lambda t: pravi(t) and t["a"][1] <= 40), ("d2", lambda t: pravi(t) and t["a"][1] <= 30 and najveci(t) <= 12),
     ("r1", lambda t: t["a"][1] <= 30 and najveci(t) <= 8), ("r2", lambda t: t["a"][1] <= 30 and najveci(t) <= 8), ("d5", lambda t: pravi(t) and t["a"][1] <= 30 and najveci(t) <= 12), ("a5", lambda t: True),
     ("a1", lambda t: True), ("p2", lambda t: 3 <= vr(t) <= 400 and not t["ex"].startswith("F(50,"))],
    popust("Romobil košta 150 €. Na sniženju je 12 %. Koliki je popust u eurima i koliko romobil košta nakon sniženja?", 12, 150, "Popust je 18 €. Romobil nakon sniženja košta 132 €."),
    slozeni("U anketi je 30 učenika biralo omiljeno voće.", tablica(["Voće", "Frekvencija"], zip(VOC2, VOF2)),
            ["a) Kolika je frekvencija podatka „jagoda”?", "b) Kolika je relativna frekvencija podatka „banana”? Skrati."],
            [dict(ex=str(VOF2[2]), a=[10, 1]), dict(ex="F(6,30)", a=[1, 5])], f"a) <b>10</b><br>b) {fr(6, 30)} = <b>{fr(1, 5)}</b>", tvrdnje=[f"sum({VOF2})==30"])))
L.append(ispit("B",
    [("z5", lambda t: t["a"][1] <= 24 and all(n > d for n, d in operandi(t["ex"]))), ("z6", lambda t: t["a"][1] <= 24 and t["a"][1] != 1), ("m5", lambda t: t["a"][0] <= 80 and t["a"][1] <= 12 and t["a"][1] != 1),
     ("d4", lambda t: t["a"][1] <= 20 and t["a"][0] <= 40), ("r1", lambda t: t["a"][1] <= 30 and najveci(t) <= 8), ("r2", lambda t: t["a"][1] <= 30 and najveci(t) <= 8),
     ("d6", lambda t: "," not in t["q"] and t["a"][1] <= 20 and vr(t) <= 12), ("a5", lambda t: True), ("a2", lambda t: t["a"][1] != 1), ("p3", lambda t: int(re.search(r"\*(\d+)", t["ex"]).group(1)) <= 200)],
    popust("Mobitel košta 240 €. Na sniženju je 15 %. Koliki je popust u eurima i koliko mobitel košta nakon sniženja?", 15, 240, "Popust je 36 €. Mobitel nakon sniženja košta 204 €."),
    slozeni("Dijagram prikazuje omiljenu boju učenika jednog razreda.", graf(BOC, BOF),
            ["a) Koji podatak ima najveću frekvenciju?", "b) Koliko je ukupno podataka?", "c) Kolika je relativna frekvencija podatka „crvena”? Skrati."],
            [dict(ex="+".join(map(str, BOF)), a=[20, 1]), dict(ex="F(5,20)", a=[1, 4])],
            "a) plava (8)<br>b) " + " + ".join(map(str, BOF)) + f" = <b>20</b><br>c) {fr(5, 20)} = <b>{fr(1, 4)}</b>", tvrdnje=[f"max({BOF})==8", f"{BOF}.index(8)==0"], uski=True)))

# =====================================================================================
#  NEOVISNA PROVJERA
# =====================================================================================
def prikaz(h):
    """Broj zapisan u istaknutom dijelu rješenja: razlomak, mješoviti, prirodni ili decimalni broj (slova i jedinice se preskaču)."""
    z = [F(x.replace(",", ".")) for x in re.findall(r"\d+(?:,\d+)?", re.sub(r"<sup>2</sup>|<[^>]+>", " ", h))]
    return F(1) if not z else z[0] if len(z) == 1 else z[0] / z[1] if len(z) == 2 else z[0] + z[1] / z[2]
def racunaj(ex): return F(eval(ex, {"__builtins__": {}}, {"F": F, "max": max, "sum": sum}))
errs, popis = [], {}
for l in L:
    svi = [t for st in l["stranice"] for sek in st for t in sek["zad"]]
    l["svi"] = svi; popis[l["dat"]] = []
    for i, t in enumerate(svi, 1):
        g = f"{l['dat']} zadatak {i}"
        dij = t.get("dijelovi") if "dijelovi" in t else [dict(ex=t["ex"], a=t["a"])]
        istaknuto = [prikaz(b) for b in re.findall(r"<b>(.*?)</b>", t["s"])]
        vrijednosti = []
        for d in dij:
            v = racunaj(d["ex"]); vrijednosti.append(v)
            if v != F(*d["a"]): errs.append(f"{g}: {d['ex']} = {v}, a rješenje kaže {d['a']}")
            if [F(*d["a"]).numerator, F(*d["a"]).denominator] != list(d["a"]): errs.append(f"{g}: rezultat {d['a']} nije skraćen")
        if len(dij) == 1:
            if not istaknuto or istaknuto[-1] != vrijednosti[0]: errs.append(f"{g}: istaknuti rezultat nije {vrijednosti[0]}")
        elif istaknuto != vrijednosti: errs.append(f"{g}: istaknuti rezultati {istaknuto} ≠ {vrijednosti}")
        for tv in t.get("tvrdnje", []):
            if eval(tv, {"__builtins__": {}}, {"F": F, "max": max, "sum": sum}) is not True: errs.append(f"{g}: tvrdnja nije točna: {tv}")
        popis[l["dat"]].append(dict(br=i, tip=t["tip"], izraz=[d["ex"] for d in dij], rezultat=[d["a"] for d in dij]))
    rezultati = [json.dumps([d["a"] for d in (t["dijelovi"] if "dijelovi" in t else [t])]) for t in svi if t.get("a")]
    if not l.get("ispit") and len(set(rezultati)) != len(rezultati): errs.append(f"{l['dat']}: dva zadatka imaju isti rezultat")
    n67 = sum(1 for t in svi if t.get("a") == [6, 7])
    if n67 != (1 if l["sest7"] else 0): errs.append(f"{l['dat']}: broj zadataka s rezultatom 6/7 je {n67}")
if errs:
    print("GREŠKE:"); [print("  -", e) for e in errs]; sys.exit(1)
print(f"Listići: {len(L)} datoteka, {sum(len(l['svi']) for l in L)} zadataka (sjeme {SJEME}); svi rezultati potvrđeni neovisnim računom.")
(HERE / "listici.json").write_text(json.dumps({"sjeme": SJEME, "listici": popis}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
if "--popis" in sys.argv:
    cist = lambda h: re.sub(r"<[^>]+>", " ", h.replace("</i><i>", "/")).replace("  ", " ")
    for l in L:
        print("==", l["dat"])
        for i, t in enumerate(l["svi"], 1): print(f"  {i:2}. [{t['tip']}] {cist(t['q'])[:110]}  →  {t.get('a')}")
    sys.exit(0)

# =====================================================================================
#  HTML I PDF
# =====================================================================================
def staticna_pisma(kamo):
    """PDF s promjenjivim pismom ispadne velik (slova kao crteži), pa se za ispis rade obične inačice pisma."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    css = ""
    RASPON = {"latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
              "latin": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"}
    for obitelj, tezina, os in (("SSt", 500, dict(wght=500, INFM=0, BNCE=0)), ("SSt", 700, dict(wght=700, INFM=0, BNCE=0)), ("SSt", 800, dict(wght=800, INFM=0, BNCE=0)),
                                ("SSn", 800, dict(wght=800, INFM=80, BNCE=15)), ("SSm", 700, dict(wght=750, INFM=30, BNCE=0))):
        for sub, raspon in RASPON.items():
            f = TTFont(APP / "fonts" / f"shantell-sans-{sub}-full-normal.woff2")
            g = instancer.instantiateVariableFont(f, dict(os, SPAC=0)); g.flavor = None
            dat = kamo / f"{obitelj}-{tezina}-{sub}.ttf"; g.save(dat)
            css += f"@font-face{{font-family:'{obitelj}';font-weight:{tezina};src:url({dat.as_uri()}) format('truetype');unicode-range:{raspon}}}\n"
    return css

CSS = """
@page{size:A4;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0}
body{font-family:'SSt',sans-serif;font-weight:500;color:#1D2150;font-size:11.5pt;line-height:1.4}
b,strong{font-weight:800}
.str{position:relative;width:210mm;height:297mm;padding:13mm 15mm 15mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column}
.str:last-child{page-break-after:auto}
header{flex:none;display:flex;justify-content:space-between;align-items:flex-end;gap:8mm;padding-bottom:2.5mm;border-bottom:.7mm solid #1D2150}
h1{flex:none;margin:0;white-space:nowrap;font-family:'SSn';font-size:22pt;line-height:1.05;font-weight:800}
h1 span{padding:0 1.2mm;background:linear-gradient(transparent 58%,#FFE45E 58%,#FFE45E 93%,transparent 93%)}
.ime{flex:1 1 auto;min-width:0;display:flex;justify-content:flex-end;align-items:flex-end;gap:1.5mm;font-size:10.5pt;white-space:nowrap}
.pr{display:inline-block;width:14mm;border-bottom:.35mm solid #1D2150}
.ime .pr{flex:0 1 36mm;min-width:10mm;margin:0 2.5mm 0 0}
.ime .pr.kr{flex:0 1 22mm;margin-right:0}
.uvod{flex:none;margin:2.5mm 0 0;font-size:10.5pt}
.tijelo>.red:first-child{margin-top:3.5mm}
.tijelo{flex:1;min-height:0;display:flex;flex-direction:column}
h2{flex:none;display:flex;align-items:baseline;gap:3mm;margin:4.6mm 0 2mm;font-family:'SSn';font-size:14pt;font-weight:800}
h2 b{flex:none;white-space:nowrap;padding:.2mm 2.6mm;font-family:'SSt';font-size:10.5pt;font-weight:700;background:#FFA6C4;transform:rotate(-1.6deg)}
h2{white-space:nowrap}
h2 small{font-family:'SSt';font-size:10pt;font-weight:500;white-space:normal}
.red{flex:none;display:flex;gap:5mm;margin-bottom:3.2mm}
.zad{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.zad.prazan{visibility:hidden}
/* zadatak je upisan u prvi red kockica, kao da ga je prepisala u bilježnicu; dalje piše sama */
.zad .gore{position:absolute;z-index:1;left:2.6mm;top:2.4mm;max-width:calc(100% - 5mm);display:flex;align-items:center;gap:2mm;padding:.6mm 2mm .6mm 1.4mm;background:#fff;border-radius:1.5mm;font-family:'SSm';font-size:16pt;font-weight:700}
.zad .br{flex:none;font-family:'SSt';font-size:10.5pt;font-weight:800;color:#2446D6}
.gore .tx{display:block}
.gore small.uz{display:block;margin-top:.8mm;font-family:'SSt';font-size:11.5pt;font-weight:500}
.gore small.gore-uz{margin:0 0 1mm}
.gore .pit{font-family:'SSt';font-size:11.5pt;font-weight:700;line-height:1.5}
.kocke{position:relative;flex:1;min-height:0;overflow:hidden;border:.45mm solid #1D2150;border-radius:2.4mm 1.2mm 2.8mm 1.4mm;background:#fff}
.kocke svg{position:absolute;left:0;top:0}
.zad.t .gore,.zad.c .gore{position:static;max-width:none;align-items:flex-start;margin-bottom:1.6mm;padding:0;background:none;font-family:'SSt';font-size:12.5pt;font-weight:700;line-height:1.5}
.zad.t .gore .br,.zad.c .gore .br{padding-top:.6mm}
.odg{flex:none;margin-top:2.2mm;font-size:11.5pt;display:flex;align-items:flex-end;gap:2mm}
.odg .pr{flex:1}
.dva{flex:1;min-height:0;display:flex;gap:6mm}
.dva .lijevo{flex:none}
.dva .desno{flex:1;min-width:0;display:flex;flex-direction:column;gap:1.6mm}
.pp{flex:1;min-height:0;display:flex;flex-direction:column}
.ppt{flex:none;margin-bottom:.8mm;font-size:11.5pt;font-weight:700}
.ft{border-collapse:collapse;font-size:11.5pt;background:#fff}
.ft th,.ft td{padding:1mm 3.2mm;border:.4mm solid #1D2150;text-align:left}
.ft th{font-weight:800;background:#A6D8FF}
.ft td:last-child,.ft th:last-child{text-align:center;min-width:24mm}
.graf{display:block;background:#fff}
.graf text{font-family:'SSt';font-size:2.9px;font-weight:700;fill:#1D2150}
.dolje{flex:none;display:flex;justify-content:space-between;align-items:center;gap:6mm;margin-top:1mm;padding:2.5mm 4mm;border:.45mm dashed #1D2150;border-radius:3mm 1.4mm 3.2mm 1.6mm;font-size:11pt}
.noga{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;color:#5d6688}
.noga .fr{font-size:9.5pt;font-weight:800;color:#1D2150}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 .14em;line-height:1.12}
.fr>i{display:block;padding:0 .2em;font-style:normal;white-space:nowrap}
.fr>i:first-child{padding-bottom:.05em;border-bottom:.09em solid currentColor}
.fr.dbl{margin:0 .2em}
.fr.dbl>i{padding:.14em .3em 0}
.fr.dbl>i:first-child{padding:0 .3em .16em;border-bottom-width:.12em}
.fr.dbl .fr{font-size:.86em}
.mx{white-space:nowrap}
.pa{font-size:1.25em;font-weight:500;vertical-align:middle}
sup{font-size:.62em;line-height:0}
.rje{columns:2;column-gap:9mm;margin-top:3mm}
.rj{display:flex;gap:2.5mm;break-inside:avoid;padding:1.7mm 0 2.1mm;border-bottom:.3mm dashed #9aa5c2}
.rj .br{flex:none;width:6.5mm;font-size:10.5pt;font-weight:800;color:#2446D6;padding-top:1.6mm}
.rj .s{min-width:0;font-size:12pt;font-weight:700;line-height:1.25}
.rj .s b{font-weight:800;padding:.4mm 1.2mm;background:#FFE45E;border-radius:1.6mm .8mm 1.8mm .8mm}
.rj small{font-size:9.5pt;font-weight:500;color:#2446D6}
.rj .kom{display:inline-block;max-width:100%;margin:.7mm 1mm .7mm 0}
.rj .o{display:block;margin-top:1mm;font-size:10.5pt;font-weight:500}
.rj .graf{margin-top:1.5mm}
.savjet{margin-top:5mm;padding:3mm 4.5mm;background:#FFE45E;border-radius:1.2mm 3.2mm 1.6mm 3.6mm;font-size:10.5pt;transform:rotate(-.4deg)}
"""

KW, KH = 185, 170
MREZA = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="k" fill="none" stroke="#B9C6DC" stroke-width=".18">'
         + "".join(f'<path d="M{x} 0V{KH}"/>' for x in range(5, KW, 5)) + "".join(f'<path d="M0 {y}H{KW}"/>' for y in range(5, KH, 5)) + "</g></defs></svg>")
def kocke(v=None):
    """Kockice 5 mm kao prave crte (vektor); v = najmanja visina u milimetrima (RASTEGNI je poveća ako na stranici ima mjesta)."""
    stil = f' style="min-height:{v}mm"' if v else ' style="min-height:9mm"'
    return f'<div class="kocke"{stil}><svg width="{KW}mm" height="{KH}mm" viewBox="0 0 {KW} {KH}" aria-hidden="true"><use href="#k"/></svg></div>'

def lanac(s):
    """Rješenje se smije prelomiti samo ispred znaka =; napomene (small) teku kao običan tekst."""
    out = []
    for red in s.split("<br>"):
        if "<svg" in red: out.append(red); continue
        h = ""
        for d in re.split(r"(<small>.*?</small>)", red):
            if d.startswith("<small>"): h += d + " "; continue
            for i, x in enumerate(d.split(" = ")):
                if x.strip(): h += f'<span class="kom">{"= " if i else ""}{x.strip()}</span> '
        out.append(h)
    return "<br>".join(out)

def zadatak(i, t, sek):
    v, vis = t.get("vrsta", "r"), sek["vis"]
    if v == "t":
        odg = '<div class="odg">Odgovor:<span class="pr"></span></div>'
        if "dijelovi" in t: odg = '<div class="odg">Popust:<span class="pr"></span>Nova cijena:<span class="pr"></span></div>'
        if t.get("bez_odg"): odg = '<div class="odg">Jesu li recipročni? Zaokruži: &nbsp; JESU &nbsp; / &nbsp; NISU</div>'
        return f'<div class="zad t"><div class="gore"><span class="br">{i}.</span><span>{t["q"]}</span></div>{kocke(vis)}{odg}</div>'
    if v == "c":
        desno = kocke() if t.get("crtanje") else pod(*t["pot"]).replace("@@KOCKE@@", kocke())
        return (f'<div class="zad c"><div class="gore"><span class="br">{i}.</span><span>{t["q"]}</span></div>'
                f'<div class="dva" style="min-height:{vis}mm"><div class="lijevo">{t["prilog"]}</div><div class="desno">{desno}</div></div></div>')
    return f'<div class="zad">{kocke(vis)}<div class="gore"><span class="br">{i}.</span><span class="tx">{izraz(t)}</span></div></div>'

def sekcija(sek, br):
    zad, stup = sek["zad"], sek.get("stupaca", 1 if sek["zad"][0].get("vrsta") in ("t", "c") else 2)
    h = ""
    if sek.get("nm"): h += f'<h2><b>{sek["oz"]}</b>{sek["nm"]}' + (f' <small>{sek["nap"]}</small>' if sek.get("nap") else "") + "</h2>"
    for r in range(0, len(zad), stup):
        red = [zadatak(br + r + j, t, sek) for j, t in enumerate(zad[r:r + stup])]
        if len(red) < stup: red.append('<div class="zad prazan"></div>')
        h += f'<div class="red" data-vis="{sek["vis"]}">' + "".join(red) + "</div>"
    return h

def rjesenje(i, t):
    return f'<div class="rj"><span class="br">{i}.</span><span class="s">{lanac(t["s"])}' + (f'<span class="o">Odgovor: {t["odg"]}</span>' if "odg" in t else "") + "</span></div>"

def html(l, pisma, dijelova_rjesenja=1):
    svi, uk, n = l["svi"], len(l["stranice"]) + dijelova_rjesenja, 0
    def noga(s): return f'<div class="noga"><span>{IME} · {l["cjelina"]}</span><span>stranica {fr(s, uk)}</span></div>'
    desno1, desno2 = 'Ime:<span class="pr"></span>Datum:<span class="pr kr"></span>', 'Ime:<span class="pr"></span>'
    out = f'<!DOCTYPE html><html lang="hr"><head><meta charset="utf-8"><title>{l["naslov"]} – {IME}</title><style>{pisma}{CSS}</style></head><body>{MREZA}'
    for si, st in enumerate(l["stranice"], 1):
        out += f'<section class="str"><header><h1><span>{l["naslov"]}</span></h1><div class="ime">{desno1 if si == 1 else desno2}</div></header>'
        if si == 1: out += f'<p class="uvod">{l["uvod"]}</p>'
        out += '<div class="tijelo">'
        for sek in st:
            out += sekcija(sek, n + 1); n += len(sek["zad"])
        out += "</div>"
        if si == len(l["stranice"]):
            tocno = f'{"Bodovi" if l.get("ispit") else "Točno"}: {fr("&nbsp;&nbsp;&nbsp;&nbsp;", len(svi))}'
            lijevo = f'U jednom zadatku na ovom listiću rezultat je {fr(6, 7)}. U kojem? <span class="pr"></span>' if l["sest7"] else ("Svaki točno riješen zadatak nosi 1 bod." if l.get("ispit") else "Provjeri svaki odgovor: ima li smisla?")
            out += f'<div class="dolje"><span>{lijevo}</span><span>{tocno}</span></div>'
        out += noga(si) + "</section>"
    # rješenja: podijeljena na dijelove podjednake duljine
    tezina = [1 + t["s"].count("<br>") + (1 if "odg" in t else 0) + (6 if "<svg" in t["s"] else 0) for t in svi]
    granica, dio, skupine, zbroj = sum(tezina) / dijelova_rjesenja, [], [], 0
    for i, t in enumerate(svi, 1):
        dio.append((i, t)); zbroj += tezina[i - 1]
        if zbroj >= granica * (len(skupine) + 1) - 1e-9 and len(skupine) < dijelova_rjesenja - 1: skupine.append(dio); dio = []
    skupine.append(dio)
    for di, sk in enumerate(skupine):
        out += f'<section class="str rjs"><header><h1><span>Rješenja</span></h1><div class="ime">{l["naslov"]}</div></header><div class="rje">' + "".join(rjesenje(i, t) for i, t in sk) + "</div>"
        if di == len(skupine) - 1:
            s = "Za provjeru: usporedi korake, ne samo rezultat. Rezultat koji nije skraćen do kraja računski je točan, ali ga treba skratiti."
            if l["sest7"]: s += f" Skriveni {fr(6, 7)} je u zadatku {next(i for i, t in enumerate(svi, 1) if t.get('a') == [6, 7])}."
            if l.get("ispit"): s = "Bodovanje: 1 bod za svaki zadatak s točnim i skraćenim rezultatom. Zadatak s popustom nosi bod samo ako su točni i popust i nova cijena. Gdje je bod izgubljen, vrati se na tu lekciju."
            out += f'<p class="savjet">{s}</p>'
        out += noga(len(l["stranice"]) + di + 1) + "</section>"
    return re.sub(r"(\d) (%|€)", r"\1&nbsp;\2", out + "</body></html>")

# slobodno mjesto na stranici dijeli se na kockice (najviše do 1,5 zadane visine), da listić ne završi na pola stranice
RASTEGNI = """(function(){var MM=96/25.4;[].forEach.call(document.querySelectorAll('.str'),function(s){var t=s.querySelector('.tijelo');if(!t)return;
  var redovi=[].filter.call(t.children,function(e){return e.classList.contains('red')}),zauzeto=0,uk=0;
  [].forEach.call(t.children,function(e){var c=getComputedStyle(e);zauzeto+=e.getBoundingClientRect().height+parseFloat(c.marginTop)+parseFloat(c.marginBottom)});
  var slobodno=(t.clientHeight-zauzeto)/MM-1;if(slobodno<=0)return;
  redovi.forEach(function(r){uk+=+r.dataset.vis});
  redovi.forEach(function(r){var vis=+r.dataset.vis,v=(vis+Math.min(slobodno*vis/uk,vis*.5)).toFixed(2)+'mm',d=r.querySelector('.dva');
    if(d)d.style.minHeight=v;else [].forEach.call(r.querySelectorAll('.kocke'),function(k){k.style.minHeight=v})})})})()"""
PRELIJEVA = """[].map.call(document.querySelectorAll('.str'),function(s){var t=s.querySelector('.tijelo'),r=s.querySelector('.rje'),d=s.querySelector('.savjet')||r,n=s.querySelector('.noga'),h=s.querySelector('header'),desno=h.getBoundingClientRect().right+1;
  var siroko=[].some.call(s.querySelectorAll('header *,.tijelo *,.rje *,.dolje,.savjet'),function(e){return !e.closest('.kocke')&&e.getBoundingClientRect().right>desno});
  return siroko||s.scrollHeight>s.clientHeight+1||s.scrollWidth>s.clientWidth+1||(t?t.scrollHeight>t.clientHeight+1:false)||(r?d.getBoundingClientRect().bottom>n.getBoundingClientRect().top-4:false)})"""
from playwright.sync_api import sync_playwright
OUT.mkdir(exist_ok=True)
tmp = pathlib.Path(tempfile.mkdtemp(prefix="listici-"))
try:
    pisma = staticna_pisma(tmp)
    with sync_playwright() as p:
        b = p.chromium.launch(); page = b.new_page()
        for l in L:
            for dijelova in (1, 2, 3):
                (tmp / "l.html").write_text(html(l, pisma, dijelova), encoding="utf-8")
                if "--html" in sys.argv: shutil.copy(tmp / "l.html", f"/tmp/listic-{l['dat']}-{dijelova}.html")
                page.goto((tmp / "l.html").as_uri()); page.evaluate("document.fonts.ready"); page.wait_for_timeout(250)
                page.evaluate(RASTEGNI); prelijeva = page.evaluate(PRELIJEVA)
                zadaci = prelijeva[:len(l["stranice"])]
                if any(zadaci): sys.exit(f"{l['dat']}: zadaci ne stanu na stranicu {zadaci}")
                uske = page.evaluate("[].filter.call(document.querySelectorAll('.zad .gore'),function(g){return g.scrollWidth>g.clientWidth+1}).length")
                if uske: sys.exit(f"{l['dat']}: {uske} zadataka ne stane u širinu kockica")
                if not any(prelijeva): break
            else: sys.exit(f"{l['dat']}: rješenja ne stanu ni na 3 stranice")
            dat = OUT / f"{l['dat']}.pdf"
            page.pdf(path=str(dat), format="A4", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
            print(f"  {dat.name}: {len(l['stranice']) + dijelova} stranice, {len(l['svi'])} zadataka, {dat.stat().st_size // 1024} KB")
        b.close()
finally:
    if "--html" not in sys.argv: shutil.rmtree(tmp, ignore_errors=True)
