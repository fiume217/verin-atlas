#!/usr/bin/env python3
"""Prihvatni test za probu 2.0 prema izvor/spec.json (Python + Playwright).

    python3 test_proba.py [korijen repozitorija]

Pokreće lokalni poslužitelj nad repozitorijem, otvara matematika-proba/ u Chromiumu i provjerava svaku stavku
specifikacije (redni broj provjere = redni broj stavke u must_have). YouTube se u testu ne učitava.
"""
import functools, http.server, json, pathlib, shutil, subprocess, sys, tempfile, threading
from fractions import Fraction as F
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parents[1]
SPEC = json.loads((HERE / "spec.json").read_text(encoding="utf-8"))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_address[1]}/matematika-proba/"

RES = {}; GRESKE = []
def check(no, ok, ev=""):
    RES.setdefault(no, []).append((bool(ok), ev))

JS_OK = """k=>{var m=/^(.+)-(\\d+)$/.exec(k),c=null;SADRZAJ.cjeline.forEach(function(x){(x.lekcije||[]).forEach(function(l){if(l.id===m[1])c=l.kartice[+m[2]]})});return c.op.findIndex(function(o){return o.ok})}"""
JS_UPIS = "document.querySelectorAll('input,textarea,select,[contenteditable]').length"
JS_SIRINA = """()=>{var s=document.getElementById('sadrzaj'),g=document.getElementById('glavni'),r=g?g.getBoundingClientRect():null;
  return {doc:document.documentElement.scrollWidth-window.innerWidth,sad:s?s.scrollWidth-s.clientWidth:0,
          gumb:r?(r.top>=0&&r.left>=0&&r.bottom<=window.innerHeight+0.5&&r.right<=window.innerWidth+0.5&&r.height>=40):true}}"""

def novi(b, vp=(800, 1280)):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=True, service_workers="block")
    ctx.route("**/*youtube*/**", lambda r: r.abort())
    page = ctx.new_page()
    page.on("console", lambda m: GRESKE.append(m.text) if m.type == "error" and "youtube" not in m.text.lower() and "ERR_FAILED" not in m.text else None)
    page.on("pageerror", lambda e: GRESKE.append(str(e)))
    return ctx, page
def otvori(page, dodatak=""):
    page.goto(URL + dodatak); page.wait_for_selector("#sadrzaj")
def vrsta(page): return page.get_attribute(".lekcija", "data-vrsta")
def kljuc(page): return page.get_attribute(".lekcija", "data-kljuc")
def gumb(page): return page.inner_text("#glavni").strip()
def glavni(page): page.click("#glavni")
def odgovori(page, tocno=True):
    i = page.evaluate(JS_OK, kljuc(page)); n = page.locator(".op").count()
    page.click(f'.op[data-i="{i if tocno else (i + 1) % n}"]')
def na_put(page):
    if page.query_selector('[data-akc="izlaz"]'): page.click('[data-akc="izlaz"]')
    page.wait_for_selector(".cjeline")
def prodji(page, krivo=(), ti="isto", sest7=True, na_kartici=None):
    """Prođe otvorenu lekciju do kartice „kraj”. krivo: ključevi pitanja na koja prvi put odgovara pogrešno."""
    put = []; pogrijeseno = set()
    for _ in range(400):
        v, k = vrsta(page), kljuc(page)
        if na_kartici: na_kartici(page, v, k)
        if v == "kraj": return put
        put.append((v, k))
        if v == "pitanje":
            if page.query_selector(".op:not([disabled])"):
                if k in krivo and k not in pogrijeseno: pogrijeseno.add(k); odgovori(page, False)
                else: odgovori(page, True)
                if na_kartici: na_kartici(page, v, k)
        elif v == "ti":
            if gumb(page) == "Dalje" and page.is_disabled("#glavni"):
                if sest7 and page.query_selector(".s67:not(.nadjen)"): page.click(".s67")
                if ti == "nije" and page.query_selector("h1").inner_text() != "Još jedan par": page.click('[data-akc="ti-nije"]')
                else: page.click('[data-akc="ti-isto"]')
                if na_kartici: na_kartici(page, v, k)
                continue
        glavni(page)
    raise RuntimeError("lekcija nema kraja")
def otvori_lekciju(page, lid):
    page.click(f'[data-lek="{lid}"]'); page.wait_for_selector(".lekcija")
