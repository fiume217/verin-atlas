import http.server, threading, functools, random, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, '/home/claude/proto')

root = sys.argv[1]; seeds = [int(x) for x in sys.argv[2:]] or [1, 2, 3]
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
H.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8773), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()

STATE = r"""() => { if(!window.R||!R) return {kind:'none', h2:(document.querySelector('.panel h2')||{}).textContent||''};
  var T=R.q[R.i]; if(T.card) return {kind:'card'};
  var k=T.k; return {kind:(k.t==='tb'&&T.stg==='sen')?'sen':k.t, id:k.id, stg:T.stg, rq:T.rq||0, done:!!R.done, fix:!!R.fix, key:T.sq?T.sq[T.sx]:null, sret:T.sq?(T.sret[T.sq[T.sx]]||0):0,
    ask:!!document.querySelector('button#askb'), i:R.i, n:R.q.length} }"""

def right_val(pg, s, c=None):
    if s['kind'] == 'sen': return pg.evaluate("cellAcc(R.q[R.i].k,R.q[R.i].sq[R.q[R.i].sx])[0]")
    if s['kind'] == 'wr': return pg.evaluate("R.q[R.i].k.a[0]")
    return pg.evaluate(f"cellAcc(R.q[R.i].k,'{c}')[0]")

def do_right(pg, s):
    if s['kind'] == 'sen': pg.fill('#f_s', right_val(pg, s)); pg.press('#f_s', 'Enter')
    elif s['kind'] == 'ch': pg.click(f'.opt[data-id="{pg.evaluate("R.q[R.i].opts.indexOf(R.q[R.i].k.a)")}"]')
    elif s['kind'] == 'wr': pg.fill('#f_w', right_val(pg, s)); pg.press('#f_w', 'Enter')
    else:
        for c in pg.evaluate("R.q[R.i].bl"):
            el = pg.locator(f'#c_{c}')
            if el.is_enabled(): el.fill(right_val(pg, s, c))
        pg.click('#chk')

def do_wrong(pg, s, rnd):
    junk = rnd.choice(['meni', 'tebe', 'xx', 'njih', 'mene', 'me', 'ti', 'koga', 'čega', 'mog', 'kojem', 'sebe', 'ovom'])
    if s['kind'] == 'sen':
        if pg.evaluate(f"senOk(R.q[R.i].k,R.q[R.i].sq[R.q[R.i].sx],'{junk}')"): junk = 'qq'
        pg.fill('#f_s', junk); pg.press('#f_s', 'Enter')
        pg.fill('#f_s', 'qq'); pg.press('#f_s', 'Enter')            # i ispravak krivo: samo se zatrese
        pg.fill('#f_s', right_val(pg, s)); pg.press('#f_s', 'Enter')
    elif s['kind'] == 'ch':
        ix = pg.evaluate("(R.q[R.i].opts.indexOf(R.q[R.i].k.a)+1)%R.q[R.i].opts.length"); pg.click(f'.opt[data-id="{ix}"]')
    elif s['kind'] == 'wr':
        pg.fill('#f_w', 'qq'); pg.click('#chk'); pg.fill('#f_w', right_val(pg, s)); pg.click('#chk')
    else:
        bl = pg.evaluate("R.q[R.i].bl"); bad = bl[0]
        for c in bl:
            el = pg.locator(f'#c_{c}')
            if el.is_enabled(): el.fill('qq' if c == bad else right_val(pg, s, c))
        pg.click('#chk'); pg.fill(f'#c_{bad}', right_val(pg, s, bad)); pg.click('#chk')

errs = []; stats = {'lekcija': 0, 'koraka': 0, 'krivo': 0, 'trag': 0, 'rjesenje': 0, 'vraceno_ok': 0, 'vraceno_fali': []}
with sync_playwright() as p:
    b = p.chromium.launch()
    for seed in seeds:
        rnd = random.Random(seed)
        ctx = b.new_context(viewport={'width': rnd.choice([390, 820]), 'height': 900})
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'seed {seed} pageerror: {e}'))
        pg.on('console', lambda m: m.type == 'error' and 'ERR_FAILED' not in m.text and errs.append(f'seed {seed} console: {m.text}'))
        pg.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
        pg.goto('http://127.0.0.1:8773/hrvatski-proba/index.html'); pg.wait_for_timeout(300)
        pg.fill('#pname', 'Fuzz'); pg.fill('#npin', '1111'); pg.click('#nf button[type=submit]'); pg.click('.avb >> nth=1')
        for sid, nles, nbon in pg.evaluate("ST.map(S=>[S.id,S.les.length,S.bon.length])"):
            for bon, li in [(0, i) for i in range(nles)] + [(1, i) for i in range(nbon)]:
                pg.evaluate(f"station(byId('{sid}'))")
                pg.click(f'.step.les[data-a="{"bon" if bon else "les"}"][data-id="{sid}|{li}"]')
                must_return = {}; seen = []
                for _ in range(400):
                    s = pg.evaluate(STATE)
                    if s['kind'] == 'none': break
                    if s['kind'] == 'card' or s['done']: pg.click('#chk'); continue
                    stats['koraka'] += 1
                    tag = s['id'] + ('/' + s['key'] if s['kind'] == 'sen' else '')
                    seen.append(tag)
                    if tag in must_return: must_return[tag] = True
                    r = rnd.random()
                    if r < 0.2:
                        stats['krivo'] += 1
                        if (s['kind'] == 'sen' and s['sret'] < 2) or (s['kind'] != 'sen' and s['rq'] < 2): must_return[tag] = False
                        do_wrong(pg, s, rnd)
                    elif r < 0.4 and s['ask']:
                        pg.click('button#askb')
                        if rnd.random() < 0.5:
                            stats['rjesenje'] += 1; pg.click('button[data-a="asksol"]')
                            if s['kind'] != 'sen' or s['sret'] < 2: must_return[tag] = False
                        else: stats['trag'] += 1
                        pg.click('button[data-a="askclose"]'); do_right(pg, s)
                    else: do_right(pg, s)
                else: raise RuntimeError(f'seed {seed} {sid} lekcija {li+1}: nema kraja')
                assert s['h2'] == ('Bonus gotov' if bon else f'Lekcija {li+1} gotova'), (seed, sid, li, s)
                stats['lekcija'] += 1
                for t, ok in must_return.items():
                    if ok: stats['vraceno_ok'] += 1
                    else: stats['vraceno_fali'].append((seed, sid, li + 1, t))
        fin = pg.evaluate("({lekcije:ST.map(S=>lesDone(S)+'/'+S.les.length).join(' '),bonus:ST.map(S=>S.bon.filter((x,i)=>bonDone(S,i)).length).join(''),otvoreno:ST.map((S,i)=>unlocked(i)?1:0).join(''),greske:errs().length,bonusUGreskama:errs().filter(k=>k.bn).length,xp:P.xp})")
        print('seed', seed, 'širina', pg.viewport_size['width'], '→', fin)
        ctx.close()
    b.close()
srv.shutdown()
print(stats); print('GREŠKE:', errs)
