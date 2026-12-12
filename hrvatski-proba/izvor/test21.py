"""Prihvatni test 2.0 (cijela učilica u lekcijama, jezgra = bilježnica, bonus = udžbenik).
   Poziv: python3 test21.py <korijen s mapama hrvatski/ i hrvatski-proba/>"""
import http.server, threading, functools, json, sys, os
from playwright.sync_api import sync_playwright

root = sys.argv[1]
SHOT = '/home/claude/proto/v2/shots/'; os.makedirs(SHOT, exist_ok=True)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
H.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8772), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:8772/'

STATE = r"""() => { if(!window.R||!R) return {kind:'none', h2:(document.querySelector('.panel h2')||{}).textContent||''};
  var T=R.q[R.i]; if(T.card) return {kind:'card', h:T.card.h, bn:!!T.card.bn, i:R.i, n:R.q.length};
  var k=T.k; return {kind:(k.t==='tb'&&T.stg==='sen')?'sen':k.t, id:k.id, bn:!!k.bn, stg:T.stg, rq:T.rq||0, back:!!T.back, noask:!!T.noask, old:!!T.old, done:!!R.done, fix:!!R.fix, i:R.i, n:R.q.length,
    key:T.sq?T.sq[T.sx]:null, sx:T.sx, sqn:T.sq?T.sq.length:0, nbl:T.bl?T.bl.length:0, z:k.z||'', q:k.q||'',
    lbl:(document.querySelector('.lvl')||{}).textContent||'', hint:!!document.querySelector('.fld .hint'), ask:!!document.querySelector('button#askb'), noaskNote:!!document.querySelector('p#askb')} }"""

res = {}
errs = []
reqs = []

def st(pg): return pg.evaluate(STATE)

def right(pg, s=None):
    s = s or st(pg)
    if s['kind'] == 'card' or s.get('done'):
        pg.click('#chk'); return
    if s['kind'] == 'sen':
        pg.fill('#f_s', pg.evaluate("cellAcc(R.q[R.i].k,R.q[R.i].sq[R.q[R.i].sx])[0]")); pg.press('#f_s', 'Enter'); return
    if s['kind'] == 'ch':
        ix = pg.evaluate("R.q[R.i].opts.indexOf(R.q[R.i].k.a)")
        pg.click(f'.opt[data-id="{ix}"]'); return
    if s['kind'] == 'wr':
        pg.fill('#f_w', pg.evaluate("R.q[R.i].k.a[0]")); pg.click('#chk'); return
    if s['kind'] == 'tb':
        for c in pg.evaluate("R.q[R.i].bl"):
            el = pg.locator(f'#c_{c}')
            if el.is_enabled(): el.fill(pg.evaluate(f"cellAcc(R.q[R.i].k,'{c}')[0]"))
        pg.click('#chk'); return

def run_to_end(pg, log=None, limit=600):
    n = 0
    while n < limit:
        s = st(pg)
        if s['kind'] == 'none': return s
        if log is not None and not s.get('done'): log.append(s)
        right(pg, s); n += 1
    raise RuntimeError('petlja')

def rows(pg):
    return pg.evaluate("[].map.call(document.querySelectorAll('.step'),b=>({a:b.dataset.a,id:b.dataset.id,t:b.querySelector('b').textContent,les:b.classList.contains('les'),bon:b.classList.contains('bon'),lock:b.classList.contains('lock'),done:b.classList.contains('done'),cur:b.classList.contains('cur')}))")

def open_station(pg, sid):
    pg.evaluate(f"station(byId('{sid}'))")

def new_player(pg, name='Proba'):
    pg.fill('#pname', name); pg.fill('#npin', '1234'); pg.click('#nf button[type=submit]')
    pg.click('.avb >> nth=0'); pg.wait_for_timeout(200)