def do_vrste(page, v):
    """U otvorenoj lekciji dođi do prve kartice zadane vrste (točnim odgovorima)."""
    for _ in range(200):
        if vrsta(page) == v: return
        if vrsta(page) == "pitanje" and page.query_selector(".op:not([disabled])"): odgovori(page)
        if vrsta(page) == "ti" and page.query_selector('[data-akc="ti-isto"]'): page.click('[data-akc="ti-isto"]'); continue
        glavni(page)
    raise RuntimeError("nema kartice " + v)

NAZIVI = ["Zbrajanje i oduzimanje", "Množenje", "Kvadrati", "Recipročni brojevi", "Dijeljenje", "Dvojni razlomci", "Algebarski izrazi", "Postotak", "Stupčasti dijagram", "Priprema za ispit"]

with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- glavni prolaz (tablet uspravno) ----------
    ctx, page = novi(b); otvori(page)
    upis = [page.evaluate(JS_UPIS)]
    # 1 sadržaj
    imena = [x.inner_text() for x in page.query_selector_all(".cj .ime")]
    dostupne = [x.get_attribute("data-lek") for x in page.query_selector_all(".lk:not([disabled])")]
    check(1, imena == NAZIVI, f"{len(imena)} redaka")
    check(1, dostupne == ["Pz"], f"dostupno: {dostupne}")
    check(1, page.locator(".cj.usk").count() == 8 and all("stiže" in x.inner_text() for x in page.query_selector_all(".cj.usk")), "8 cjelina „stiže”")
    check(1, page.locator('.lk[disabled]').count() == 3, "3 lekcije Množenja zaključane")
    # 10, 11 na početku
    check(11, page.locator(".zagr").count() == 0, "nema zagrijavanja na početku")
    page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn")
    check(10, page.locator(".prazno").count() == 1 and page.locator(".sal").count() == 0, "šalabahter prazan"); upis.append(page.evaluate(JS_UPIS))
    page.click('[data-h="put"]'); page.wait_for_selector(".cjeline")
    # 3 izravna adresa zaključane lekcije
    page.goto(URL + "#l=Lm3"); page.wait_for_timeout(200)
    check(3, page.locator(".cjeline").count() == 1 and page.locator(".lekcija").count() == 0 and page.evaluate("location.hash") == "#put", "izravna adresa Lm3 vraća na sadržaj")
    # 2 ulazna provjera
    otvori_lekciju(page, "Pz")
    put = prodji(page, na_kartici=lambda pg, v, k: upis.append(pg.evaluate(JS_UPIS)))
    check(2, [v for v, _ in put] == ["tekst", "pitanje", "pitanje", "pitanje"], "tekst i 3 pitanja")
    check(2, gumb(page) == "Na množenje", "gumb vodi na množenje")
    na_put(page)
    check(2, page.is_enabled('[data-lek="Lm1"]') and page.is_disabled('[data-lek="Lm2"]') and page.is_disabled('[data-lek="Lm3"]'), "Lm1 otključana, Lm2 i Lm3 nisu")
    check(11, page.locator(".zagr").count() == 1, "zagrijavanje se pojavi nakon prve gotove lekcije")

    # 5 riješeni primjer
    otvori_lekciju(page, "Lm1"); do_vrste(page, "primjer")
    n = page.evaluate("""k=>{var m=/^(.+)-(\\d+)$/.exec(k),c;SADRZAJ.cjeline.forEach(function(x){(x.lekcije||[]).forEach(function(l){if(l.id===m[1])c=l.kartice[+m[2]]})});return c.k.length}""", kljuc(page))
    ok5 = page.locator(".korak").count() == 0 and gumb(page) == "Prvi korak"
    for i in range(1, n + 1):
        glavni(page)
        ok5 = ok5 and page.locator(".korak").count() == i and page.locator(".korak .zasto").count() == i and gumb(page) == ("Dalje" if i == n else "Sljedeći korak")
    check(5, ok5, f"{n} koraka, svaki dodir otkrije jedan, svaki ima „zašto”")
    # 13 cringe
    page.click(".cringe"); a1 = page.get_attribute(".cringe", "aria-pressed"); page.click(".cringe"); a2 = page.get_attribute(".cringe", "aria-pressed"); page.click(".cringe")
    oznacena = kljuc(page)
    check(13, a1 == "true" and a2 == "false" and page.get_attribute(".cringe", "aria-pressed") == "true", "cringe se uključuje i isključuje")
    # 6 sad ti (i 12: 6/7)
    do_vrste(page, "ti")
    ok6 = page.locator(".korak").count() == 0 and gumb(page) == "Usporedi"
    check(12, page.locator(".s67").count() == 0, "6/7 se ne vidi prije usporedbe")
    while not (gumb(page) == "Dalje" and page.is_disabled("#glavni")): glavni(page)
    ok6 = ok6 and page.locator('[data-akc="ti-isto"]').count() == 1 and page.locator('[data-akc="ti-nije"]').count() == 1
    check(12, page.locator(".s67").count() == 1 and page.locator(".s67.nadjen").count() == 0, "u „Sad ti” jedan 6/7 za dodir")
    page.click(".s67"); page.wait_for_timeout(100)
    check(12, page.locator(".s67.nadjen").count() == 1 and page.locator(".let67").count() == 1, "dodir ga označi kao nađen")
    page.click('[data-akc="ti-nije"]')
    ok6 = ok6 and page.query_selector("h1").inner_text() == "Još jedan par" and page.locator(".korak").count() == 0 and gumb(page) == "Usporedi"
    while not (gumb(page) == "Dalje" and page.is_disabled("#glavni")): glavni(page)
    page.click('[data-akc="ti-isto"]')
    ok6 = ok6 and page.is_enabled("#glavni")
    check(6, ok6, "papir pa usporedba; „Nije isto” daje drugi par; bez izbora nema „Dalje”")
    # 7 pitanja: prvo pitanje pogrešno
    do_vrste(page, "pitanje"); prvo = kljuc(page); seg0 = page.locator(".traka i").count()
    odgovori(page, False)
    ok7 = page.locator(".povrat.ne").count() == 1 and "još jednom" in page.inner_text(".opet") and page.locator(".traka i").count() == seg0 + 1
    put = prodji(page)
    ok7 = ok7 and [k for v, k in put if v == "pitanje"].count(prvo) == 2
    izprve = page.inner_text(".velr").split()
    check(7, ok7 and izprve == ["2", "3"], f"pogrešno pitanje se vratilo; iz prve {'/'.join(izprve)}")
    check(2, gumb(page) == "Sljedeća lekcija", "na kraju lekcije gumb vodi na sljedeću")
    na_put(page)
    check(3, page.is_enabled('[data-lek="Lm2"]') and page.is_disabled('[data-lek="Lm3"]'), "nakon Lm1 otključana Lm2, Lm3 nije")
    check(12, "Nađeno: 1 od 3" in page.inner_text(".skup"), "brojač 1 od 3")
    # 9 pamćenje
    page.reload(); page.wait_for_selector(".cjeline")
    check(9, page.locator('.lk.got[data-lek="Lm1"]').count() == 1 and page.is_enabled('[data-lek="Lm2"]') and "iz prve" in page.inner_text('[data-lek="Lm1"]'), "nakon ponovnog učitavanja Lm1 je gotova, Lm2 otključana")
    # 10 šalabahter nakon jedne lekcije
    page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn")
    check(10, page.locator(".sal").count() == 1 and page.locator(".sal .pravilo").count() == 1 and page.locator(".sal .zamka").count() == 1, "jedno pravilo i jedna zamka nakon Lm1")
    page.click('[data-h="put"]'); page.wait_for_selector(".cjeline")
    # 11 zagrijavanje
    page.click(".zagr"); page.wait_for_selector(".lekcija")
    seg = page.locator(".traka i").count(); put = prodji(page)
    check(11, seg == 3 and [v for v, _ in put] == ["pitanje"] * 3, "zagrijavanje ima točno 3 pitanja")
    na_put(page)
    check(11, "danas riješeno" in page.inner_text(".zagr"), "pamti da je danas riješeno")
    # ostale lekcije
    for lid in ("Lm2", "Lm3"):
        otvori_lekciju(page, lid); prodji(page, na_kartici=lambda pg, v, k: upis.append(pg.evaluate(JS_UPIS)))
        if lid == "Lm3":
            check(15, page.get_attribute("a.veza", "href") == "listici/mnozenje.pdf" and gumb(page) == "Natrag na sadržaj", "kraj cjeline nudi listić")
        na_put(page)
    check(12, "Nađeno: 3 od 3" in page.inner_text(".skup"), "brojač 3 od 3")
    check(1, page.locator(".cj.got").count() == 2, "dvije cjeline gotove")
    page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn")
    check(10, page.locator(".sal").count() == 3 and page.locator(".sal .zamka").count() == 3, "tri pravila i tri zamke nakon cijele cjeline")
    page.click('[data-h="put"]'); page.wait_for_selector(".cjeline")
    # 15 poveznica na listić
    veza = page.get_attribute("a.dod", "href"); r = ctx.request.get(URL + veza)
    check(15, veza == "listici/mnozenje.pdf" and r.status == 200 and r.body()[:5] == b"%PDF-", "poveznica vodi na PDF")
    # 16 video
    check(16, page.locator("iframe").count() == 0 and "youtube" not in page.content().lower().replace("youtube-nocookie.com/embed/'+v.yt", "").replace("youtube.com/watch?v='+v.yt", "").replace("youtubeu", ""), "prije dodira nema YouTubea na stranici")
    page.click('[data-akc="video"]'); page.wait_for_selector("#video")
    src = page.get_attribute("#video iframe", "src"); href = page.get_attribute("#video a", "href")
    check(16, src.startswith("https://www.youtube-nocookie.com/embed/js4hlypLtFc") and href == "https://www.youtube.com/watch?v=js4hlypLtFc", "player i poveznica na YouTube")
    page.click('[data-akc="video-zatvori"]')
    check(16, page.locator("iframe").count() == 0, "zatvaranje ukloni player")
    # 14 roditeljski način: dugi pritisak
    v = page.locator("#verzija"); v.scroll_into_view_if_needed(); v.dispatch_event("pointerdown"); page.wait_for_timeout(1350); page.locator("#verzija").dispatch_event("pointerup")
    check(14, "Roditeljski način" in page.inner_text("#verzija") and page.locator('[data-h="roditelj"]').count() == 1, "dugi pritisak na verziju uključi roditeljski način")
    page.click('[data-h="roditelj"]'); page.wait_for_selector(".rt"); upis.append(page.evaluate(JS_UPIS))
    tekst = page.inner_text("#sadrzaj")
    check(14, page.locator(".rt tr").count() == 5 and "isto tek na drugom paru" in tekst and "isto iz prve" in tekst, "pregled: 4 lekcije, „sad ti” po lekciji")
    check(13, page.locator(".crl li").count() == 1 and "Puta razlomak" in page.inner_text(".crl"), f"označena kartica {oznacena} je u pregledu")
    page.click("#reset"); s1 = page.evaluate("JSON.parse(localStorage.getItem('verina-matematika-proba-v1')).lek.Lm1.gotovo")
    page.click("#reset"); page.wait_for_timeout(100); s2 = page.evaluate("Object.keys(JSON.parse(localStorage.getItem('verina-matematika-proba-v1')).lek).length")
    check(14, s1 == 1 and s2 == 0, "„Poništi napredak” briše tek na drugi dodir")
    page.click('[data-akc="rod-izlaz"]'); page.wait_for_selector(".cjeline")
    check(14, [x.get_attribute("data-lek") for x in page.query_selector_all(".lk:not([disabled])")] == ["Pz"], "izlaz iz roditeljskog načina opet zaključa")
    ctx.close()
    # 14 adresa ?roditelj=1
    ctx, page = novi(b); otvori(page, "?roditelj=1")
    check(14, page.locator(".lk:not([disabled])").count() == 4 and page.locator("a.dod").count() == 1, "?roditelj=1 otključa sve lekcije i pokaže listić")
    ctx.close()
    check(8, max(upis) == 0, f"0 polja za upis na {len(upis)} pregledanih zaslona")

    # ---------- 18 veličine zaslona ----------
    for vp in ((800, 1280), (1280, 800), (360, 740)):
        ctx, page = novi(b, vp); otvori(page, "?roditelj=1")
        los = []; br = [0]
        def mjeri(pg, v="", k=""):
            br[0] += 1; pg.wait_for_timeout(30); m = pg.evaluate(JS_SIRINA)
            if m["doc"] > 0 or m["sad"] > 1 or not m["gumb"]: los.append((v, k, m))
        mjeri(page, "put")
        for lid in ("Pz", "Lm1", "Lm2", "Lm3"):
            otvori_lekciju(page, lid); prodji(page, ti="nije", na_kartici=mjeri); mjeri(page, "kraj", lid); na_put(page)
        page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn"); mjeri(page, "salabahter")
        page.goto(URL + "#roditelj"); page.wait_for_selector(".rt"); mjeri(page, "roditelj")
        check(18, not los, f"{vp[0]}×{vp[1]}: {br[0]} zaslona" + (f", problem: {los[:2]}" if los else " bez vodoravnog klizanja, gumb vidljiv"))
        ctx.close()
    # pismo se učitalo i ima naša slova
    ctx, page = novi(b); otvori(page); page.evaluate("document.fonts.ready")
    check(18, page.evaluate("document.fonts.check('700 20px \"Shantell Sans\"','čćđšž ČĆĐŠŽ')"), "pismo učitano, ima č ć đ š ž")
    ctx.close()
    b.close()

