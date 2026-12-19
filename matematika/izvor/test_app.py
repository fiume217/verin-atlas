#!/usr/bin/env python3
"""Prihvatni test za 6/7 razlomci prema izvor/spec.json (Python + Playwright).

    python3 test_app.py [korijen repozitorija] [početni commit]

Pokreće lokalni poslužitelj nad repozitorijem, otvara matematika/ u Chromiumu i provjerava svaku stavku
specifikacije (redni broj provjere = redni broj stavke u must_have). YouTube se u testu ne učitava.
"""
import functools, http.server, json, pathlib, re, subprocess, sys, tempfile, threading
from fractions import Fraction as F
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
APP = HERE.parent
ROOT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parents[1]
OSNOVA = sys.argv[2] if len(sys.argv) > 2 else "48efeec"   # stanje repozitorija prije zamjene verzije 1.0
SPEC = json.loads((HERE / "spec.json").read_text(encoding="utf-8"))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BAZA = f"http://127.0.0.1:{srv.server_address[1]}/"
URL = BAZA + "matematika/"

RES = {}; GRESKE = []
def check(no, ok, ev=""):
    RES.setdefault(no, []).append((bool(ok), ev))

JS_KARTICA = """k=>{var m=/^(.+)-(\\d+)$/.exec(k),c=null;SADRZAJ.cjeline.forEach(function(x){x.lekcije.forEach(function(l){if(l.id===m[1])c=l.kartice[+m[2]]})});return c}"""
JS_UPIS = "document.querySelectorAll('input,textarea,select,[contenteditable]').length"
JS_SIRINA = """()=>{var s=document.getElementById('sadrzaj'),g=document.getElementById('glavni'),r=g?g.getBoundingClientRect():null;
  return {doc:document.documentElement.scrollWidth-window.innerWidth,sad:s?s.scrollWidth-s.clientWidth:0,
          gumb:r?(r.top>=0&&r.left>=0&&r.bottom<=window.innerHeight+0.5&&r.right<=window.innerWidth+0.5&&r.height>=40):true}}"""
JS_POMOC = """()=>{var p=document.querySelector('.plist'),d=document.querySelector('.duh'),b=document.getElementById('pomda'),r=p.getBoundingClientRect(),rd=d.getBoundingClientRect(),rb=b.getBoundingClientRect();
  return r.left>=0&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5&&rd.top>=0&&rd.height>40&&rb.top>=r.top&&rb.bottom<=innerHeight+0.5&&rb.height>=36&&p.scrollWidth<=p.clientWidth+1}"""

def novi(b, vp=(800, 1280), sw="block"):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=True, service_workers=sw, reduced_motion="reduce")
    ctx.route("**/*youtube*/**", lambda r: r.abort())
    page = ctx.new_page()
    page.on("console", lambda m: GRESKE.append(m.text) if m.type == "error" and "youtube" not in m.text.lower() and "ERR_FAILED" not in m.text and "ERR_INTERNET_DISCONNECTED" not in m.text else None)
    page.on("pageerror", lambda e: GRESKE.append(str(e)))
    return ctx, page
def otvori(page, dodatak=""):
    page.goto(URL + dodatak); page.wait_for_selector("#sadrzaj")
def vrsta(page): return page.get_attribute(".lekcija", "data-vrsta")
def kljuc(page): return page.get_attribute(".lekcija", "data-kljuc")
def gumb(page): return page.inner_text("#glavni").strip()
def glavni(page): page.click("#glavni")
def odgovori(page, tocno=True):
    c = page.evaluate(JS_KARTICA, kljuc(page)); i = next(j for j, o in enumerate(c["op"]) if o.get("ok")); n = len(c["op"])
    page.click(f'.opcije .op[data-i="{i if tocno else (i + 1) % n}"]')
def na_put(page):
    if page.query_selector('[data-akc="izlaz"]'): page.click('[data-akc="izlaz"]')
    page.wait_for_selector(".cjeline")
def prodji(page, krivo=(), ti="isto", sest7=True, na_kartici=None):
    """Prođe otvorenu lekciju do kartice „kraj”. krivo: ključevi pitanja na koja prvi put odgovara pogrešno."""
    put = []; pogrijeseno = set()
    for _ in range(600):
        v, k = vrsta(page), kljuc(page)
        if na_kartici: na_kartici(page, v, k)
        if v == "kraj": return put
        if not put or put[-1] != (v, k): put.append((v, k))
        if v == "pitanje":
            if page.query_selector(".opcije .op:not([disabled])"):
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
    page.click(f'.lk[data-lek="{lid}"]'); page.wait_for_selector(".lekcija")
def do_vrste(page, v):
    """U otvorenoj lekciji dođi do prve kartice zadane vrste (točnim odgovorima)."""
    for _ in range(300):
        if vrsta(page) == v: return
        if vrsta(page) == "pitanje" and page.query_selector(".opcije .op:not([disabled])"): odgovori(page)
        if vrsta(page) == "ti" and page.query_selector('[data-akc="ti-isto"]'): page.click('[data-akc="ti-isto"]'); continue
        glavni(page)
    raise RuntimeError("nema kartice " + v)
