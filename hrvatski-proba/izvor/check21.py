"""Provjera podataka 2.0: lekcije, tragovi, okviri rečenica, jezgra/bonus, usporedba s 1.6."""
import http.server, threading, functools, sys, json
from playwright.sync_api import sync_playwright
ROOT=sys.argv[1]; PAGE=sys.argv[2] if len(sys.argv)>2 else 'hrvatski-proba'
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT); H.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8771), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = r"""()=>{
 const out={err:[],info:[],st:[]};
 const E=m=>out.err.push(m), I=m=>out.info.push(m);
 ST.forEach(S=>{
  const inLes=new Set(), inBon=new Set();
  const walk=(list,bon)=>list.forEach((L,li)=>{
    const toks=L[1].split(' '); let prevCard=false;
    if(!/^[ci]/.test(toks[0]))E(S.id+' '+(bon?'bonus ':'lekcija ')+(li+1)+' ne počinje karticom');
    toks.forEach((tok,ti)=>{
      const nm=S.id+' '+(bon?'B':'L')+(li+1)+' ['+tok+']';
      if(tok==='cP'){ if(prevCard)E(nm+': dvije kartice zaredom'); prevCard=true; return }
      if(tok[0]==='c'){ const c=S.cards[+tok.slice(1)]; if(!c)E(nm+': nema kartice'); else if(!!c.bn!==bon)E(nm+': kartica '+(c.bn?'bonus':'jezgra')+' u '+(bon?'bonusu':'jezgri')); if(prevCard)E(nm+': dvije kartice zaredom'); prevCard=true; return }
      if(tok[0]==='i'){ const k=TK[S.id+'-'+tok.slice(1)]; if(!k||!k.intro)E(nm+': nema uvoda'); else if(!!k.bn!==bon)E(nm+': uvod bonus/jezgra'); if(prevCard)E(nm+': dvije kartice zaredom'); prevCard=true; return }
      prevCard=false;
      const p=tok.split(':'), k=TK[S.id+'-'+p[0]];
      if(!k){E(nm+': nema zadatka');return}
      if(p[1]&&['sen','hint','mid'].indexOf(p[1])<0)E(nm+': nepoznat korak');
      if(p[1]==='sen'&&(k.t!=='tb'||!k.fr))E(nm+': sen bez okvira');
      if((p[1]==='mid')&&k.t!=='tb')E(nm+': mid nije tablica');
      if(p[1]==='hint'&&k.t==='ch')E(nm+': hint na odabiru');
      if(!!k.bn!==bon)E(nm+': zadatak '+(k.bn?'bonus':'jezgra')+' u '+(bon?'bonus-lekciji':'lekciji jezgre'));
      (bon?inBon:inLes).add(k.id);
    });
    if(prevCard)E(S.id+' '+(bon?'B':'L')+(li+1)+': završava karticom');
  });
  walk(S.les,false); walk(S.bon,true);
  // kartice: svaka se koristi
  S.cards.forEach((c,i)=>{ const used=S.les.concat(S.bon).some(L=>L[1].split(' ').indexOf('c'+i)>=0); if(!used)E(S.id+' kartica '+i+' ('+c.h+') nije ni u jednoj lekciji') });
  S.k.forEach((k,j)=>{
    if(k.id!==S.id+'-'+(j+1))E('id '+k.id+' na mjestu '+(j+1));
    if(k.t==='tb'){
      if(!k.fr)E(k.id+': tablica bez okvira'); else cells(k).forEach(c=>{ if(!k.fr[c]&&!(k.frskip&&k.frskip[c]))E(k.id+': nema okvira za '+c); });
      if(k.fr)Object.keys(k.fr).forEach(c=>{ if(cells(k).indexOf(c)<0)E(k.id+': okvir za nepostojeće polje '+c); if((k.fr[c][0].match(/___/g)||[]).length!==1)E(k.id+': okvir '+c+' nema točno jednu crtu') });
      if(!k.intro)E(k.id+': tablica bez uvoda');
      const used=S.les.concat(S.bon).some(L=>L[1].split(' ').indexOf(k.id.split('-')[1]+':sen')>=0); if(!used)E(k.id+': tablica nije ni u jednoj lekciji (sen)');
    }else{
      if(!k.tip)E(k.id+': nema traga');
      if(k.t==='ch'){ const o=k.o==='pad'?PADS:k.o==='os'?OSOBE:k.o; if(o.indexOf(k.a)<0)E(k.id+': odgovor nije među ponuđenima'); if(new Set(o).size!==o.length)E(k.id+': dupli odgovori') }
      if(k.t==='wr'){ if(!k.a.length||!k.a[0])E(k.id+': nema odgovora'); if(!/___/.test(k.q))E(k.id+': wr bez crte') }
      if(k.bn&&!inBon.has(k.id))E(k.id+': bonus zadatak nije ni u jednoj bonus-lekciji');
    }
    if(!k.why&&k.t!=='tb')E(k.id+': nema objašnjenja');
  });
  const core=S.k.filter(k=>!k.bn), notIn=core.filter(k=>k.t!=='tb'&&!inLes.has(k.id)).map(k=>k.id.split('-')[1]);
  out.st.push({id:S.id,n:S.n,all:S.k.length,core:core.length,bonus:S.k.length-core.length,les:S.les.length,bon:S.bon.length,tbs:S.tbs.length,tbsB:S.tbsB.length,
    steps:S.les.map(L=>L[1].split(' ').length), notInLesson:notIn.join(','),
    lv:[1,3,4,5,6].map(l=>l+':'+lvl(S,l).length).join(' ')});
 });
 out.total={all:ALL.length,core:CORE.length};
 out.tasks=ALL.map(k=>({id:k.id,t:k.t,lv:k.lv,bn:k.bn?1:0,q:k.t==='tb'?k.z:k.q,a:k.t==='ch'?k.a:k.t==='wr'?k.a.join('|'):k.r.map(r=>r.map(c=>c?c.slice(0,c.sh).join('/')+(c.length>c.sh?'~'+c.slice(c.sh).join('/'):''):'-').join(';')).join(' | '),o:k.t==='ch'?(k.o==='pad'?'pad':k.o==='os'?'os':k.o.join('/')):'',why:k.why||'',tip:k.tip||''}));
 return out;
}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
    pg.goto(f'http://127.0.0.1:8771/{PAGE}/index.html'); pg.wait_for_timeout(400)
    out = pg.evaluate(JS)
    old = None
    if PAGE!='hrvatski':
        pg2=b.new_page(); pg2.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
        pg2.goto('http://127.0.0.1:8771/hrvatski/index.html'); pg2.wait_for_timeout(400)
        old = pg2.evaluate("()=>ALL.map(k=>({id:k.id,t:k.t,lv:k.lv,q:k.t==='tb'?k.z:k.q,a:k.t==='ch'?k.a:k.t==='wr'?k.a.join('|'):'',o:k.t==='ch'?(k.o==='pad'?'pad':k.o==='os'?'os':k.o.join('/')):''}))")
    b.close()
srv.shutdown()
print('JS greške:', errs or 'nema')
print('GREŠKE PODATAKA:', len(out['err'])); [print('  !', e) for e in out['err']]
for S in out['st']: print(S)
print('ukupno', out['total'])
json.dump(out['tasks'], open('/home/claude/proto/v2/tasks21.json','w',encoding='utf-8'), ensure_ascii=False, indent=0)
if old:
    new={t['id']:t for t in out['tasks']}; ch=0
    for o in old:
        n=new.get(o['id'])
        if not n: print('  !! NESTAO', o['id']); continue
        if n['t']!=o['t'] or n['lv']!=o['lv']: print('  !! TIP/RAZINA', o['id'], o['t'], o['lv'], '->', n['t'], n['lv'])
        if o['t']!='tb' and (n['q']!=o['q'] or n['a']!=o['a'] or n['o']!=o['o']):
            ch+=1; print('  izmijenjen', o['id'], '|', o['q'], '=>', o['a'], '  -->  ', n['q'], '=>', n['a'], ('['+n['o']+']' if n['o']!=o['o'] else ''))
        if o['t']=='tb' and n['q']!=o['q']: print('  tablica preimenovana', o['id'], o['q'], '->', n['q'])
    print('starih zadataka', len(old), 'novih', len(out['tasks'])-len(old), 'izmijenjenih', ch)