# ---------- 4, 17 sadržaj i račun ----------
pr = subprocess.run([sys.executable, str(HERE / "provjera.py")], capture_output=True, text=True)
check(4, pr.returncode == 0, pr.stdout.strip().splitlines()[0] if pr.stdout else pr.stderr[:100])
check(17, pr.returncode == 0, "provjera.py prolazi")
MUT = [("{1/6} · {7/2} = [[{7/12}]]", "{1/6} · {7/2} = [[{7/13}]]", "kriv rezultat u koraku"),
       ("{m:'{5>1/6} · {7/10>2}',z:", "{m:'{5>1/6} · {7/10>5}',z:", "krivo kraćenje"),
       ("'F(1,2)*F(3,4)==F(3,8)'", "'F(1,2)*F(3,4)==F(3,7)'", "netočna tvrdnja uz pitanje"),
       ("{3/1} · {2/7} = {6/7}!", "{3/1} · {2/7} = {6/7}", "nedostaje skriveni 6/7"),
       ("objm:'{2/3} · {4/5} = {8/15}'", "objm:'{2/3} · {4/5} = {6/8}'", "krivo objašnjenje"),
       ("{oz:'b',z:'{8/9} · {3/4}',", "{oz:'b',z:'{8/9} · {3/5}',", "zadatak i rješenje se ne slažu")]