def dostupne(page): return [x.get_attribute("data-lek") for x in page.query_selector_all(".lk:not([disabled])")]

NAZIVI = ["Zbrajanje i oduzimanje", "Množenje", "Kvadrati", "Recipročni brojevi", "Dijeljenje", "Dvojni razlomci", "Algebarski izrazi", "Postotak", "Stupčasti dijagram", "Priprema za ispit"]

with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- glavni prolaz (tablet uspravno) ----------
    ctx, page = novi(b); otvori(page)
    S = page.evaluate("JSON.parse(JSON.stringify(SADRZAJ,function(k,v){return k==='cj'?undefined:v}))"); RED = [l for c in S["cjeline"] for l in c["lekcije"]]; IDS = [l["id"] for l in RED]
    S67 = [l["id"] for l in RED if "{6/7}!" in json.dumps(l, ensure_ascii=False)]
    upis = [page.evaluate(JS_UPIS)]
    # 1 sadržaj
    imena = [x.inner_text() for x in page.query_selector_all(".cj .ime")]
    check(1, imena == NAZIVI and len(RED) == 18, f"{len(imena)} cjelina, {len(RED)} lekcija")
    check(1, dostupne(page) == ["Lz1"] and page.locator(".cj.otv").count() == 1 and page.locator(".cj.zak").count() == 9, "otvorena je samo lekcija Jednaki nazivnici; 9 cjelina zaključano")
    # 2 naslov
    man = ctx.request.get(URL + "manifest.webmanifest").json(); izvorno = ctx.request.get(URL).text()
    check(2, page.title() == "6/7 razlomci" and page.get_attribute(".naslovnica h1", "aria-label") == "6/7 razlomci" and "razlomci" in page.inner_text(".naslovnica h1"), "naslov stranice i naslov na sadržaju")
    check(2, man["name"] == "6/7 razlomci" and len(man["short_name"]) <= 12, f"manifest: {man['name']}")
    check(2, "Tajna razlomaka" not in izvorno and "Tajna razlomaka" not in page.inner_text("body"), "„Tajna razlomaka” se ne pojavljuje")
    # 4 zbrajanje i oduzimanje kao pune lekcije
    c1 = S["cjeline"][0]
    check(4, [l["nm"] for l in c1["lekcije"]] == ["Jednaki nazivnici", "Različiti nazivnici", "Mješoviti brojevi"], "tri lekcije u cjelini 1")
    check(4, all({"kuka", "primjer", "ti", "pravilo"} <= {k["v"] for k in l["kartice"]} and sum(1 for k in l["kartice"] if k["v"] == "pitanje" and not k.get("pon")) == 3 for l in c1["lekcije"]), "svaka ima kuku, primjer, sad ti, pravilo i 3 pitanja")
    check(4, "Pz" not in IDS and not any(l["nm"].startswith("Ulazna") for l in RED), "ulazne provjere nema")
    # 11, 12 na početku
    check(12, page.locator(".zagr").count() == 0, "nema zagrijavanja na početku")
    page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn")
    check(11, page.locator(".prazno").count() == 1 and page.locator(".sal").count() == 0, "šalabahter prazan"); upis.append(page.evaluate(JS_UPIS))
    page.click('[data-h="put"]'); page.wait_for_selector(".cjeline")
    # 3 izravna adresa zaključane lekcije
    page.goto(URL + "#l=Lm1"); page.wait_for_timeout(200)
    check(3, page.locator(".cjeline").count() == 1 and page.locator(".lekcija").count() == 0 and page.evaluate("location.hash") == "#put", "izravna adresa zaključane lekcije vraća na sadržaj")

    # ---------- prva lekcija, korak po korak ----------
    otvori_lekciju(page, "Lz1")
    # 14, 15 uvodne kartice
    check(15, vrsta(page) == "tekst" and page.locator(".boca").count() == 0, "prva uvodna kartica nema bočicu")
    glavni(page); t2 = page.inner_text(".kartica")
    check(14, "cringe" in t2 and page.locator(".cringe").count() == 1, "druga kartica objašnjava gumb cringe")
    check(15, "bočica" in t2 and "Mrlja" in t2 and page.locator(".boca").count() == 1 and "ne kužim" in page.inner_text(".boca"), "druga kartica objašnjava bočicu „ne kužim”")
    page.click(".boca"); page.wait_for_selector("#pomoc")
    check(15, page.locator("#pomoc .duh svg").count() == 1 and "Mrlja" in page.inner_text(".plist h2") and page.locator(".plist .op").count() == 1 and page.evaluate(JS_POMOC), "probna pomoć: izleti Mrlja, jedan gumb")
    page.click("#pomda")
    check(15, page.locator("#pomoc").count() == 0 and page.evaluate("Object.keys(JSON.parse(localStorage.getItem('verinaMatematika2')||'{}').nk||{}).length") == 0, "probna pomoć se zatvara i ne bilježi")
    # 6 riješeni primjer
    do_vrste(page, "primjer"); primjer = kljuc(page)
    n = len(page.evaluate(JS_KARTICA, primjer)["k"])
    ok6 = page.locator(".korak").count() == 0 and gumb(page) == "Prvi korak"
    for i in range(1, n + 1):
        glavni(page)
        ok6 = ok6 and page.locator(".korak").count() == i and page.locator(".korak .zasto").count() == i and gumb(page) == ("Dalje" if i == n else "Sljedeći korak")
    check(6, ok6, f"{n} koraka, svaki dodir otkrije jedan, svaki ima „zašto”")
    # 14 cringe
    page.click(".cringe"); a1 = page.get_attribute(".cringe", "aria-pressed"); page.click(".cringe"); a2 = page.get_attribute(".cringe", "aria-pressed"); page.click(".cringe")
    check(14, a1 == "true" and a2 == "false" and page.get_attribute(".cringe", "aria-pressed") == "true", "cringe se uključuje i isključuje")
    # 15 ne kužim → još ne kužim
    page.click(".boca"); page.wait_for_selector("#pomoc")
    ok15 = page.inner_text(".plist h2") == "Drugim riječima" and page.locator(".plist .t").count() >= 1 and page.locator('[data-akc="pom-da"]').count() == 1 and page.locator('[data-akc="pom-ne"]').count() == 1
    page.click('[data-akc="pom-ne"]')
    ok15 = ok15 and "označena" in page.inner_text(".plist") and page.locator('.plist [data-akc="video"]').count() == 1
    page.keyboard.press("Escape")
    check(15, ok15 and page.locator("#pomoc").count() == 0, "pomoć drugim riječima; „Još ne kužim” označi karticu i ponudi video; Escape zatvara")
    # 7 sad ti (i 13: 6/7)
    do_vrste(page, "ti")
    ok7 = page.locator(".korak").count() == 0 and gumb(page) == "Usporedi"
    check(13, page.locator(".s67").count() == 0, "6/7 se ne vidi prije usporedbe")
    page.click(".boca"); page.wait_for_selector("#pomoc")
    check(15, page.inner_text(".plist h2") == "Evo traga", "u „Sad ti” pomoć daje trag")
    page.click(".pzastor", position={"x": 5, "y": 5}); check(15, page.locator("#pomoc").count() == 0, "dodir izvan lista zatvara pomoć")
    while not (gumb(page) == "Dalje" and page.is_disabled("#glavni")): glavni(page)
    ok7 = ok7 and page.locator('[data-akc="ti-isto"]').count() == 1 and page.locator('[data-akc="ti-nije"]').count() == 1
    check(13, page.locator(".s67").count() == 1 and page.locator(".s67.nadjen").count() == 0, "u „Sad ti” jedan 6/7 za dodir")
    page.click(".s67"); page.wait_for_timeout(100)
    check(13, page.locator(".s67.nadjen").count() == 1 and page.locator(".let67").count() == 1, "dodir ga označi kao nađen")
    page.click('[data-akc="ti-nije"]')
    ok7 = ok7 and page.query_selector("h1").inner_text() == "Još jedan par" and page.locator(".korak").count() == 0 and gumb(page) == "Usporedi"
    while not (gumb(page) == "Dalje" and page.is_disabled("#glavni")): glavni(page)
    page.click('[data-akc="ti-isto"]')
    ok7 = ok7 and page.is_enabled("#glavni")
    check(7, ok7, "papir pa usporedba; „Nije isto” daje drugi par; bez izbora nema „Dalje”")
    # 15 ne kužim → sad kužim (na pravilu)
    do_vrste(page, "pravilo"); pravilo = kljuc(page)
    page.click(".boca"); page.wait_for_selector("#pomoc"); page.click('[data-akc="pom-da"]')
    # 8 pitanja: prvo pitanje pogrešno
    do_vrste(page, "pitanje"); prvo = kljuc(page); seg0 = page.locator(".traka i").count()
    odgovori(page, False)
    ok8 = page.locator(".povrat.ne").count() == 1 and "još jednom" in page.inner_text(".opet") and page.locator(".traka i").count() == seg0 + 1
    put = prodji(page)
    ok8 = ok8 and [k for v, k in put if v == "pitanje"].count(prvo) == 2 and put[-1][1] == prvo
    izprve = page.inner_text(".velr").split()
    check(8, ok8 and izprve == ["2", "3"], f"pogrešno pitanje se vratilo na kraju; iz prve {'/'.join(izprve)}")
    check(3, gumb(page) == "Sljedeća lekcija", "na kraju lekcije gumb vodi na sljedeću")
    na_put(page)
    check(3, dostupne(page) == ["Lz1", "Lz2"], "nakon prve lekcije otključana je druga, treća nije")
    check(13, f"Nađeno: 1 od {len(S67)}" in page.inner_text(".skup") and len(S67) == 15, f"brojač 1 od {len(S67)}")
    check(12, page.locator(".zagr").count() == 1, "zagrijavanje se pojavi nakon prve gotove lekcije")
    # 10 pamćenje
    page.reload(); page.wait_for_selector(".cjeline")
    check(10, page.locator('.lk.got[data-lek="Lz1"]').count() == 1 and page.is_enabled('[data-lek="Lz2"]') and "iz prve" in page.inner_text('[data-lek="Lz1"]'), "nakon ponovnog učitavanja prva lekcija je gotova, druga otključana")
    # 11 šalabahter nakon jedne lekcije
    page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn")
    check(11, page.locator(".sal").count() == 1 and page.locator(".sal .pravilo").count() == 1 and page.locator(".sal .zamka").count() == 1, "jedno pravilo i jedna zamka nakon prve lekcije")
    page.click('[data-h="put"]'); page.wait_for_selector(".cjeline")
    # 12 zagrijavanje
    page.click(".zagr"); page.wait_for_selector(".lekcija")
    seg = page.locator(".traka i").count(); put = prodji(page)
    check(12, seg == 3 and [v for v, _ in put] == ["pitanje"] * 3, "zagrijavanje ima točno 3 pitanja")
    na_put(page)
    check(12, "danas riješeno" in page.inner_text(".zagr"), "pamti da je danas riješeno")

    # ---------- ostale lekcije: redoslijed kartica, otključavanje, krajevi cjelina ----------
    ok5, ok3 = True, True
    for i, l in enumerate(RED[1:], 1):
        lid = l["id"]
        ok3 = ok3 and dostupne(page) == IDS[:i + 1]
        otvori_lekciju(page, lid)
        put = prodji(page, na_kartici=lambda pg, v, k: upis.append(pg.evaluate(JS_UPIS)))
        if [v for v, _ in put] != [k["v"] for k in l["kartice"]]: ok5 = False; check(5, False, f"{lid}: kartice {[v for v, _ in put]}")
        sljedeca = RED[i + 1] if i + 1 < len(RED) else None
        cj = next(c for c in S["cjeline"] if l in c["lekcije"])
        if sljedeca is None:
            veze = [a.get_attribute("href") for a in page.query_selector_all("a.veza")]
            check(17, gumb(page) == "Natrag na sadržaj" and "probni ispit" in page.inner_text(".kartica") and veze == [cj["listic"]["dat"]] + [x["dat"] for x in cj["ispiti"]], f"kraj zadnje lekcije nudi listić i dva probna ispita")
        elif sljedeca not in cj["lekcije"]:
            veze = [a.get_attribute("href") for a in page.query_selector_all("a.veza")]
            if not (gumb(page) == "Sljedeća cjelina" and "Sad papir" in page.inner_text(".kartica") and veze == [cj["listic"]["dat"]]): check(17, False, f"{lid}: kraj cjeline ne nudi listić")
            if lid == "Lz3":
                glavni(page); page.wait_for_selector('.lekcija[data-kljuc="Lm1-0"]')
                check(3, page.evaluate("location.hash") == "#l=Lm1" and kljuc(page) == "Lm1-0", "zadnja lekcija cjeline otključava prvu lekciju sljedeće")
        elif gumb(page) != "Sljedeća lekcija": ok3 = False
        na_put(page)
    check(3, ok3, "svaka sljedeća lekcija otključana je tek kad je prethodna gotova (svih 18)")
    check(5, ok5, "prolaz kroz aplikaciju daje iste vrste kartica istim redom kao sadržaj (17 lekcija)")
    check(13, f"Nađeno: {len(S67)} od {len(S67)}" in page.inner_text(".skup"), f"brojač {len(S67)} od {len(S67)}")
    check(1, page.locator(".cj.got").count() == 10, "svih 10 cjelina gotovo")
    page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn")
    check(11, page.locator(".sal").count() == 18 and page.locator(".sal .zamka").count() == 18, "18 pravila i 18 zamki nakon svih lekcija"); upis.append(page.evaluate(JS_UPIS))
    page.click('[data-h="put"]'); page.wait_for_selector(".cjeline")
    # 17 poveznice na listiće
    veze = [a.get_attribute("href") for a in page.query_selector_all("a.dod")]
    ocekivane = [x for c in S["cjeline"] for x in [c["listic"]["dat"]] + [i["dat"] for i in c.get("ispiti", [])]]
    dobre = all((lambda r: r.status == 200 and r.body()[:5] == b"%PDF-")(ctx.request.get(URL + v)) for v in veze)
    check(17, veze == ocekivane and len(veze) == 12 and dobre, f"{len(veze)} poveznica vodi na postojeće PDF-ove")
    # 18 video
    videa = [c for c in S["cjeline"] if c.get("video")]
    check(18, page.locator('button[data-akc="video"]').count() == len(videa) == 4, "četiri cjeline imaju video")
    check(18, page.locator("iframe").count() == 0 and "youtube" not in page.inner_html("#app").lower(), "prije dodira nema YouTubea na stranici")
    page.click('button[data-akc="video"][data-cj="c2"]'); page.wait_for_selector("#video")
    src = page.get_attribute("#video iframe", "src"); href = page.get_attribute("#video a", "href")
    check(18, src.startswith("https://www.youtube-nocookie.com/embed/js4hlypLtFc") and href == "https://www.youtube.com/watch?v=js4hlypLtFc", "player i poveznica na YouTube")
    page.click('[data-akc="video-zatvori"]')
    check(18, page.locator("iframe").count() == 0, "zatvaranje ukloni player")
    # 16 roditeljski način: dugi pritisak
    v = page.locator("#verzija"); v.scroll_into_view_if_needed(); v.dispatch_event("pointerdown"); page.wait_for_timeout(1350); page.locator("#verzija").dispatch_event("pointerup")
    check(16, "Roditeljski način" in page.inner_text("#verzija") and page.locator('[data-h="roditelj"]').count() == 1, "dugi pritisak na verziju uključi roditeljski način")
    page.click('[data-h="roditelj"]'); page.wait_for_selector(".rt"); upis.append(page.evaluate(JS_UPIS))
    tekst = page.inner_text("#sadrzaj")
    check(16, page.locator(".rt tr").count() == 19 and "isto tek na drugom paru" in tekst and "isto iz prve" in tekst and page.locator("#sadrzaj a.veza").count() == 12, "pregled: 18 lekcija, „sad ti” po lekciji, 12 listova za ispis")
    nk = [x.inner_text() for x in page.query_selector_all(".nkl li")]
    check(15, len(nk) == 3 and sum("nejasno i nakon pomoći" in x for x in nk) == 1 and sum("pomoć je bila dovoljna" in x for x in nk) == 1 and sum("pomoć otvorena" in x for x in nk) == 1, f"pregled „Ne kužim”: {len(nk)} kartice, svaka sa svojim ishodom")
    check(14, page.locator(".ckl li").count() == 1 and "Jednaki nazivnici" in page.inner_text(".ckl"), "označena kartica je u pregledu")
    # 16 pogrešni odgovori: prvo pitanje prve lekcije bilo je pogrešno (stavka 8), a u zagrijavanju (stavka 12) riješeno točno
    pg = [x.inner_text() for x in page.query_selector_all(".pgl li")]
    check(16, pg == ["Jednaki nazivnici, kartica 8: Nađi grešku (1 put, kasnije točno u zagrijavanju)"], f"pregled „Pogrešni odgovori”: {pg}")
    page.click("#reset"); s1 = page.evaluate("JSON.parse(localStorage.getItem('verinaMatematika2')).lek.Lz1.gotovo")
    page.click("#reset"); page.wait_for_timeout(100); s2 = page.evaluate("Object.keys(JSON.parse(localStorage.getItem('verinaMatematika2')).lek).length")
    check(16, s1 == 1 and s2 == 0, "„Poništi napredak” briše tek na drugi dodir")
    check(16, page.locator(".pgl li").count() == 0 and "Još nema pogrešnih odgovora." in page.inner_text("#sadrzaj"), "„Poništi napredak” briše i pogrešne odgovore")
    page.click('[data-akc="rod-izlaz"]'); page.wait_for_selector(".cjeline")
    check(16, dostupne(page) == ["Lz1"], "izlaz iz roditeljskog načina opet zaključa")
    ctx.close()
    # 16 adresa ?roditelj=1: vrijedi jednom i miče se iz adrese
    ctx, page = novi(b); otvori(page, "?roditelj=1")
    check(16, page.locator(".lk:not([disabled])").count() == 18 and page.locator("a.dod").count() == 12, "?roditelj=1 otključa svih 18 lekcija i pokaže listiće")
    check(16, page.evaluate("location.search") == "", "parametar se nakon čitanja miče iz adrese")
    ctx.close()
    # 16 pogrešan odgovor odmah je u pregledu; nakon izlaza ponovno učitavanje ne vraća roditeljski način
    ctx, page = novi(b); otvori(page); otvori_lekciju(page, "Lz1"); do_vrste(page, "pitanje"); krivo1 = kljuc(page)
    prodji(page, krivo={krivo1}); na_put(page)
    page.goto(URL + "?roditelj=1#roditelj"); page.wait_for_selector(".rt")
    pg = [x.inner_text() for x in page.query_selector_all(".pgl li")]
    check(16, pg == ["Jednaki nazivnici, kartica 8: Nađi grešku (1 put)"] and page.evaluate("location.search+location.hash") == "#roditelj", f"pogrešan odgovor odmah je u pregledu: {pg}")
    page.click('[data-akc="rod-izlaz"]'); page.wait_for_selector(".cjeline"); page.reload(); page.wait_for_selector(".cjeline")
    check(16, dostupne(page) == ["Lz1", "Lz2"] and page.locator('[data-h="roditelj"]').count() == 0 and "Roditeljski" not in page.inner_text("#verzija"), "nakon izlaza ponovno učitavanje ne vraća roditeljski način")
    ctx.close()
    # 10 nedovršena lekcija: nakon izlaska iz aplikacije nastavlja se gdje je stala
    ctx, page = novi(b); otvori(page); otvori_lekciju(page, "Lz1"); do_vrste(page, "pitanje"); k1 = kljuc(page)
    odgovori(page, False); n1 = page.locator(".traka i").count(); glavni(page); k2, gdje2 = kljuc(page), page.inner_text(".gdje")
    page.reload(); page.wait_for_selector(".lekcija")
    check(10, (kljuc(page), page.inner_text(".gdje"), page.locator(".traka i").count()) == (k2, gdje2, n1), f"ponovno učitavanje usred lekcije: ista kartica {k2}, {gdje2}, pogrešno pitanje i dalje čeka na kraju")
    page.click('[data-akc="natrag"]')
    check(10, kljuc(page) == k1 and page.locator(".opcije .op:not([disabled])").count() == 0, "prethodna kartica pamti dani odgovor")
    stranica2 = ctx.new_page(); stranica2.goto(URL); stranica2.wait_for_selector(".cjeline")
    nast = stranica2.inner_text(".nastavi") if stranica2.query_selector(".nastavi") else ""
    check(10, "Nastavi gdje si stala" in nast and "Jednaki nazivnici" in nast and "nastavi, kartica" in stranica2.inner_text('.lk[data-lek="Lz1"]'), f"otvaranje s ikone: gumb na vrhu sadržaja ({nast!r})")
    stranica2.click(".nastavi"); stranica2.wait_for_selector(".lekcija")
    check(10, kljuc(stranica2) == k1, "gumb „Nastavi” otvara karticu na kojoj je stala")
    prodji(stranica2); na_put(stranica2)
    st = stranica2.evaluate("JSON.parse(localStorage.getItem('verinaMatematika2'))")
    check(10, stranica2.locator(".nastavi").count() == 0 and st["u"] == {} and st["lek"]["Lz1"]["izPrve"] == 2 and st["pog"] == {k1: 1}, f"gotova lekcija se više ne nudi za nastavak; iz prve {st['lek']['Lz1']['izPrve']} od {st['lek']['Lz1']['od']}")
    stranica2.evaluate("s=>{var o=JSON.parse(localStorage.getItem('verinaMatematika2'));o.u={Lz2:{i:3,max:3,izPrve:0,pitanja:4,ti:null,dan:'2026-12-01',kad:1,k:[{k:'Lz2-999',v:'tekst',st:{},p:0}]}};localStorage.setItem('verinaMatematika2',JSON.stringify(o))}", None)
    stranica2.reload(); stranica2.wait_for_selector(".cjeline"); otvori_lekciju(stranica2, "Lz2")
    check(10, kljuc(stranica2) == "Lz2-0", "spremljeno mjesto koje više ne odgovara karticama zanemaruje se")
    ctx.close()
    # 16 napredak spremljen u 2.0 (bez polja pog): pogreške koje još čekaju zagrijavanje vide se u pregledu
    ctx, page = novi(b); otvori(page)
    page.evaluate("localStorage.setItem('verinaMatematika2',JSON.stringify({v:2,lek:{Lz1:{gotovo:1,izPrve:2,od:3,naj:2,ti:'isto',kad:'2026-12-17',puta:1}},cringe:{},s67:{},kriv:{'Lz1-8':2},nk:{},zagr:{},rod:false}))")
    page.goto(URL + "?roditelj=1#roditelj"); page.wait_for_selector(".rt")
    pg = [x.inner_text() for x in page.query_selector_all(".pgl li")]
    check(16, pg == ["Jednaki nazivnici, kartica 9: Gotovo ili nije? (2 puta)"], f"napredak spremljen u 2.0: {pg}")
    ctx.close()
    check(9, max(upis) == 0, f"0 polja za upis na {len(upis)} pregledanih zaslona")

    # ---------- 20 veličine zaslona ----------
    for vp in ((800, 1280), (1280, 800), (360, 740)):
        ctx, page = novi(b, vp); otvori(page, "?roditelj=1")
        los = []; br = [0, 0]; vidjeno = set()
        def mjeri(pg, v="", k=""):
            br[0] += 1; m = pg.evaluate(JS_SIRINA)
            if m["doc"] > 0 or m["sad"] > 1 or not m["gumb"]: los.append((v, k, m))
            if pg.query_selector(".boca") and (k, bool(pg.query_selector('[data-akc="ti-isto"]')), pg.inner_text("h1")) not in vidjeno and not pg.query_selector(".let67"):
                vidjeno.add((k, bool(pg.query_selector('[data-akc="ti-isto"]')), pg.inner_text("h1")))
                pg.click(".boca"); pg.wait_for_selector("#pomoc"); br[1] += 1
                if not pg.evaluate(JS_POMOC): los.append(("pomoć", k, {}))
                pg.keyboard.press("Escape")
        mjeri(page, "put")
        for lid in IDS:
            otvori_lekciju(page, lid); prodji(page, ti="nije", sest7=False, na_kartici=mjeri); mjeri(page, "kraj", lid); na_put(page)
        page.click('[data-h="salabahter"]'); page.wait_for_selector(".vn"); mjeri(page, "salabahter")
        page.goto(URL + "#roditelj"); page.wait_for_selector(".rt"); mjeri(page, "roditelj")
        check(20, not los, f"{vp[0]}×{vp[1]}: {br[0]} zaslona i {br[1]} pomoći" + (f", problem: {los[:3]}" if los else " bez vodoravnog klizanja, gumb vidljiv, pomoć stane"))
        ctx.close()
    # pismo se učitalo i ima naša slova
    ctx, page = novi(b); otvori(page); page.evaluate("document.fonts.ready")
    check(20, page.evaluate("document.fonts.check('700 20px \"Shantell Sans\"','čćđšž ČĆĐŠŽ')"), "pismo učitano, ima č ć đ š ž")
    ctx.close()

    # ---------- 21 zamjena: bez interneta, preusmjeravanje, početna stranica ----------
    ctx, page = novi(b, sw="allow"); otvori(page)
    page.evaluate("navigator.serviceWorker.ready.then(function(r){return !!r.active})")
    for _ in range(40):
        spremljeno = page.evaluate("caches.keys().then(function(k){return k.indexOf('verina-matematika-v2')<0?0:caches.open('verina-matematika-v2').then(function(c){return c.keys()}).then(function(x){return x.length})})")
        if spremljeno >= 9: break
        page.wait_for_timeout(150)
    ctx.set_offline(True); page.reload(); page.wait_for_selector(".cjeline", timeout=8000)
    check(21, spremljeno >= 9 and page.locator(".cj").count() == 10 and page.evaluate("document.fonts.ready.then(function(){return document.fonts.check('700 20px \"Shantell Sans\"')})"), f"bez interneta: stranica i pisma iz predmemorije ({spremljeno} datoteka)")
    ctx.set_offline(False)
    page.goto(BAZA + "matematika-proba/"); page.wait_for_url("**/matematika/", timeout=8000); page.wait_for_selector(".cjeline")
    check(21, page.url == URL, "adresa probe preusmjerava na matematika/")
    ctx.close()
    pocetna = (ROOT / "index.html").read_text(encoding="utf-8")
    check(21, '<a class="t m" href="matematika/"><img src="matematika/icon-512.png" alt=""><b>6/7 razlomci</b></a>' in pocetna and "Tajna razlomaka" not in pocetna, "pločica na početnoj stranici nosi novi naziv")
    check(21, (APP / "index.html").exists() and all((APP / x).exists() for x in ("sw.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png")), "aplikacija, service worker, manifest i ikone su u mapi matematika/")
    b.close()