def hook(pg):
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'ERR_FAILED' not in m.text and errs.append('console: ' + m.text))
    pg.on('request', lambda r: reqs.append(r.url))
    pg.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page(); hook(pg)
    pg.goto(BASE + 'hrvatski-proba/index.html'); pg.wait_for_timeout(400)
    new_player(pg)
    ver = pg.evaluate('VERZIJA')
    pg.screenshot(path=SHOT + '01-karta.png', full_page=True)

    # ---------- 1: postaja 1 = lekcije, redom; mini test i bonus zaključani ----------
    pg.click('.stn[data-id="s1"]')
    r = rows(pg); les = [x for x in r if x['les'] and not x['bon']]; bon = [x for x in r if x['bon']]; duel = [x for x in r if not x['les']][0]
    bonh = pg.inner_text('.bonh')
    pg.screenshot(path=SHOT + '02-postaja1.png', full_page=True)
    pg.click('.step.les >> nth=1'); pg.wait_for_timeout(100); toast1 = pg.locator('.toast').last.inner_text() if pg.locator('.toast').count() else ''
    pg.click('.step.bon >> nth=0'); pg.wait_for_timeout(100); toast2 = pg.locator('.toast').last.inner_text() if pg.locator('.toast').count() else ''
    pg.click('.step:not(.les) >> nth=0'); pg.wait_for_timeout(100); toast3 = pg.locator('.toast').last.inner_text() if pg.locator('.toast').count() else ''
    counts = pg.evaluate("ST.map(S=>S.les.length+'+'+S.bon.length)")
    ok1 = len(les) == 13 and [x['lock'] for x in les] == [False] + [True] * 12 and duel['lock'] and len(bon) == 1 and bon[0]['lock'] and 'prethodnu lekciju' in toast1 and 'Bonus se otvara' in toast2 and 'Mini test se otvara' in toast3
    res['1 sve postaje u lekcijama, redom'] = (ok1 and counts == ['13+1', '3+2', '6+1', '4+0', '5+2', '6+2'],
        f"lekcije+bonus po postajama: {counts}; postaja 1: otvorena samo 1. lekcija, mini test i bonus zaključani („{toast1}”, „{toast2}”)")

    # ---------- 2: pravilo iz bilježnice pa odmah zadatak ----------
    pg.click('.step.les >> nth=0')
    s = st(pg); card_txt = pg.inner_text('.card')
    pg.screenshot(path=SHOT + '03-lekcija1-pravilo.png', full_page=True)
    pg.click('#chk'); s2 = st(pg)
    two_cards = pg.evaluate("ST.some(S=>S.les.concat(S.bon).some(L=>{var t=L[1].split(' ');return t.some((x,i)=>i>0&&/^[ci]/.test(x)&&/^[ci]/.test(t[i-1]))||!/^[ci]/.test(t[0])||/^[ci]/.test(t[t.length-1])}))")
    res['2 pravilo pa odmah zadatak'] = (s['kind'] == 'card' and 'Emil je plemenit i vedar dječak' in card_txt and 'promjenjive riječi koje zamjenjuju najčešće imenice' in card_txt and s2['kind'] == 'wr' and not two_cards,
        f"lekcija 1: kartica „{s['h']}” s rečenicom i definicijom iz bilježnice → zadatak {s2['id']} („{s2['q']}”); dvije kartice zaredom ili lekcija bez kartice na početku: {two_cards}")
    end = run_to_end(pg)
    pg.screenshot(path=SHOT + '04-lekcija1-gotova.png', full_page=True)
    h2_1 = end['h2']
    pg.click('button[data-a="les"]')            # Sljedeća lekcija ▶ → lekcija 2

    # ---------- 3 + 4: greška → konkretno objašnjenje; zadatak se vraća prije kraja lekcije ----------
    right(pg)                                   # kartica
    right(pg); pg.click('#chk')                 # 1. zadatak točno
    s = st(pg); wrong_id = s['id']; qtext = s['q']
    wix = pg.evaluate("(R.q[R.i].opts.indexOf(R.q[R.i].k.a)+1)%R.q[R.i].opts.length")
    pg.click(f'.opt[data-id="{wix}"]')
    fb = pg.inner_text('#fb'); ov_open = pg.evaluate("!!document.getElementById('ov').className"); why = pg.evaluate("R.q[R.i].k.why")
    pg.screenshot(path=SHOT + '05-greska-objasnjenje.png', full_page=True)
    res['3 konkretno objašnjenje greške'] = ('Točno je' in fb and why in fb and 'na kraju lekcije' in fb and not ov_open, f"„{qtext}”: {' '.join(fb.split())} | opća kartica otvorena: {ov_open}")
    pg.click('#chk')
    log = []; end = run_to_end(pg, log)
    ids = [x.get('id') for x in log]; back = [x for x in log if x.get('id') == wrong_id]
    res['4 pogrešan zadatak vraća se na kraju lekcije'] = (len(back) == 1 and ids[-1] == wrong_id and 'Još jednom' in back[0]['lbl'] and end['h2'] == 'Lekcija 2 gotova' and h2_1 == 'Lekcija 1 gotova',
        f"{wrong_id} ponovno kao zadnji u lekciji (oznaka „{back[0]['lbl'] if back else ''}”), zatim „{end['h2']}”")
    pg.click('button[data-a="les"]')            # lekcija 3: ja

    # ---------- 6: tablica kroz rečenice (ja), objašnjenja za krivi oblik, sova u rečenici ----------
    intro = st(pg); intro_txt = pg.inner_text('.card'); pg.screenshot(path=SHOT + '06-ja-uvod.png', full_page=True); pg.click('#chk')
    seen = [pg.inner_text('#s_sen') + ' | ' + pg.inner_text('#s_tag')]
    pg.screenshot(path=SHOT + '07-ja-recenica.png', full_page=True)
    right(pg)                                   # G dulji: mene
    pg.fill('#f_s', 'mene'); pg.press('#f_s', 'Enter')   # traži se „me”
    fb_long = ' '.join(pg.inner_text('#fb').split())
    pg.screenshot(path=SHOT + '08-ja-dulji-umjesto-kraceg.png', full_page=True)
    pg.fill('#f_s', 'me'); pg.press('#f_s', 'Enter')
    right(pg); right(pg)                        # D dulji, D kraći
    pg.fill('#f_s', 'meni'); pg.press('#f_s', 'Enter')   # A dulji: krivi padež
    fb_case = ' '.join(pg.inner_text('#fb').split())
    pg.fill('#f_s', 'mene'); pg.press('#f_s', 'Enter')
    pg.click('button#askb'); tip_sen = ' '.join(pg.inner_text('.sheet.ask .nent').split()); pg.screenshot(path=SHOT + '09-ja-sova-trag.png')
    pg.click('button[data-a="asksol"]'); sol_sen = ' '.join(pg.inner_text('.sheet.ask .nent').split()); pg.click('button[data-a="askclose"]')
    right(pg)                                   # A kraći nakon rješenja → vraća se
    nsen = 6; again = 0; noask_seen = False
    while True:
        s = st(pg)
        if s['kind'] != 'sen' or s.get('done'): break
        nsen += 1
        if 'još jednom' in pg.inner_text('#s_tag'): again += 1
        if s['noaskNote']: noask_seen = True
        right(pg, s)
    full_tbl = pg.evaluate("[].map.call(document.querySelectorAll('#s_tbl td.gv'),t=>t.textContent)")
    pg.screenshot(path=SHOT + '10-ja-slozena.png', full_page=True)
    pg.click('#chk'); s = st(pg)
    ok6 = ('„mene” je dulji (naglašeni) oblik, a ovdje se traži kraći.' in fb_long and '„meni” je oblik za dativ i lokativ, a ovdje se traži akuzativ.' in fb_case and again == 3 and noask_seen
           and 'mnom' in full_tbl and 'mnome' not in ' '.join(full_tbl) and s['kind'] == 'tb' and s['stg'] == 'hint' and s['nbl'] == 2 and 'Mene su pozvali na rođendan' in intro_txt)
    res['6 tablica kroz rečenice + objašnjenje krivog oblika'] = (ok6, f"8 rečenica + {again} ponovljene; „{fb_long[:60]}…”; „{fb_case[:66]}…”; sova u rečenici: „{tip_sen[:70]}…” → „{sol_sen}”; tablica kako piše u bilježnici (I: mnom); zatim tablica s 2 prazna polja")

    # ---------- 6b: greška u tablici s praznim poljima → objašnjenje uz polje ----------
    c0 = pg.evaluate("R.q[R.i].bl.slice().sort()[0]"); right_form = pg.evaluate(f"cellAcc(R.q[R.i].k,'{c0}')[0]")
    wrong_form = 'tebe' if right_form != 'tebe' else 'tebi'
    for c in pg.evaluate("R.q[R.i].bl"):
        pg.fill(f'#c_{c}', wrong_form if c == c0 else pg.evaluate(f"cellAcc(R.q[R.i].k,'{c}')[0]"))
    pg.click('#chk'); fb_tb = ' '.join(pg.inner_text('#fb').split())
    pg.screenshot(path=SHOT + '11-tablica-greska.png', full_page=True)
    pg.fill(f'#c_{c0}', right_form); pg.click('#chk'); pg.click('#chk')
    res['6b greška u tablici: objašnjenje uz polje'] = ('oblik zamjenice ti, a ovdje se traži oblik zamjenice ja' in fb_tb, fb_tb[:170])

    # ---------- 5: sova u dva koraka (trag za taj zadatak → rješenje → zadatak se vraća bez sove) ----------
    s = st(pg)                                  # wr 22: Mene → me
    pg.click('button#askb'); tip1 = ' '.join(pg.inner_text('.sheet.ask .nent').split()); tip_expected = pg.evaluate("R.q[R.i].k.tip")
    pg.screenshot(path=SHOT + '12-sova-trag.png')
    pg.click('button[data-a="asksol"]'); sol1 = ' '.join(pg.inner_text('.sheet.ask .nent').split()); pg.screenshot(path=SHOT + '13-sova-rjesenje.png')
    pg.click('button[data-a="askclose"]'); owl_id = s['id']
    right(pg); fb_owl = ' '.join(pg.inner_text('#fb').split()); pg.click('#chk')
    log = []; end = run_to_end(pg, log)
    last = log[-1]
    all_tips = pg.evaluate("ALL.every(k=>k.t==='tb'?!!k.fr:!!k.tip)")
    res['5 sova: trag pa rješenje, zadatak se vraća'] = (tip_expected in tip1 and 'Točno je: me' in sol1 and 'na kraju lekcije' in fb_owl and last['id'] == owl_id and last['noaskNote'] and all_tips,
        f"{owl_id}: trag „{tip1[:80]}…” → „{sol1[:60]}…”; vratio se zadnji, bez sove; svih {pg.evaluate('ALL.length')} zadataka ima svoj trag ili rečenice: {all_tips}")

    # ---------- ostatak postaje 1 + stupnjevitost ----------
    grad = {}
    def finish_station_lessons(sid, start=0):
        n = pg.evaluate(f"byId('{sid}').les.length")
        for li in range(start, n):
            open_station(pg, sid)
            pg.click(f'.step.les[data-a="les"][data-id="{sid}|{li}"]')
            lg = []; e = run_to_end(pg, lg)
            seq = [(x['kind'] if x['kind'] in ('card', 'sen') else x['kind'] + ':' + x['stg']) for x in lg]
            grad[f'{sid}|{li}'] = [x for i, x in enumerate(seq) if not (x == 'sen' and i and seq[i-1] == 'sen')]
            assert e['h2'] == f'Lekcija {li+1} gotova', (sid, li, e)
            if any(x.get('bn') for x in lg): errs.append(f'bonus u lekciji jezgre {sid}|{li}')
    finish_station_lessons('s1', 3)
    g4, g5 = grad['s1|3'], grad['s1|4']
    allg = all(g[:3] == ['card', 'sen', 'tb:hint'] for k, g in grad.items() if 'sen' in g)
    ok7 = g4 == ['card', 'sen', 'tb:hint', 'wr:head', 'tb:mid'] and allg and grad['s1|10'][1] == 'wr:hint' and grad['s1|10'][2] == 'wr:head'
    res['7 stupnjevita težina'] = (ok7, f"lekcija „ti”: {' → '.join(g4)}; lekcija „Kraći → dulji”: {' → '.join(grad['s1|10'][:4])} …")

    # ---------- 8: nakon svih lekcija: mini test, bonus i postaja 2 otvoreni; bonus ne koči ----------
    end_h = pg.inner_text('.panel'); pg.screenshot(path=SHOT + '14-sve-lekcije-gotove.png', full_page=True)
    open_station(pg, 's1'); r = rows(pg)
    duel = [x for x in r if not x['les']][0]; bon = [x for x in r if x['bon']]
    s2open = pg.evaluate("unlocked(1)")
    pg.screenshot(path=SHOT + '15-postaja1-gotova.png', full_page=True)
    xp0 = pg.evaluate("P.xp")
    pg.click('.step.bon >> nth=0'); s = st(pg); bcard = pg.inner_text('.lvl'); btitle = pg.inner_text('.lesh')
    pg.screenshot(path=SHOT + '16-bonus-kartica.png', full_page=True)
    lg = []; e = run_to_end(pg, lg)
    gain = pg.evaluate("P.xp") - xp0
    bonus_only = all(x.get('bn') for x in lg)
    pg.screenshot(path=SHOT + '17-bonus-gotov.png', full_page=True)
    open_station(pg, 's1'); bon2 = [x for x in rows(pg) if x['bon']]
    res['8 bonus iz udžbenika: neobavezan, na dnu postaje'] = (not duel['lock'] and not bon[0]['lock'] and s2open and 'Otvorile su se i bonus-lekcije' in end_h and s['kind'] == 'card' and bcard == 'Bonus iz udžbenika' and btitle.startswith('⭐ Bonus') and e['h2'] == 'Bonus gotov' and bonus_only and bon2[0]['done'] and gain >= 15,
        f"nakon 13 lekcija: mini test i postaja 2 otvoreni prije ijednog bonusa; bonus „{bon[0]['t']}”: samo bonus-zadaci ({len(lg)-1}), kraj „{e['h2']}”, +{gain} bodova, kvačica")

    # ---------- mini test 1 preko sučelja ----------
    pg.click('.step[data-a="duel"]')
    lg = []; e = run_to_end(pg, lg)
    duel1 = (e['h2'], [x['id'] for x in lg], any(x.get('bn') for x in lg))
    pg.screenshot(path=SHOT + '18-mini-test-pobjeda.png', full_page=True)

    # ---------- postaje 2–6: sve lekcije, bonusi, mini testovi ----------
    for sid in ['s2', 's3', 's4', 's5', 's6']:
        finish_station_lessons(sid)
        nb = pg.evaluate(f"byId('{sid}').bon.length")
        for bi in range(nb):
            open_station(pg, sid); pg.click(f'.step.bon[data-a="bon"][data-id="{sid}|{bi}"]')
            lg = []; e = run_to_end(pg, lg); assert e['h2'] == 'Bonus gotov', (sid, bi, e)
            if not all(x.get('bn') for x in lg): errs.append(f'jezgra u bonusu {sid}|{bi}')
        open_station(pg, sid)
        if sid == 's5': pg.screenshot(path=SHOT + '19-postaja5.png', full_page=True)
        pg.click('.step[data-a="duel"]'); lg = []; e = run_to_end(pg, lg)
        assert e['h2'] == 'Pobjeda nad Brkkom!', (sid, e)
        if any(x.get('bn') for x in lg): errs.append(f'bonus u mini testu {sid}')
    all_done = pg.evaluate("ST.map(S=>lesDone(S)+'/'+S.les.length+' ★'+stp(S.id).s).join(', ')")
    secret = pg.evaluate("ST.every(S=>stp(S.id).s>0)")

    # ---------- 9: mini test, ispit, vježba, ponavljanje i greške samo iz jezgre (mnogo izvlačenja) ----------
    stat = pg.evaluate("""()=>{var bad=[],n={duel:0,test:0,play:0,day:0,tbl:0};
      ST.forEach(function(S){for(var i=0;i<40;i++){startDuel(S);R.q.forEach(function(T){n.duel++;if(T.k.bn)bad.push('duel '+T.k.id)});
        runDel(S);startPlay(S);R.q.forEach(function(T){n.play++;if(T.k.bn)bad.push('play '+T.k.id)});runDel(S)}
        if(S.tbs.length){startTbl(S);R.q.forEach(function(T){n.tbl++;if(T.k.bn)bad.push('tbl '+T.k.id)})}});
      var sizes={};for(var j=0;j<60;j++){testStart();TS.tasks.forEach(function(T){n.test++;if(T.k.bn)bad.push('test '+T.k.id)});sizes[TS.tasks.length]=1}
      /* ponavljanje: svi zadaci (i bonus) viđeni jučer */
      var y=Date.now()-36*3600*1000;ALL.forEach(function(k){var r=rec(k.id);r.t=y;r.e=0});
      dayList().forEach(function(k){n.day++;if(k.bn)bad.push('day '+k.id)});
      /* greške: greška u svakom zadatku (i bonus) */
      ALL.forEach(function(k){rec(k.id).e=2});var er=errs().length,erb=errs().filter(function(k){return k.bn}).length;
      ALL.forEach(function(k){var r=rec(k.id);r.e=0;r.t=Date.now()});save();R=null;TS=null;home();
      return {bad:bad,n:n,sizes:Object.keys(sizes),er:er,erb:erb,core:CORE.length,all:ALL.length,known:CORE.filter(known).length}}""")
    res['9 mini test, ispit, vježba, ponavljanje, greške: samo bilježnica'] = (not stat['bad'] and stat['sizes'] == ['16'] and stat['erb'] == 0 and stat['er'] == stat['core'] and duel1[0] == 'Pobjeda nad Brkkom!' and not duel1[2],
        f"izvučeno zadataka: mini test {stat['n']['duel']}, mješovita vježba {stat['n']['play']}, probni ispit {stat['n']['test']} (uvijek 16), ponavljanje {stat['n']['day']}; bonus-zadataka među njima: {len(stat['bad'])}; u greške ulazi {stat['er']} od {stat['all']} (bonus: {stat['erb']})")

    # ---------- probni ispit preko sučelja ----------
    pg.click('.stn[data-a="test"]'); pg.wait_for_timeout(100)
    tasks = pg.evaluate("TS.tasks.map(function(T){var k=T.k;return{t:k.t,id:k.id,bn:!!k.bn,ix:k.t==='ch'?T.opts.indexOf(k.a):-1,a:k.t==='wr'?k.a[0]:'',bl:k.t==='tb'?T.bl.map(function(c){return[c,cellAcc(k,c)[0]]}):[]}})")
    for i, t in enumerate(tasks):
        n = i + 1
        if t['t'] == 'ch': pg.click(f'[data-id="{n}|{t["ix"]}"]')
        elif t['t'] == 'wr': pg.fill(f'#t{n}_w', t['a'])
        else:
            for c, v in t['bl']: pg.fill(f'#t{n}_{c}', v)
    pg.screenshot(path=SHOT + '20-ispit.png', full_page=True)
    pg.click('#sub'); grade = ' '.join(pg.inner_text('#fb').split())
    exam_ok = 'Ocjena: 5' in grade and len(tasks) == 16 and not any(t['bn'] for t in tasks)
    pg.click('#sub')

    # ---------- 10: greška u bonus-zadatku ne ulazi u „Ispravi greške” ----------
    e0 = pg.evaluate("errs().length")
    open_station(pg, 's2'); pg.click('.step.bon[data-a="bon"][data-id="s2|0"]'); right(pg)
    s = st(pg); wix = pg.evaluate("(R.q[R.i].opts.indexOf(R.q[R.i].k.a)+1)%R.q[R.i].opts.length"); pg.click(f'.opt[data-id="{wix}"]'); pg.click('#chk')
    lg = []; e = run_to_end(pg, lg)
    e1 = pg.evaluate("errs().length"); rec_e = pg.evaluate(f"rec('{s['id']}').m")
    res['10 greška u bonusu ne ulazi u greške'] = (e0 == e1 and s['bn'] and lg[-1]['id'] == s['id'] and rec_e >= 1, f"pogrešan bonus-zadatak {s['id']} vratio se na kraju bonus-lekcije; „Ispravi greške”: {e0} → {e1}")

    # ---------- 11: bilježnica 📒 i pomoć ----------
    pg.evaluate("home()"); pg.click('[data-a="album"]')
    pg.evaluate("document.querySelectorAll('details.nb').forEach(d=>d.open=true)")
    alb = pg.inner_text('.panel'); ntab = pg.locator('details.nb table.dt').count()
    pg.screenshot(path=SHOT + '21-biljeznica.png', full_page=True)
    pg.evaluate("home()"); pg.click('[data-a="help"]', force=True); helpt = pg.inner_text('.sheet.help'); pg.screenshot(path=SHOT + '22-pomoc.png'); pg.click('.sheet.help [data-a="close"] >> nth=0')
    res['11 bilježnica i pomoć'] = ('⭐ Bonus iz udžbenika' in alb and 'Sklonidba' in alb and ntab == 15 and 'Bonus iz udžbenika:' in helpt and 'Tablice kroz rečenice:' in helpt and 'Upoznaj pravila' not in helpt,
        f"Bilježnica: pravila + {ntab} tablica, bonus posebno označen; pomoć opisuje lekcije, rečenice i bonus")

    # ---------- 12: napredak lekcija preživljava spremanje i spajanje s oblakom ----------
    merge = pg.evaluate("""()=>{var a=sane({name:'A',t:5,st:{s1:{l:1,p:0,s:0,m:5,b:1}}}),c=sane({name:'A',t:9,st:{s1:{l:1,p:1,s:2,m:10,b:2},s2:{l:1,m:1}}});
      var x=mergeP(a,c),y=mergeP(c,a),old=sane({name:'S',st:{s1:{l:1,p:1,s:3}}});
      return {x:x.st.s1,same:JSON.stringify(x.st)===JSON.stringify(y.st),s2:x.st.s2,old:old.st.s1,junk:sane({name:'J',st:{s1:{m:'abc',b:-5}}}).st.s1}}""")
    pg.reload(); pg.wait_for_timeout(300)
    after = pg.evaluate("ST.map(S=>lesDone(S)+'/'+S.les.length+' ★'+stp(S.id).s).join(', ')")
    res['12 napredak lekcija: spremanje i oblak'] = (merge['x']['m'] == 15 and merge['x']['b'] == 3 and merge['x']['p'] == 1 and merge['x']['s'] == 2 and merge['same'] and merge['old'] == {'l': 1, 'p': 1, 's': 3, 'm': 0, 'b': 0} and merge['junk']['m'] == 0 and after == all_done,
        f"spajanje dvaju uređaja: lekcije {merge['x']['m']:04b} (5|10), bonus {merge['x']['b']:02b}, isto u oba smjera: {merge['same']}; nakon ponovnog učitavanja: {after}")

    # ---------- široki zaslon ----------
    ctx2 = b.new_context(viewport={'width': 820, 'height': 1180}, storage_state=ctx.storage_state())
    pw = ctx2.new_page(); hook(pw)
    pw.goto(BASE + 'hrvatski-proba/index.html'); pw.wait_for_timeout(300)
    pw.evaluate("doPick(DB.order[0])"); pw.wait_for_timeout(200)
    pw.evaluate("station(byId('s3'))"); pw.screenshot(path=SHOT + '30-tablet-postaja3.png', full_page=True)
    pw.click('.step.les[data-id="s3|2"]'); pw.click('#chk'); pw.fill('#f_s', 'mog'); pw.press('#f_s', 'Enter'); fb_moj = ' '.join(pw.inner_text('#fb').split())
    pw.screenshot(path=SHOT + '31-tablet-moj-recenica.png', full_page=True)
    pw.evaluate("R=null;station(byId('s5'))"); pw.click('.step.les[data-id="s5|1"]'); pw.click('#chk'); pw.fill('#f_s', 'čega'); pw.press('#f_s', 'Enter'); fb_tko = ' '.join(pw.inner_text('#fb').split())
    pw.screenshot(path=SHOT + '32-tablet-tko-recenica.png', full_page=True)
    ctx2.close()
    res['6c objašnjenja i u drugim tablicama'] = ('„mog” je kraći oblik, a ovdje se traži dulji.' in fb_moj and '„čega” je oblik zamjenice što, a ovdje se traži oblik zamjenice tko.' in fb_tko, f"moj: „{fb_moj[:75]}…”; tko/što: „{fb_tko[:80]}…”")

    # ---------- 13: prijelaz s 1.6 (za kasniju objavu Veri): ništa se ne zaključava, lekcije kreću od prve ----------
    ctx3 = b.new_context(viewport={'width': 390, 'height': 844})
    pm = ctx3.new_page(); hook(pm)
    pm.goto(BASE + 'hrvatski-proba/index.html'); pm.wait_for_timeout(200)
    pm.evaluate("""()=>{var v={};['s1-1','s1-9','s2-1','s3-10'].forEach(function(id){v[id]={h:2,e:0,m:0,t:Date.now()-3*86400000}});v['s1-26']={h:0,e:2,m:1,t:Date.now()-86400000};
      localStorage.setItem(KEY,JSON.stringify({cur:'p1234567',order:['p1234567'],players:{p1234567:{name:'Stara',pin:'',av:AVS[0],xp:900,rounds:20,v:v,st:{s1:{l:1,p:1,s:3},s2:{l:1,p:1,s:2},s3:{l:1,p:0,s:0}},boss:0,pis:0,t:Date.now()}}}))}""")
    pm.reload(); pm.wait_for_timeout(300)
    if pm.locator('.pbtn').count(): pm.click('.pbtn >> nth=0'); pm.wait_for_timeout(200)
    mig = pm.evaluate("({name:P.name,xp:P.xp,un:ST.map(function(S,i){return unlocked(i)?1:0}).join(''),nu:(nextUp()||{}).t,stars:totalStars(),er:errs().length,kn:CORE.filter(known).length})")
    pm.evaluate("station(byId('s1'))"); r1 = rows(pm); pm.screenshot(path=SHOT + '40-prijelaz-postaja1.png', full_page=True)
    pm.evaluate("station(byId('s3'))"); r3 = rows(pm)
    l1 = [x for x in r1 if x['les'] and not x['bon']]; l3 = [x for x in r3 if x['les'] and not x['bon']]
    d1 = [x for x in r1 if not x['les']][0]; d3 = [x for x in r3 if not x['les']][0]
    ok13 = (mig['name'] == 'Stara' and mig['xp'] == 900 and mig['un'] == '111000' and mig['stars'] == 5 and mig['nu'] == 'Osobne: lekcija 1 od 13' and mig['er'] == 1 and mig['kn'] == 4
            and not any(x['lock'] for x in l1) and not any(x['done'] for x in l1) and not d1['lock'] and d1['done'] and [x['lock'] for x in l3] == [False] + [True] * 5 and d3['lock'])
    res['13 prijelaz s 1.6 (stari napredak)'] = (ok13, f"igrač iz 1.6 (postaje 1–2 prođene, 3 započeta): bodovi {mig['xp']}, zvjezdice {mig['stars']}, otvorene postaje {mig['un']}, greške {mig['er']}, svladano {mig['kn']}; u postajama 1–2 sve lekcije otključane i mini test otvoren; sljedeće: „{mig['nu']}”")
    ctx3.close()

    # ---------- 14: Verina učilica netaknuta; proba odvojena ----------
    keys = pg.evaluate("Object.keys(localStorage)")
    ext = sorted(set(u.split('/')[2] for u in reqs if '127.0.0.1' not in u))
    pv = ctx.new_page(); hook(pv)
    pv.goto(BASE + 'hrvatski/index.html'); pv.wait_for_timeout(400)
    vver = pv.evaluate('VERZIJA'); vkey = pv.evaluate('KEY'); vplayers = pv.evaluate('Object.keys(DB.players).length'); vles = pv.evaluate("typeof stationLes")
    pv.close()
    res['14 Verina učilica netaknuta'] = (vver == 'Verzija 1.6 · 12. 12. 2026.' and vkey == 'verinZamjenice1' and vplayers == 0 and vles == 'undefined' and all('Proba' in k for k in keys) and not ext,
        f"/hrvatski/: „{vver}”, bez lekcija 2.0, igrača iz probe: {vplayers}; proba sprema pod: {', '.join(sorted(keys))}; vanjski zahtjevi s probe (oblak): {ext or 'nema'}")

    res['0 cijeli prolaz bez greške'] = (exam_ok and secret and not errs, f"{ver}; sve lekcije: {all_done}; probni ispit: {len(tasks)} zadataka, {grade[:40]}; greške u konzoli: {errs or 'nema'}")
    b.close()
srv.shutdown()

print('\n=== REZULTAT ===')
bad = 0
for k in sorted(res, key=lambda x: (int(''.join(c for c in x.split()[0] if c.isdigit())), x)):
    ok, ev = res[k]; bad += 0 if ok else 1
    print(('PROŠLO ' if ok else 'PALO   ') + k + '\n        ' + ev)
print('PALO:', bad)
json.dump({k: [v[0], v[1]] for k, v in res.items()}, open('/home/claude/proto/v2/test21.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump(grad, open('/home/claude/proto/v2/grad21.json', 'w', encoding='utf-8'), ensure_ascii=False)
