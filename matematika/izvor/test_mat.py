#!/usr/bin/env python3
"""Prihvatni test za Tajnu razlomaka prema izvor/spec.json (Python + Playwright).

    python3 test_mat.py [korijen repozitorija]

Pokreće lokalni poslužitelj nad repozitorijem, otvara učilicu u Chromiumu i provjerava svaku stavku specifikacije.
Oblak se ne dira: u običnim testovima je isključen, a u testu oblaka Firebase je zamijenjen lažnim, u memoriji.
"""
import functools, http.server, json, pathlib, subprocess, sys, threading
from playwright.sync_api import sync_playwright

STRICT = "--strict" in sys.argv  # dodatna provjera: cijela stranica u strogom načinu (hvata nedeklarirane varijable)
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
ROOT = pathlib.Path(ARGS[0]).resolve() if ARGS else pathlib.Path(__file__).resolve().parents[2]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}/"
URL = BASE + "matematika/"

RESULTS = []; ERRORS = []
def check(no, name, ok, ev=""):
    RESULTS.append((no, name, bool(ok), ev)); print(("PASS" if ok else "FAIL"), f"{no:>2}", name, "·", ev)

NO_CLOUD = "try{localStorage.setItem('verinObiteljOff','1')}catch(e){}"
FAKE_FB = r"""
(function(){var last={};
 function ref(path){return{
  onSnapshot:function(cb){var stop=false;(async function(){while(!stop){var j=await window.__fsGet(path);if(j!==last[path]){last[path]=j;var d=j?JSON.parse(j):null;cb({exists:!!d,data:function(){return d}})}await new Promise(function(r){setTimeout(r,120)})}})();return function(){stop=true}},
  update:function(u){return window.__fsUpdate(path,JSON.stringify(u)).then(function(r){if(r==='not-found'){var e=new Error('nf');e.code='not-found';throw e}})},
  set:function(o){return window.__fsSet(path,JSON.stringify(o))}}}
 var fs=function(){return{collection:function(c){return{doc:function(id){return ref(c+'/'+id)}}}}};
 fs.FieldValue={arrayUnion:function(){return{__au:[].slice.call(arguments)}},serverTimestamp:function(){return{__ts:1}}};
 window.firebase={apps:[],initializeApp:function(){this.apps.push(1)},auth:function(){return{signInAnonymously:function(){return Promise.resolve()}}},firestore:fs};
})();
"""
STORE = {}; WRITES = []
def fs_get(path): return json.dumps(STORE[path]) if path in STORE else ""
def fs_set(path, js):
    o = json.loads(js); WRITES.append(sorted(o.keys())); STORE.setdefault(path, {}).update(o); return "ok"
def fs_update(path, js):
    if path not in STORE: return "not-found"
    u = json.loads(js); WRITES.append(sorted(u.keys()))
    for k, v in u.items():
        o = STORE[path]; parts = k.split(".")
        for p in parts[:-1]: o = o.setdefault(p, {})
        if isinstance(v, dict) and "__au" in v:
            arr = o.get(parts[-1], [])
            for x in v["__au"]:
                if x not in arr: arr.append(x)
            o[parts[-1]] = arr
        elif isinstance(v, dict) and "__ts" in v: o[parts[-1]] = 1
        else: o[parts[-1]] = v
    return "ok"

def new_page(browser, cloud=False, size=(800, 1180)):
    ctx = browser.new_context(viewport={"width": size[0], "height": size[1]}, has_touch=True)
    if cloud:
        ctx.expose_function("__fsGet", fs_get); ctx.expose_function("__fsSet", fs_set); ctx.expose_function("__fsUpdate", fs_update)
        ctx.add_init_script(FAKE_FB)
    else:
        ctx.add_init_script(NO_CLOUD)
    if STRICT:
        html = (ROOT / "matematika/index.html").read_text(encoding="utf-8").replace("<script>", "<script>'use strict';", 1)
        ctx.route("**/matematika/", lambda r: r.fulfill(body=html, content_type="text/html; charset=utf-8"))
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: ERRORS.append(str(e)))
    pg.on("console", lambda m: ERRORS.append(m.text) if m.type == "error" and "favicon" not in m.text else None)
    return ctx, pg