# ---------- 5, 19 sadržaj i račun ----------
pr = subprocess.run([sys.executable, str(HERE / "provjera.py")], capture_output=True, text=True)
check(5, pr.returncode == 0, pr.stdout.strip().splitlines()[0] if pr.stdout else pr.stderr[:100])
check(19, pr.returncode == 0, "provjera.py prolazi")
def zamijeni_tocan(s):
    i = s.index("q:'{2/3} · {2/3}',op:["); a, b_ = "{t:'{4/9}',ok:1}", "{t:'{4/6}'}"
    j = s.index(a, i); s = s[:j] + "{t:'{4/9}'}" + s[j + len(a):]; j = s.index(b_, i)
    return s[:j] + "{t:'{4/6}',ok:1}" + s[j + len(b_):]
MUT = [("{1/6} · {7/2} = [[{7/12}]]", "{1/6} · {7/2} = [[{7/13}]]", "kriv rezultat u koraku"),
       ("{m:'{5>1/6} · {7/10>2}',z:", "{m:'{5>1/6} · {7/10>5}',z:", "krivo kraćenje"),
       ("'F(2,5)+F(1,5)==F(3,5)'", "'F(2,5)+F(1,5)==F(3,10)'", "netočna tvrdnja uz pravilo"),
       ("{m:'{3/8} + {2/8} = [[{5/8}]]'},", "{m:'{3/8} + {2/8} = [[{5/8}]]'},{m:'{6/7}!'},", "skriveni 6/7 izvan „Sad ti”"),
       ("objm:'{2/3} · {4/5} = {8/15}'", "objm:'{2/3} · {4/5} = {6/8}'", "krivo objašnjenje"),
       ("{oz:'b',z:'{8/9} · {3/4}',", "{oz:'b',z:'{8/9} · {3/5}',", "zadatak i rješenje se ne slažu"),
       ("{m:'<<6//{4/5}>> = 6 : {4/5}',z:", "{m:'<<6//{4/5}>> = 6 : {5/4}',z:", "kriv dvojni razlomak"),
       ("{m:'25 % = {25/100} = [[{1/4}]]'}", "{m:'25 % = {25/100} = [[{1/5}]]'}", "kriv postotak"),
       (zamijeni_tocan, None, "krivi odgovor označen kao točan"),
       (",\n   pom:[{t:'Trećina od trećine.'}]}", "}", "kartica bez pomoći"),
       ("{v:'pitanje',pon:1,tip:'Sjećaš se?',q:'{3/7} + {2/7}'", "{v:'pitanje',tip:'Sjećaš se?',q:'{3/7} + {2/7}'", "lekcija bez pitanja ponavljanja"),
       ("{t:'Ništa ne upisuješ. Samo dodiruješ.'}", "{t:'" + "Ovo je rečenica koja je namjerno puno preduga za jednu karticu. " * 3 + "'}", "predug tekst"),
       ("{mt:'[[12bcd]]',z:", "{mt:'[[13bcd]]',z:", "kriv umnožak sa slovima"),
       ("rac:'320 − {15/100} · 320'", "rac:'320 − {15/100} · 300'", "zadatak riječima i račun se ne slažu"),
       ("{m:'{43/12} = [[{3 7/12}]]',z:", "{m:'{43/12} = [[{3 5/12}]]',z:", "kriv mješoviti broj"),
       ("z:'5 · 4 + 3 = 23 četvrtine.'", "z:'5 · 4 + 3 = 24 četvrtine.'", "kriv račun usred rečenice"),
       ("z:'43 : 12 = 3 i ostatak 7.'", "z:'43 : 12 = 3 i ostatak 5.'", "kriv ostatak usred rečenice")]