src = (HERE / "sadrzaj.js").read_text(encoding="utf-8"); uhvaceno = 0
with tempfile.TemporaryDirectory() as td:
    for a, bb, opis in MUT:
        if src.count(a) != 1: check(17, False, f"mutacija „{opis}” se ne može primijeniti"); continue
        f = pathlib.Path(td) / "sadrzaj.js"; f.write_text(src.replace(a, bb), encoding="utf-8")
        if subprocess.run([sys.executable, str(HERE / "provjera.py"), str(f)], capture_output=True, text=True).returncode != 0: uhvaceno += 1
        else: check(17, False, f"provjera NIJE uhvatila: {opis}")
check(17, uhvaceno == len(MUT), f"provjera hvata {uhvaceno} od {len(MUT)} namjerno pokvarenih mjesta")

# ---------- 15 listić ----------
from pypdf import PdfReader
pdf = HERE.parent / "listici" / "mnozenje.pdf"; rd = PdfReader(str(pdf))
L = json.loads((HERE / "listic-mnozenje.json").read_text(encoding="utf-8"))
ok = all(eval(z["izraz"], {"__builtins__": {}}, {"F": F}) == F(*z["rezultat"]) for z in L["zadaci"])
check(15, len(rd.pages) == 3 and all(abs(float(pg.mediabox.width) - 595.3) < 1 and abs(float(pg.mediabox.height) - 841.9) < 1.5 for pg in rd.pages), f"PDF ima {len(rd.pages)} stranice A4")
check(15, len(L["zadaci"]) == 13 and ok and sum(1 for z in L["zadaci"] if z["rezultat"] == [6, 7]) == 1, "13 zadataka, svi rezultati ponovno izračunati, jedan je 6/7")
t3 = rd.pages[2].extract_text()
check(15, "Rje" in t3 and "Odgovor" in t3 and "Odgovor" in rd.pages[1].extract_text(), "rješenja su na zasebnoj, trećoj stranici")

# ---------- 19 ništa izvan mape ----------
st = subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain", "--untracked-files=all"], capture_output=True, text=True).stdout.splitlines()
izvan = [x for x in st if not x[3:].startswith("matematika-proba/")]
df = subprocess.run(["git", "-C", str(ROOT), "diff", "--stat", "HEAD", "--", ".", ":!matematika-proba"], capture_output=True, text=True).stdout.strip()
check(19, not izvan and not df, "promjene samo u matematika-proba/" if not izvan and not df else f"izvan mape: {izvan[:3]} {df[:80]}")
# ---------- 20 konzola ----------
check(20, not GRESKE, "bez grešaka u konzoli" if not GRESKE else f"{len(GRESKE)}: {GRESKE[:2]}")

# ---------- ispis ----------
pali = 0
for i, st in enumerate(SPEC["must_have"], 1):
    r = RES.get(i, [])
    ok = bool(r) and all(x for x, _ in r); pali += not ok
    print(("PASS" if ok else "FAIL"), f"{i:>2}", st["item"])
    for x, ev in r: print("       ", "✓" if x else "✗", ev)
print(f"\n{len(SPEC['must_have']) - pali} od {len(SPEC['must_have'])} stavki prolazi.")
sys.exit(1 if pali else 0)