def new_player(pg, name, pin="1234"):
    if pg.locator("[data-a=newp]").count(): pg.click("[data-a=newp]")
    pg.fill("#pname", name); pg.fill("#npin", pin); pg.click("#nf button[type=submit]"); pg.click(".avb >> nth=0"); pg.wait_for_selector(".mast")
def cur(pg): return pg.evaluate("__mat.cur()")
def known(pg): return pg.evaluate("__mat.known()")
def xp(pg): return pg.evaluate("__mat.player().xp")
def box(pg, bid, val):
    pg.click(f'.box[data-id="{bid}"]'); pg.keyboard.type(str(val))
def num(v):
    return (str(int(v)) if float(v).is_integer() else str(v)).replace(".", ",")
def fill(pg, part, mode="ok"):
    pid, k = part["id"], part["k"]
    if k == "f":
        n, d = part["a"]["n"], part["a"]["d"]
        if mode == "bad": n += 1
        if mode == "unred": n, d = n * 2, d * 2
        if d == 1: box(pg, pid + "w", n)
        elif mode == "mixed" and n > d: box(pg, pid + "w", n // d); box(pg, pid + "n", n % d); box(pg, pid + "d", d)
        else: box(pg, pid + "n", n); box(pg, pid + "d", d)
    elif k == "c":
        i = part["a"] if mode != "bad" else (part["a"] + 1) % part["n"]
        pg.click(f'.opt[data-id="{pid}|{i}"]')
    else:
        box(pg, pid + "x", num(part["a"] + (1 if mode == "bad" else 0)))
def solve(pg, mode="ok", advance=True):
    """Riješi trenutačni zadatak (sve korake). mode: ok | bad (pogrešno) | mixed."""
    for _ in range(8):
        c = cur(pg)
        if c["done"]: break
        for part in c["parts"]: fill(pg, part, mode)
        pg.click("#chk")
        if mode == "bad" and c["g"]:  # vođeni zadatak: drugi pogrešan pokušaj otkriva korak, ostatak rješavamo točno
            for part in c["parts"]: fill_clear(pg, part); fill(pg, part, "bad")
            pg.click("#chk"); mode = "ok"
    if advance: pg.click("#chk")
def fill_clear(pg, part):
    ids = [part["id"] + s for s in ("w", "n", "d")] if part["k"] == "f" else [part["id"] + "x"] if part["k"] != "c" else []
    for b in ids:
        pg.click(f'.box[data-id="{b}"]')
        for _ in range(8): pg.keyboard.press("Backspace")
def start_lesson(pg, st, i, skip_cards=True):
    pg.click(f'[data-a=st][data-id={st}]'); pg.click(f'[data-a=les][data-id="{st}|{i}"]')
    if skip_cards:
        while pg.locator("[data-a=cnext]").count(): pg.click("[data-a=cnext]")
def run_all(pg, mode="ok"):
    n = 0
    while pg.locator("#task").count():
        solve(pg, mode); n += 1
        if n > 60: raise RuntimeError("lekcija ne završava")
    return n
def go_home(pg):
    for sel in ("[data-a=home]", "[data-a=quit]"):
        if pg.locator(sel).count(): pg.locator(sel).first.click(); break
    if pg.locator("[data-a=home]").count(): pg.locator("[data-a=home]").first.click()
    pg.wait_for_selector(".mast")
def craft(pg, task): pg.evaluate("t=>__mat.set(t)", task)
def unlock(pg, *ids): pg.evaluate("ids=>{var p=__mat.player();ids.forEach(function(i){p.l[i]=p.l[i]||1})}", list(ids))  # samo za test: otvori kasniju lekciju
T32 = {"q": "Izračunaj: 1 + 1/2", "parts": [{"k": "f", "a": {"n": 3, "d": 2}}], "h": "OVO-JE-TRAG", "s": "OVO-JE-RJEŠENJE"}

with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- 1. mapa, pločica, bez interneta ----------
    ctx, pg = new_page(b)
    pg.goto(BASE); tiles = pg.locator("a.t"); n = tiles.count()
    href = tiles.nth(n - 1).get_attribute("href"); label = tiles.nth(n - 1).inner_text().strip()
    tiles.nth(n - 1).click(); pg.wait_for_selector(".spc h1")
    check(1, "peta pločica otvara učilicu", n == 5 and href == "matematika/" and pg.inner_text(".spc h1") == "Tajna razlomaka", f"pločica: {n}, zadnja: {label} → {href}")
    pg.evaluate("navigator.serviceWorker.ready"); pg.wait_for_timeout(1500)
    ctx.set_offline(True); pg.reload(); ok_off = pg.locator(".spc h1").count() == 1 and pg.inner_text(".spc h1") == "Tajna razlomaka"
    fonts = pg.evaluate("document.fonts.ready.then(()=>document.fonts.check(\"800 20px 'Baloo 2'\"))")
    ctx.set_offline(False)
    check(1, "radi bez interneta nakon prvog otvaranja", ok_off and fonts, f"stranica: {ok_off}, font: {fonts}")
    man = json.loads((ROOT / "matematika/manifest.webmanifest").read_text(encoding="utf-8"))
    icons_ok = all((ROOT / "matematika" / i["src"]).stat().st_size > 1000 for i in man["icons"])
    check(1, "uvjeti za instalaciju (manifest, ikone 192 i 512, service worker)", icons_ok and man["display"] == "standalone" and {"192x192", "512x512"} <= {i["sizes"] for i in man["icons"]}, "sam Chromeov upit za instalaciju nije provjeren")
    ctx.close()

    # ---------- 2. postaje i lekcije ----------
    ctx, pg = new_page(b); pg.goto(URL); new_player(pg, "Test")
    names = [x.strip() for x in pg.locator(".step b").all_inner_texts()]
    check(2, "8 postaja na početnoj", len(names) == 8 and names[1] == "Množenje" and names[7] == "Probni ispit", " | ".join(names))
    pg.click("[data-a=st][data-id=m]"); les = pg.locator(".panel .step"); locks = pg.locator('.panel .step[data-a=lk]').count()
    check(2, "Množenje: 3 lekcije, otvorena samo prva", les.count() == 3 and locks == 2 and les.nth(0).get_attribute("data-a") == "les", f"lekcija: {les.count()}, zaključanih: {locks}")
    pg.click("[data-a=home]"); pg.click("[data-a=st][data-id=a]")
    check(2, "Algebarski izrazi otvaraju se odmah", pg.locator('.panel .step').nth(0).get_attribute("data-a") == "les", "prva lekcija otvorena bez prethodnih postaja")
    pg.click("[data-a=home]")

    # ---------- 3. lekcija: pravilo, zadaci, pogrešni se vraćaju ----------
    start_lesson(pg, "m", 0, skip_cards=False)
    card = pg.locator(".panel.card"); has_ex = card.locator(".ex").count() > 0; title = card.locator("h2").inner_text()
    while pg.locator("[data-a=cnext]").count(): pg.click("[data-a=cnext]")
    check(3, "lekcija počinje pravilom s primjerom", has_ex and pg.locator("#task").count() == 1, f"pravilo: {title}")
    c0 = cur(pg); n0 = pg.evaluate("__mat.run().q.length"); solve(pg, "bad", advance=False)
    fb = pg.inner_text("#fb"); n1 = pg.evaluate("__mat.run().q.length"); last = pg.evaluate("r=>{r=__mat.run();return r.q[r.q.length-1].sk}")
    pg.click("#chk"); seen = []
    while pg.locator("#task").count():
        c = cur(pg); seen.append((c["sk"], c["ret"], c["q"])); solve(pg)
    back = [s for s in seen if s[1] == 1]
    check(3, "pogrešan zadatak vraća se na kraju s novim brojevima", n1 == n0 + 1 and last == c0["sk"] and len(back) == 1 and back[0][0] == c0["sk"] and back[0][2] != c0["q"] and "Nije točno" in fb, f"red {n0} → {n1}, vraćen tip {last}")
    lesson_done = pg.locator("#endok").count() == 1
    pg.click("[data-a=quit]"); unlocked = pg.locator('.panel .step').nth(1).get_attribute("data-a") == "les"
    check(2, "nakon završene lekcije otvara se sljedeća", lesson_done and unlocked, "Množenje: lekcija 2 otključana")
    pg.click("[data-a=home]")

    # ---------- 4. upis na tabletu ----------
    start_lesson(pg, "z", 0); craft(pg, T32)
    for bid, key in (("p0w", "1"), ("p0n", "1"), ("p0d", "2")):
        pg.tap(f'.box[data-id="{bid}"]'); pg.tap(f'#kp [data-id="{key}"]')
    shown = [pg.inner_text(f'.box[data-id="p0{s}"]') for s in "wnd"]; pg.tap("#chk")
    check(4, "mješoviti broj upisan samo dodirima", shown == ["1", "1", "2"] and "Točno" in pg.inner_text("#fb"), f"polja: {shown}")
    dec = {"q": "Test", "parts": [{"k": "n", "a": 12.5}], "h": "h", "s": "s"}
    craft(pg, dec); pg.tap('.box[data-id="p0x"]')
    for key in "12,5": pg.tap(f'#kp [data-id="{key}"]')
    pg.tap("#chk"); ok1 = "Točno" in pg.inner_text("#fb")
    craft(pg, dec); box(pg, "p0x", "12.5"); pg.click("#chk"); ok2 = "Točno" in pg.inner_text("#fb")
    check(4, "decimalni broj sa zarezom i s točkom", ok1 and ok2, f"12,5: {ok1}, 12.5: {ok2}")
    whole = {"q": "Test", "parts": [{"k": "f", "a": {"n": 24, "d": 1}}], "h": "h", "s": "s"}
    craft(pg, whole); pg.tap('#kp [data-id="2"]'); pg.tap('#kp [data-id="4"]'); pg.tap("#chk"); ok_top = "Točno" in pg.inner_text("#fb")
    craft(pg, whole); box(pg, "p0w", 2); box(pg, "p0n", 4); pg.click("#chk"); half = not cur(pg)["done"]
    check(4, "prirodni broj upisan samo u gornje polje se priznaje; cijeli + brojnik bez nazivnika ne", ok_top and half, "")
    rec1 = {"q": "Recipročni broj od 1/3", "parts": [{"k": "f", "a": {"n": 3, "d": 1}, "one": 1}], "h": "h", "s": "s"}
    craft(pg, rec1); box(pg, "p0n", 3); box(pg, "p0d", 1); pg.click("#chk"); ok31 = "Točno" in pg.inner_text("#fb")
    craft(pg, rec1); box(pg, "p0n", 6); box(pg, "p0d", 2); pg.click("#chk"); no62 = not cur(pg)["done"]
    check(5, "recipročni broj: 3/1 se priznaje, 6/2 ne", ok31 and no62, "")
    craft(pg, T32); comma_off = pg.locator('#kp [data-id=","]').is_disabled()
    check(4, "zarez je isključen kad se upisuje razlomak", comma_off, "")

    # ---------- 5. provjera rezultata ----------
    def try32(w, n_, d_):
        craft(pg, T32)
        for bid, v in (("p0w", w), ("p0n", n_), ("p0d", d_)):
            if v != "": box(pg, bid, v)
        pg.click("#chk"); return pg.inner_text("#fb"), cur(pg)["done"]
    a = try32("", 3, 2); b_ = try32(1, 1, 2)
    check(5, "3/2 i 1 1/2 su točni", "Točno" in a[0] and "Točno" in b_[0], "")
    x0 = xp(pg); e0 = pg.evaluate("(__mat.player().k.z1||{}).e||0"); c_ = try32("", 6, 4)
    still = not c_[1] and xp(pg) == x0 and pg.evaluate("(__mat.player().k.z1||{}).e||0") == e0
    fill_clear(pg, cur(pg)["parts"][0]); box(pg, "p0n", 3); box(pg, "p0d", 2); pg.click("#chk")
    check(5, "6/4: „Skrati do kraja”, bez kazne, zadatak ostaje otvoren", "Skrati do kraja" in c_[0] and still and "Točno" in pg.inner_text("#fb") and xp(pg) == x0 + 10, c_[0])
    d_ = try32("", 1, 2); e_ = try32(1, 3, 6); f_ = try32("", 3, 0)
    check(5, "1/2 je netočno; 1 3/6 traži kraćenje; nazivnik 0 se ne prima", "Nije točno" in d_[0] and "skratiti" in e_[0] and not e_[1] and not f_[1], "")

    # ---------- 6. sova ----------
    craft(pg, T32); h0 = pg.evaluate("(__mat.player().k.z1||{}).h||0"); q0 = pg.evaluate("__mat.run().q.length"); x0 = xp(pg)
    pg.click("[data-a=owl]"); t1 = pg.inner_text("#ov"); pg.click("[data-a=owl2]"); t2 = pg.inner_text("#ov")
    h1 = pg.evaluate("(__mat.player().k.z1||{}).h||0"); q1 = pg.evaluate("__mat.run().q.length"); done = cur(pg)["done"]
    check(6, "sova: prvo trag bez rezultata, zatim rješenje", "OVO-JE-TRAG" in t1 and "RJEŠENJE" not in t1 and "OVO-JE-RJEŠENJE" in t2, "")
    check(6, "nakon sove zadatak se ne broji i vraća se", done and h1 == h0 and q1 == q0 + 1 and xp(pg) == x0, f"svladano-pogodaka {h0} → {h1}, red {q0} → {q1}")
    pg.click("[data-a=owlnext]")
    craft(pg, T32); q0 = pg.evaluate("__mat.run().q.length"); pg.click("[data-a=owl]"); pg.click("[data-a=owlclose]"); box(pg, "p0n", 3); box(pg, "p0d", 2); pg.click("#chk")
    check(6, "točno uz trag: bez bodova, vraća se", xp(pg) == x0 and pg.evaluate("__mat.run().q.length") == q0 + 1 and "Sova je pomogla" in pg.inner_text("#fb"), "")
    go_home(pg)

    # ---------- 7. korak po korak ----------
    start_lesson(pg, "d", 0); solve(pg); solve(pg)
    c = cur(pg); steps = pg.evaluate("r=>{r=__mat.run();return r.q[r.i].t.steps.map(s=>s.p)}")
    guided = [pg.evaluate(f"__mat.run().q[{i}].g") for i in range(6)]
    fill(pg, c["parts"][0], "bad"); pg.click("#chk"); fb = pg.inner_text("#fb"); same = cur(pg)["si"] == 0
    fill_clear(pg, c["parts"][0]); fill(pg, c["parts"][0]); pg.click("#chk"); moved = cur(pg)["si"] == 1
    check(7, "prva dva zadatka dijeljenja idu korak po korak", c["g"] and len(steps) == 3 and "recipročan" in steps[0] and "pomnoži" in steps[1] and "skraćen" in steps[2] and guided == [0, 0, 1, 1, 0, 0], f"vođeni: {guided}")
    check(7, "pogrešan korak je označen i može se ispraviti", "Nije točno" in fb and same and moved, "")
    c = cur(pg); fill(pg, c["parts"][0], "unred"); pg.click("#chk"); c2 = cur(pg)
    check(7, "neskraćen umnožak prolazi, zatim se traži skraćen rezultat", c2["si"] == 2 and not c2["parts"][0]["raw"], "")
    solve(pg); bad_marks = pg.evaluate("(__mat.player().k.d2||{}).e")
    check(7, "vođeni zadatak s greškom u koraku broji se kao pogrešan", bad_marks == 1, "")
    go_home(pg)

    # ---------- 8. novi brojevi / stalni zadaci ----------
    def lesson_qs(st, i):
        start_lesson(pg, st, i); out = []
        for k in range(pg.evaluate("__mat.run().q.length")):
            out.append(cur(pg)["q"]); solve(pg)
        go_home(pg); return out
    a = lesson_qs("p", 0); b2 = lesson_qs("p", 0)
    check(8, "računski zadaci imaju nove brojeve, zadaci riječima isti tekst", a[:4] != b2[:4] and a[4:7] == b2[4:7], f"računski isti: {sum(x == y for x, y in zip(a[:4], b2[:4]))} od 4, riječima isti: {sum(x == y for x, y in zip(a[4:7], b2[4:7]))} od 3")
    fz = subprocess.run([sys.executable, str(pathlib.Path(__file__).with_name("fuzz_mat.py")), "500"], capture_output=True, text=True)
    check(8, "500 izvlačenja po tipu: pozitivno, nazivnik ≤ 100, bez dijeljenja nulom", fz.returncode == 0, fz.stdout.strip().splitlines()[-1] if fz.stdout.strip() else fz.stderr[-200:])
    ctx.close()

    # ---------- 9. i 10. svladano i ponavljanje ----------
    ctx, pg = new_page(b); pg.goto(URL); new_player(pg, "Mira")
    head = pg.inner_text(".mast .mh"); k0 = known(pg)
    start_lesson(pg, "m", 0); run_all(pg); k1 = known(pg); hs = pg.evaluate("p=>{p=__mat.player();return[p.k.m1.h,p.k.m2.h]}"); x1 = xp(pg)
    check(9, "Svladano je glavni broj na početnoj", "Svladano" in head and "0 / 45" in head.replace("\n", " "), head.replace("\n", " "))
    check(9, "dva točna u istoj lekciji ne povećavaju svladano", k0 == 0 and k1 == 0 and hs == [1, 1] and x1 == 50, f"svladano {k1}, pogodaka m1/m2: {hs}, bodova {x1}")
    pg.click("[data-a=rev]"); rq = pg.evaluate("__mat.run().q.map(x=>x.sk)"); qs = []
    while pg.locator("#task").count():
        qs.append(cur(pg)["q"]); solve(pg)
    k2 = known(pg)
    check(10, "Ponavljanje: do 8 zadataka iz završene lekcije", 0 < len(rq) <= 8 and set(rq) == {"m1", "m2"}, f"tipovi: {rq}")
    check(9, "točno u Ponavljanju: svladano raste", k2 == 2, f"svladano 0 → {k2}")
    go_home(pg); pg.click("[data-a=st][data-id=m]"); st_head = pg.inner_text(".panel .mast .mh").replace("\n", " ")
    check(9, "postaja prvo pokazuje Svladano", "Svladano" in st_head and "2 / 6" in st_head, st_head)
    pg.click("[data-a=home]")
    # sova u dva prolaza ne smije dati svladano
    start_lesson(pg, "k", 0)
    def owl_pass():
        c = cur(pg); pg.click("[data-a=owl]"); pg.click("[data-a=owlclose]")
        for part in c["parts"]: fill(pg, part)
        pg.click("#chk"); pg.click("#chk")
    owl_pass(); go_home(pg); start_lesson(pg, "k", 0); owl_pass()
    check(9, "sova u dva prolaza ne daje svladano", pg.evaluate("__mat.player().k.k1.h") == 0 and known(pg) == 2, "")
    go_home(pg)

    # ---------- 11. zadaci riječima ----------
    unlock(pg, "Lp1", "Lp2"); start_lesson(pg, "p", 2); c = cur(pg); labels = pg.locator("#task .pl").all_inner_texts(); solve(pg, advance=False); ok_w4 = "Točno" in pg.inner_text("#fb"); pg.click("#chk")
    solve(pg); c3 = cur(pg); lab3 = pg.locator("#task .pl").all_inner_texts(); solve(pg, advance=False); ok_w3 = "Točno" in pg.inner_text("#fb")
    check(11, "zadatak riječima ima rečenicu odgovora s praznim mjestom", c["sk"] == "w4" and labels[0].startswith("Odgovor:") and ok_w4, " ___ ".join(labels))
    check(11, "popust: iznos popusta i nova cijena", c3["sk"] == "w3" and "Popust iznosi" in lab3[0] and "Nova cijena" in lab3[2] and ok_w3, " ___ ".join(lab3))
    go_home(pg)

    # ---------- 12. dijagram i tablica ----------
    start_lesson(pg, "s", 0); solve(pg); solve(pg); c = cur(pg); tbl = pg.locator("#task table.ft").count(); solve(pg, advance=False)
    check(12, "relativna frekvencija kao skraćen razlomak iz tablice", c["sk"] == "s2" and tbl == 1 and c["parts"][0]["k"] == "f" and "Točno" in pg.inner_text("#fb"), "")
    go_home(pg); unlock(pg, "Ls1"); start_lesson(pg, "s", 1); c = cur(pg); svg = pg.locator("#task svg.chart rect").count(); solve(pg, advance=False)
    check(12, "očitavanje stupčastog dijagrama u tablicu frekvencija", c["sk"] == "s3" and svg == 5 and len(c["parts"]) == 5 and "Točno" in pg.inner_text("#fb"), f"stupaca: {svg}")
    pg.click("#chk"); solve(pg); solve(pg); solve(pg); c = cur(pg); opts = pg.locator("#task .opt svg").count(); solve(pg, advance=False)
    check(12, "odabir točnog od 3 dijagrama", c["sk"] == "s5" and opts == 3 and "Točno" in pg.inner_text("#fb"), "")
    go_home(pg)

    # ---------- 13. probni ispit ----------
    pg.click("[data-a=exam]"); pg.click("[data-a=examgo]")
    total = pg.evaluate("__mat.run().q.length"); no_owl = pg.locator("[data-a=owl]").count() == 0; fb_seen = False
    for i in range(total):
        for part in cur(pg)["parts"]: fill(pg, part, "ok" if i < 9 else "bad")
        pg.click("#chk")  # na ispitu se nakon odgovora odmah ide dalje
        if i < total - 1 and pg.locator("#fb .fb").count(): fb_seen = True
    res = pg.inner_text("#app"); pc = pg.inner_text("#expct"); wrong = pg.locator("#exw li").count()
    check(13, "12 zadataka, bez sove i bez povratne informacije", total == 12 and no_owl and not fb_seen, f"zadataka: {total}")
    check(13, "na kraju postotak točnih i popis za ponavljanje, bez ocjene", pc == "75 %" and wrong == 3 and "9 od 12" in res and "Ocjena" not in res and "ocjena:" not in res.lower(), f"{pc}, za ponavljanje: {wrong}")
    go_home(pg); ex_line = pg.inner_text("[data-a=exam]")
    check(13, "rezultat ispita vidi se na početnoj", "75 %" in ex_line, ex_line.replace("\n", " "))

    # ---------- 14. igrači ----------
    kn_m = known(pg); x_m = xp(pg)
    pg.click("[data-a=who]"); new_player(pg, "Vera", "4321")
    fresh = known(pg) == 0 and xp(pg) == 0 and pg.evaluate("Object.keys(__mat.player().l).length") == 0
    pg.reload(); pg.wait_for_selector(".pbtn"); rows = pg.locator(".pbtn .nm b").all_inner_texts()
    pg.click('.pbtn:has-text("Mira")'); asks_pin = pg.locator("#pin").count() == 1  # zadnja je igrala Vera, pa Mira mora upisati PIN
    pg.fill("#pin", "1234"); pg.click("#pf button"); pg.wait_for_selector("#sp:empty", state="attached")
    check(14, "dva igrača imaju odvojen napredak", fresh and set(rows) == {"Mira", "Vera"}, f"igrači: {rows}")
    check(14, "napredak ostaje nakon ponovnog otvaranja", asks_pin and known(pg) == kn_m and xp(pg) == x_m and kn_m > 0, f"svladano {known(pg)} (prije {kn_m}), bodova {xp(pg)} (prije {x_m})")
    ctx.close()

    # ---------- 15. oblak (lažni Firebase u memoriji) ----------
    FAM = "obitelji/VERA-W27B3H-5"
    def pin_hash(s):
        x = 7
        for ch in s: x = (x * 31 + ord(ch)) % 1000003
        r = ""; digs = "0123456789abcdefghijklmnopqrstuvwxyz"
        while x: r = digs[x % 36] + r; x //= 36
        return r or "0"
    STORE[FAM] = {"ts": 1, "zamjenice": {"order": ["p1700000000001"], "players": {"p1700000000001": {"name": "Vera", "pin": pin_hash("4321"), "av": "🐢", "xp": 429, "t": 5}}}}
    zam0 = json.dumps(STORE[FAM]["zamjenice"], sort_keys=True)
    ctxA, A = new_page(b, cloud=True); A.goto(URL); A.wait_for_selector('.pbtn:has-text("Vera")')
    A.click('.pbtn:has-text("Vera")'); asks = A.locator("#pin").count() == 1
    A.fill("#pin", "0000"); A.click("#pf button"); rejected = A.locator("#pin").count() == 1
    A.fill("#pin", "4321"); A.click("#pf button"); A.wait_for_selector(".mast"); seeded0 = known(A) == 0 and xp(A) == 0
    check(15, "profil iz zamjenica: isto ime i PIN, bez napretka", asks and rejected and seeded0, "krivi PIN odbijen, pravi PIN otvara profil")
    start_lesson(A, "m", 0); run_all(A); A.click("[data-a=rev]"); run_all(A); go_home(A); ka = known(A); xa = xp(A); A.wait_for_timeout(1500)
    keys = sorted({k for w in WRITES for k in w})
    only = all(k == "ts" or k.startswith("matematika.") for k in keys)
    check(15, "piše samo u polje matematika (i zajednički ts)", only and json.dumps(STORE[FAM]["zamjenice"], sort_keys=True) == zam0 and "matematika" in STORE[FAM], f"ključevi: {keys}")
    ctxB, B = new_page(b, cloud=True, size=(412, 915)); B.goto(URL); B.wait_for_selector('.pbtn:has-text("Vera")')
    row = B.inner_text('.pbtn:has-text("Vera")').replace("\n", " "); B.click('.pbtn:has-text("Vera")'); asksB = B.locator("#pin").count() == 1
    B.fill("#pin", "4321"); B.click("#pf button"); B.wait_for_selector(".mast")
    check(15, "drugi uređaj: isti igrač i svladano, uz PIN", asksB and known(B) == ka == 2 and xp(B) == xa and f"{ka} / 45" in row, f"na drugom uređaju: {row}")
    B.click("[data-a=who]"); new_player(B, "Tata", "1111"); start_lesson(B, "m", 0); run_all(B); go_home(B); start_lesson(B, "z", 0); run_all(B); go_home(B)
    more_pts = xp(B) > xa and known(B) == 0; B.click("[data-a=board]")  # Tata ima više bodova, ali ništa svladano
    order = B.locator("#ov .brow .nm b").all_inner_texts(); B.click("#ov [data-a=close]"); B.wait_for_timeout(1500)
    A.wait_for_function("__mat.db().order.length==2", timeout=8000); A.click("[data-a=board]"); orderA = A.locator("#ov .brow .nm b").all_inner_texts()
    check(15, "ljestvica po svladanom, a ne po bodovima; ista na oba uređaja", more_pts and order == ["Vera", "Tata"] and orderA == order, f"redoslijed: {order}; Tata ima više bodova, a 0 svladanih")
    ctxA.close(); ctxB.close()

    # ---------- math.js i app.js ne smiju jedno drugom pregaziti ime (npr. fsub, FAM) ----------
    SIG = "function(v){try{return typeof v==='function'?String(v):JSON.stringify(v,function(k,x){return typeof x==='function'?String(x):x})}catch(e){return 'kruzno'}}"
    node = subprocess.run(["node", "-e", "const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c);vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);const sig=" + SIG + ";const o={};for(const k of Object.keys(c))o[k]=sig(c[k]);process.stdout.write(JSON.stringify(o))", str(ROOT / "matematika/izvor/math.js")], capture_output=True, text=True, check=True)
    want = json.loads(node.stdout)
    ctx, pg = new_page(b); pg.goto(URL); got = pg.evaluate("names=>{var sig=" + SIG + ",o={};names.forEach(function(k){o[k]=sig(window[k])});return o}", list(want))
    clob = [k for k in want if want[k] != got.get(k)]
    check(18, "imena iz math.js nisu pregažena u app.js", not clob, f"provjereno {len(want)} imena" + (", pregaženo: " + ", ".join(clob) if clob else ""))
    ctx.close()

    # ---------- uski zaslon (mobitel) ----------
    ctx, pg = new_page(b, size=(360, 740)); pg.goto(URL); new_player(pg, "Uski"); unlock(pg, "Ld1", "Ld2"); start_lesson(pg, "d", 2); solve(pg); solve(pg)
    over = pg.evaluate("document.documentElement.scrollWidth>window.innerWidth")
    check(4, "na zaslonu 360 px nema vodoravnog pomicanja", not over, "")
    ctx.close(); b.close()

# ---------- ostale učilice nisu dirane ----------
diff = subprocess.run(["git", "-C", str(ROOT), "status", "--porcelain", "--", "hrvatski", "hrvatski-proba", "engleski", "geografija", "povijest", "vjezba"], capture_output=True, text=True).stdout.strip()
check(16, "mape ostalih učilica nisu mijenjane", diff == "", diff or "git: bez promjena u hrvatski/, hrvatski-proba/, engleski/, geografija/, povijest/, vjezba/")
check(17, "nema grešaka u konzoli", not ERRORS, "; ".join(ERRORS[:3]))

bad = [r for r in RESULTS if not r[2]]
print(f"\n{len(RESULTS) - len(bad)} od {len(RESULTS)} provjera prošlo")
sys.exit(1 if bad else 0)