src = (HERE / "sadrzaj.js").read_text(encoding="utf-8"); uhvaceno = 0
with tempfile.TemporaryDirectory() as td:
    for a, bb, opis in MUT:
        if callable(a): novo = a(src)
        elif src.count(a) != 1: check(19, False, f"mutacija „{opis}” se ne može primijeniti ({src.count(a)}×)"); continue
        else: novo = src.replace(a, bb)
        f = pathlib.Path(td) / "sadrzaj.js"; f.write_text(novo, encoding="utf-8")
        if subprocess.run([sys.executable, str(HERE / "provjera.py"), str(f)], capture_output=True, text=True).returncode != 0: uhvaceno += 1
        else: check(19, False, f"provjera NIJE uhvatila: {opis}")
check(19, uhvaceno == len(MUT), f"provjera hvata {uhvaceno} od {len(MUT)} namjerno pokvarenih mjesta")

# ---------- 17 listići ----------
from pypdf import PdfReader
LJ = json.loads((HERE / "listici.json").read_text(encoding="utf-8"))["listici"]
ok_pdf, ok_rac, zadataka, opis_pdf = True, True, 0, []
for ime, zad in LJ.items():
    pdf = APP / "listici" / f"{ime}.pdf"
    if not pdf.exists(): ok_pdf = False; opis_pdf.append(f"{ime}: nema datoteke"); continue
    rd = PdfReader(str(pdf)); tekstovi = [pg.extract_text() for pg in rd.pages]
    a4 = all(abs(float(pg.mediabox.width) - 595.3) < 1 and abs(float(pg.mediabox.height) - 841.9) < 1.5 for pg in rd.pages)
    rj = [i for i, t in enumerate(tekstovi) if "Rje" in t]
    if not (a4 and rj and rj[0] >= 1 and all("Rje" in t for t in tekstovi[rj[0]:]) and pdf.stat().st_size < 400_000): ok_pdf = False; opis_pdf.append(f"{ime}: stranice {len(rd.pages)}, rješenja {rj}")
    zadataka += len(zad)
    for z in zad:
        for izraz, rez in zip(z["izraz"], z["rezultat"]):
            if eval(izraz, {"__builtins__": {}}, {"F": F}) != F(*rez): ok_rac = False; opis_pdf.append(f"{ime} {z['br']}: {izraz} ≠ {rez}")
    n67 = sum(1 for z in zad if z["rezultat"] == [[6, 7]])
    if n67 != (0 if ime.startswith("probni") or ime == "postotak" else 1): ok_rac = False; opis_pdf.append(f"{ime}: {n67} zadataka s rezultatom 6/7")
check(17, len(LJ) == 12 and ok_pdf, "12 PDF-ova, sve stranice A4, rješenja na zasebnim stranicama" + ("; " + "; ".join(opis_pdf[:3]) if not ok_pdf else ""))
check(17, ok_rac and zadataka == 128, f"{zadataka} zadataka, svi rezultati ponovno izračunati; po jedan 6/7 na listiću")
gen = [tuple(z["izraz"]) for zad in LJ.values() for z in zad if z["tip"] not in ("ručno", "riječima")]
check(17, len(gen) == len(set(gen)) and len(gen) > 80, f"{len(gen)} zadataka iz generatora, nijedan se ne ponavlja")
lp = subprocess.run([sys.executable, str(HERE / "listic.py"), "2026", "--popis"], capture_output=True, text=True)
check(17, lp.returncode == 0 and "svi rezultati potvrđeni" in lp.stdout, "listic.py ponovno potvrđuje sve rezultate")

# ---------- 22 ostale učilice ----------
def git(*a): return subprocess.run(["git", "-C", str(ROOT), *a], capture_output=True, text=True).stdout
promjene = sorted(set(git("diff", "--name-only", OSNOVA).split() + git("ls-files", "--others", "--exclude-standard").split()))
izvan = [x for x in promjene if not (x.startswith("matematika/") or x.startswith("matematika-proba/") or x == "index.html")]
redak = git("diff", "--numstat", OSNOVA, "--", "index.html").split()
check(22, promjene and not izvan, f"{len(promjene)} promijenjenih datoteka, sve u matematika/, matematika-proba/ ili index.html" if not izvan else f"izvan: {izvan[:4]}")
check(22, redak[:2] == ["1", "1"], "na početnoj stranici promijenjen je jedan redak")
check(22, not any(x.startswith("hrvatski") for x in promjene) and "sw.js" not in promjene, "hrvatski/ i početni service worker nisu dirani")
# ---------- 23 konzola ----------
check(23, not GRESKE, "bez grešaka u konzoli" if not GRESKE else f"{len(GRESKE)}: {GRESKE[:2]}")

# ---------- ispis ----------
pali = 0
for i, st in enumerate(SPEC["must_have"], 1):
    r = RES.get(i, [])
    ok = bool(r) and all(x for x, _ in r); pali += not ok
    print(("PASS" if ok else "FAIL"), f"{i:>2}", st["item"])
    for x, ev in r: print("       ", "✓" if x else "✗", ev)
print(f"\n{len(SPEC['must_have']) - pali} od {len(SPEC['must_have'])} stavki prolazi.")
sys.exit(1 if pali else 0)
