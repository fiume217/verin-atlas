"""Tajna zamjenica 2.0: iz hrvatski/index.html (1.6) radi verziju u lekcijama (jezgra = bilježnica, bonus = udžbenik).
   Proba:  python3 patch21.py <ulaz 1.6 index.html> <content.js> <engine.js> <izlaz index.html>
   Uživo:  python3 patch21.py <ulaz 1.6 index.html> <content.js> <engine.js> <izlaz index.html> --live
   Uživo zadržava Verine igrače, oblak i adresu; mijenja se samo sadržaj i tijek (uz to treba podići ime predmemorije u sw.js)."""
import sys
src, contentjs, enginejs, out = sys.argv[1:5]
LIVE = '--live' in sys.argv[5:]
DATUM = '12. 12. 2026.'
s = open(src, encoding='utf-8').read()
JS = open(contentjs, encoding='utf-8').read() + open(enginejs, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f'Nađeno {n}x (očekivano {count}): {old[:110]!r}')
    s = s.replace(old, new)

# ---------- izdanje ----------
if LIVE:
    rep("var VERZIJA='Verzija 1.6 · 12. 12. 2026.';", "var VERZIJA='Verzija 2.1 · " + DATUM + "';")
    # (2.1) svi igrači kreću od nule: napredak stariji od ovog trenutka poništava se na svakom uređaju i u oblaku (imena, PIN-ovi i likovi ostaju)
    rep("var RESET_RS=0;", "var RESET_RS=1797104463947;")
    rep("var TBLK='verinZamjeniceTablice'", "var TBLK='verinZamjeniceTablice2'")
else:
    # proba: zasebna adresa, zasebni igrači, bez oblaka
    rep('<title>Tajna zamjenica</title>', '<title>Tajna zamjenica · proba</title>\n<meta name="robots" content="noindex">')
    rep('<link rel="stylesheet" href="fonts.css">', '<link rel="stylesheet" href="../hrvatski/fonts.css">')
    rep('<link rel="manifest" href="manifest.webmanifest">\n', '')
    rep('<link rel="icon" href="icon-192.png" type="image/png">', '<link rel="icon" href="../hrvatski/icon-192.png" type="image/png">')
    rep('<link rel="apple-touch-icon" href="apple-touch-icon.png">', '<link rel="apple-touch-icon" href="../hrvatski/apple-touch-icon.png">')
    rep("var VERZIJA='Verzija 1.6 · 12. 12. 2026.';", "var VERZIJA='Proba 2.0 (sve postaje u lekcijama) · " + DATUM + "';")
    rep("var KEY='verinZamjenice1',WLD='zamjenice';", "var KEY='verinZamjeniceProba2',WLD='zamjeniceProba'; /* proba: zasebni igrači, ništa se ne miješa s Verinom učilicom */")
    rep("var RUNK='verinZamjeniceRunda';", "var RUNK='verinZamjeniceProba2Runda';")
    rep("var DAYK='verinaZamjeniceDan'", "var DAYK='verinaZamjeniceProba2Dan'")
    rep("var TBLK='verinZamjeniceTablice'", "var TBLK='verinZamjeniceProba2Tablice'")
    rep("HELPK='verinaZamjenicePomoc'", "HELPK='verinaZamjeniceProba2Pomoc'")
    rep("'verinaZamjeniceZvuk'", "'verinaZamjeniceProbaZvuk'", 2)
    rep("try{fam=localStorage.getItem(FAM)||'';if(/^VERA-W27B3H(-[234])?$/.test(fam)){fam=DEF_FAM;localStorage.setItem(FAM,fam)}if(!fam&&localStorage.getItem(FAM+'Off')!=='1')fam=DEF_FAM}catch(e){}",
        "/* proba: bez oblaka i bez obiteljske ljestvice (fam ostaje prazan) */")
    rep("TITLE='Tajna zamjenica'", "TITLE='Tajna zamjenica · proba'")
    rep("'<h1>Tajna zamjenica</h1>'", "'<h1>Tajna zamjenica</h1><p class=\"p1\">PROBA 2.0 · sve postaje u lekcijama</p>'")

# ---------- CSS ----------
rep("@media (max-width:440px){.opts.pads{grid-template-columns:repeat(4,minmax(0,1fr))}.opt{font-size:16px}.dt td{font-size:16px}.dt td.pd{width:56px}}\n</style>",
"""@media (max-width:440px){.opts.pads{grid-template-columns:repeat(4,minmax(0,1fr))}.opt{font-size:16px}.dt td{font-size:16px}.dt td.pd{width:56px}}
/* (2.0) lekcije, tablica kroz rečenice, sova u dva koraka, bonus */
.lesh{font:800 14px/1.2 'Baloo 2',sans-serif;color:#0b6b57;margin-bottom:8px}
.step.les{grid-template-columns:44px 1fr auto;padding:8px 12px;margin-top:8px}
.step.les .ic{width:44px;height:44px;border-radius:14px;color:#fff;font:800 22px/1 'Baloo 2',sans-serif;text-shadow:0 2px 0 rgba(0,0,0,.2)}
.step.les b{font-size:17px}
.step.les.cur{border-color:#14a383;background:#effbf7}
.step.les.bon{background:#fffaf0;border-color:#f3dfae;box-shadow:0 4px 0 #f0e0b8}
.step.les.bon .ic{background:#f5b400;text-shadow:none;font-size:22px}
.bonh{margin:20px 0 0;font:800 18px/1.2 'Baloo 2',sans-serif;color:#8a6500}
.bonh small{display:block;font:700 13px/1.3 Nunito,sans-serif;color:var(--mut)}
.sgrid{display:grid;gap:4px 18px}
@media (min-width:640px){.sgrid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}
.sen.big2{font-size:24px;margin-top:2px}
.verb b{color:var(--ink);font-weight:800}
.stag{display:inline-block;font:700 14px/1.3 Nunito,sans-serif;color:#0b6b57;background:#e3f7f1;border-radius:10px;padding:4px 10px;margin:2px 0 0}
.stag b{font-weight:800}.stag .again{color:#8a1c14;font-weight:800}
table.dt.mini td{height:38px;font-size:16px}
.dt td.cur{background:#fff8e1;outline:3px dashed #e0b44a;outline-offset:-3px;text-align:center;color:#b8860b}
.dt td.pend{background:#f1f6f4}
.dt td.fx{background:#fff6d6}
.dt td.new{animation:fillc .7s both}
@keyframes fillc{from{background:#ffd84d;transform:scale(1.1)}to{background:#e3f7f1;transform:none}}
.cw{display:block;font-weight:700;font-size:14px;color:#6b2a25}
.sheet.ask .card ul{padding-left:20px}.sheet.ask .card li .gap{min-width:40px}
</style>""")

# ---------- podaci i nove funkcije: odmah iza tbByName (TK je već složen) ----------
anchor = "function tbByName(z){return ALL.filter(function(k){return k.t==='tb'&&k.z===z})[0]}\n"
rep(anchor, anchor + JS)

# ---------- ponuđeni odgovori: vrste uvijek istim redom; pitanje čiji/čija/čije ----------
rep("if(k.o===BLIZ||k.o===VRSTE6||k.o.length===3)return k.o.slice();", "if(k.o===BLIZ||k.o===VRSTE6||k.o===V4||k.o===V5||k.o.length===3)return k.o.slice();")
rep("isSet(k.o,['Koji?','Kakav?','Kolik?'])?'pit'", "isSet(k.o,['Koji?','Kakav?','Kolik?','Čiji?','Čija?','Čije?'])?'pit'")
rep("k.lv===6?'Sve vrste'", "k.lv===6?(k.o===VRSTE6?'Sve vrste':'Koja vrsta?')")

# ---------- tablica „tko i što”: padežna pitanja uz retke odala bi oblike (koga?, komu?), pa se tu ne prikazuju ----------
rep("h+='<tr><td class=\"pd\"><b>'+PADS[ri]+'</b><small>'+PADT[ri]+'</small></td>';", "h+='<tr><td class=\"pd\"><b>'+PADS[ri]+'</b><small>'+(k.ck==='pron'?'':PADT[ri])+'</small></td>';")

# ---------- zadatak: stanje za rečenice ----------
rep("  return T;\n}", "  if(k.t==='tb'&&T.stg==='sen'){T.sq=senCells(k);T.sx=0;T.sdone={};T.sfx={};T.sret={};T.sbad=0;T.shelp=0}\n  return T;\n}")

# ---------- napredak: lekcije (m) i bonus (b) kao bitovi; čuvaju se i spajaju s oblakom ----------
rep("function stp(id){if(!P.st[id])P.st[id]={l:0,p:0,s:0};return P.st[id]}", "function stp(id){if(!P.st[id])P.st[id]={l:0,p:0,s:0,m:0,b:0};return P.st[id]}")
rep("o.st[S.id]={l:x.l?1:0,p:x.p?1:0,s:Math.min(3,Math.max(0,num(x.s)))}", "o.st[S.id]={l:x.l?1:0,p:x.p?1:0,s:Math.min(3,Math.max(0,num(x.s))),m:(num(x.m)|0)&1073741823,b:(num(x.b)|0)&1073741823}")
rep("var x=src[k],y=o.st[k]||{l:0,p:0,s:0};o.st[k]={l:x.l||y.l?1:0,p:x.p||y.p?1:0,s:Math.max(x.s,y.s)}",
    "var x=src[k],y=o.st[k]||{l:0,p:0,s:0,m:0,b:0};o.st[k]={l:x.l||y.l?1:0,p:x.p||y.p?1:0,s:Math.max(x.s,y.s),m:(x.m|0)|(y.m|0),b:(x.b|0)|(y.b|0)}")

# ---------- jezgra (bilježnica) u brojanju, ponavljanju, greškama, vježbi i testovima ----------
rep("function pKnown(p){var n=0;ALL.forEach(", "function pKnown(p){var n=0;CORE.forEach(")
rep("function discovered(){return ALL.filter(function(k){return stp(k.S.id).l})}", "function discovered(){return CORE.filter(function(k){return stp(k.S.id).l})} /* (2.0) samo jezgra: bonus se ne ponavlja i ne ulazi u greške */")
rep("function lvl(S,l){return S.k.filter(function(k){return k.lv===l&&k.t!=='tb'})}", "function lvl(S,l){return S.k.filter(function(k){return k.lv===l&&k.t!=='tb'&&!k.bn})}")
rep("  for(var i=0;i<ST.length;i++){if(!unlocked(i))break;var S=ST[i],s=stp(S.id);\n    if(!s.l)return{S:S,a:'learn',t:S.sh+': upoznaj pravila'};if(!s.p)return{S:S,a:'play',t:S.sh+': vježba'};if(!s.s)return{S:S,a:'duel',t:S.sh+': mini test'}}",
    "  for(var i=0;i<ST.length;i++){if(!unlocked(i))break;var S=ST[i],s=stp(S.id),n=lesNext(S);\n    if(n<S.les.length)return{S:S,a:'les',t:S.sh+': lekcija '+(n+1)+' od '+S.les.length};if(!s.s)return{S:S,a:'duel',t:S.sh+': mini test'}}")
rep("p:Math.round(100*(s.l+s.p+(s.s?1:0))/3)", "p:Math.round(100*(2*lesDone(S)/S.les.length+(s.s?1:0))/3)")
rep("  var nk=ALL.filter(known).length;", "  var nk=CORE.filter(known).length;")
rep("<small>pravila · svladano '+nk+' / '+ALL.length+'</small>", "<small>pravila · svladano '+nk+' / '+CORE.length+'</small>")
rep("'<p class=\"foot\">Gradivo: udžbenik, str. 19–34, i Verina bilježnica.<br>", "'<p class=\"foot\">Gradivo: Verina bilježnica. Bonus: udžbenik, str. 19–34.<br>")
rep("svladano '+x.kn+'/'+ALL.length", "svladano '+x.kn+'/'+CORE.length", 2)

# ---------- postaja ----------
rep("function station(S){\n", "function station(S){\n  if(S.les){stationLes(S);return}\n")

# ---------- mješovita vježba (nakon lekcija): tablice pola pa iz glave, do 6 zamki ----------
rep("  if(tbs.length){q.push(mk(tbs[0],'hint'));q.push(mk(tbs[1]||tbs[0],'mid'))}", "  if(tbs.length){q.push(mk(tbs[0],'mid'));q.push(mk(tbs[1]||tbs[0],tbs[1]?'head':'mid'))}")
rep("  shuffle(lvl(S,5)).forEach(function(k){q.push(mk(k))});\n", "  shuffle(lvl(S,5)).slice(0,6).forEach(function(k){q.push(mk(k))});\n")

# ---------- prikaz zadatka ----------
rep("function show(){\n  var T=R.q[R.i],k=T.k,fg=fight();R.fix=false;R.done=false;",
    "function show(){\n  if(R.q[R.i].card){showLesCard(R.q[R.i]);return}\n  if(isSen(R.q[R.i])){showSen(R.q[R.i]);return}\n  var T=R.q[R.i],k=T.k,fg=fight();R.fix=false;R.done=false;")
rep("var lbl=(T.old?'Stari znanac · ':'')+", "var lbl=(R.mode==='les'&&(T.rq||T.back)?'Još jednom · ':'')+(T.old?'Stari znanac · ':'')+")
rep("else head='<div class=\"qh\"><span>'+Math.min(R.i+1,R.q.length)", "else head=lesTitle()+'<div class=\"qh\"><span>'+Math.min(R.i+1,R.q.length)")

# ---------- provjera ----------
rep("function check(){\n", "function check(){\n  if(isSen(R.q[R.i])){checkSen(R.q[R.i]);return}\n")
rep("function checkFix(){\n", "function checkFix(){\n  if(isSen(R.q[R.i])){checkSen(R.q[R.i]);return}\n")
# tablica s praznim poljima: uz svako krivo polje konkretno objašnjenje
rep("(može i: '+esc(f.acc.slice(1,f.acc.sh||f.acc.length).join(', '))+')</span>':'')+'</div>'}).join('');",
    "(može i: '+esc(f.acc.slice(1,f.acc.sh||f.acc.length).join(', '))+')</span>':'')+(k.t==='tb'&&k.fr?cellWhy(k,f.id.slice(2),t):'')+'</div>'}).join('');")
# nakon pokazanog rješenja zadatak se vraća (u svim načinima); nakon samog traga samo u mini testu i ponavljanju
rep("if(good&&T.peek&&backMode()){", "if(good&&T.peek&&(backMode()||T.peek>1)){")
rep("finishQ(false,'Dobro. Ovaj se zadatak vraća malo kasnije, a tada ga riješi bez pomoći.')",
    "finishQ(false,'Dobro. Ovaj se zadatak vraća '+(R.mode==='les'?'na kraju lekcije':'malo kasnije')+', a tada ga riješi bez pomoći.')")
rep("(isCh&&!good&&R.rqd?'<div class=\"mut\">Ovaj zadatak vratit će se još jednom.</div>':'')", "(isCh&&!good&&R.rqd?'<div class=\"mut\">Ovaj zadatak vratit će se još jednom'+(R.mode==='les'?', na kraju lekcije':'')+'.</div>':'')")
rep("finishQ(false,'Sad je točno.'+(R.rqd?' Zadatak će se vratiti još jednom.':''));", "finishQ(false,'Sad je točno.'+(R.rqd?' Zadatak će se vratiti još jednom'+(R.mode==='les'?', na kraju lekcije.':'.'):''));")

# ---------- kraj lekcije ----------
rep("  }else if(m==='tbl'){", "  }else if(m==='les'){\n    var fl=finishLes(S,miss,xp,hl);h=fl.h;say=fl.say;\n  }else if(m==='tbl'){")

# ---------- bilježnica (📒): pravila i tablice, bonus posebno ----------
rep("ST.forEach(function(S){var l=stp(S.id).l,nk=S.k.filter(known).length;", "ST.forEach(function(S){var l=stp(S.id).l,nk=S.core.filter(known).length;")
rep("(l?'svladano '+nk+' / '+S.k.length+' zadataka':'još nije otkriveno')", "(l?'svladano '+nk+' / '+S.core.length+' zadataka':'još nije otkriveno')")
rep("(l?S.cards.map(function(c){return '<h3>'+esc(c.h)+'</h3><div class=\"card\">'+cardHtml(c)+'</div>'}).join(''):'')", "(l?albumBody(S):'')")

# ---------- probni ispit: samo jezgra ----------
rep("  take(ALL.filter(function(k){return k.lv===5&&k.t!=='tb'}));\n  var l6=ALL.filter(function(k){return k.lv===6});take(l6);take(l6); /* (1.6) dvije vrste među svih šest */\n  var tasks=[mk(pick1(ALL.filter(function(k){return k.t==='tb'})),'head')].concat(shuffle(rest));",
    "  take(CORE.filter(function(k){return k.lv===5&&k.t!=='tb'}));\n  var l6=CORE.filter(function(k){return k.lv===6});take(l6);take(l6); /* dvije vrste zamjenica */\n  var tasks=[mk(pick1(CORE.filter(function(k){return k.t==='tb'})),'head')].concat(shuffle(rest)); /* (2.0) samo gradivo iz bilježnice */")

# ---------- sova ----------
rep("  if(T.noask)return '<p class=\"hn\" id=\"askb\">🦉 Sova ti je ovdje već pomogla. Sad riješi sama!</p>';",
    "  if(T.noask||(T.snoask&&T.snoask[T.sq[T.sx]]))return '<p class=\"hn\" id=\"askb\">🦉 Sova ti je ovdje već pomogla. Sad riješi sama!</p>';")
rep("<b>Ne znaš? Pitaj sovicu</b><small>'+(backMode()?", "<b>Ne znaš? Pitaj sovicu</b><small>'+(hasTip(T)?'prvo trag baš za ovaj zadatak, a ako ne ide, i rješenje':backMode()?")
rep("var T=R.q[R.i],k=T.k,S=k.S;if(T.noask)return;\n", "var T=R.q[R.i],k=T.k,S=k.S;if(T.noask)return;\n  if(hasTip(T)){openTip((isSen(T)?T.shelp:T.peek)>1?2:1);return}\n")

# ---------- dodiri ----------
rep("ask:openAsk,", "ask:openAsk,asksol:function(){openTip(2)},les:function(id){var p=String(id).split('|');sfx('tap');startLes(byId(p[0]),+p[1])},bon:function(id){var p=String(id).split('|');sfx('tap');startLes(byId(p[0]),+p[1],1)},lk3:function(){toast('🔒 Prvo završi prethodnu lekciju')},lk4:function(){toast('🔒 Mini test se otvara kad završiš sve lekcije')},lk5:function(){toast('🔒 Bonus se otvara kad završiš sve lekcije')},")
rep("lk:function(){toast('🔒 Prvo završi vježbu u prethodnoj postaji')},", "lk:function(){toast('🔒 Prvo završi lekcije u prethodnoj postaji')},")

# ---------- pomoć i opis bodova ----------
rep("    li('▶','Šest postaja, redom kao u udžbeniku:','osobne, povratna, posvojne, povratno-posvojna, upitne i pokazne zamjenice. Sljedeća se otvori kad završiš vježbu u prethodnoj. Mini test riješi kad budeš spremna: donosi slovo tajne riječi, a svih šest otvara probni ispit.')+",
    "    li('▶','Šest postaja, redom kao u bilježnici:','osobne, povratna, posvojne, povratno-posvojna, upitne i pokazne zamjenice. Sljedeća se otvori kad završiš sve lekcije u prethodnoj. Mini test riješi kad budeš spremna: donosi slovo tajne riječi, a svih šest otvara probni ispit.')+")
rep("    li('📝','Probni ispit','je sedma postaja: zadaci iz svih šest postaja, bez pomoći, s ocjenom na kraju.')+",
    "    li('📝','Probni ispit','je sedma postaja: zadaci iz svih šest postaja, samo gradivo iz bilježnice, bez pomoći, s ocjenom na kraju.')+")
rep("   '</ul><h3>3. Postaja u tri koraka</h3><ul class=\"jl\">'+\n"
    "    li('📖','Upoznaj pravila:','kartice iz udžbenika i bilježnice. Kasnije ih nađeš pod 📒 Bilježnica.')+\n"
    "    li('✏️','Vježba:','od lakših prema težima: prepoznaj zamjenicu, dopuni tablicu (prvo fale dva oblika, zatim pola), napiši oblik, odredi padež ili rod, broj i padež, i na kraju Brkkove zamke.')+\n"
    "    li('🤖','Mini test:','dvoboj s Brkkom, koji sve zamjenice brka. Tablicu sada pišeš cijelu iz glave. Točan odgovor je udarac njemu, a greška tebi uzima jedno od tri srca. Prekriženo u Brkkovu oblačiću je krivo!')+\n"
    "    li('📋','Vježbaj tablice:','u postaji s više tablica: sve tablice redom. Svaka ide uz trag, pa pola, pa iz glave.')+\n",
    "   '</ul><h3>3. Postaja: lekcije, mini test, bonus</h3><ul class=\"jl\">'+\n"
    "    li('📚','Lekcije:','svaka ima jedno kratko pravilo iz bilježnice i odmah zadatke o njemu, od lakših prema težima. Što pogriješiš, vrati se na kraju lekcije. Pravila kasnije nađeš pod 📒 Bilježnica.')+\n"
    "    li('🧩','Tablice kroz rečenice:','sklonidbu prvo složiš oblik po oblik u kratkim rečenicama. Zatim u tablici fale dva oblika, pa pola, a u mini testu je pišeš cijelu iz glave.')+\n"
    "    li('🤖','Mini test:','otvara se kad završiš sve lekcije. To je dvoboj s Brkkom, koji sve zamjenice brka. Točan odgovor je udarac njemu, a greška tebi uzima jedno od tri srca. Prekriženo u Brkkovu oblačiću je krivo!')+\n"
    "    li('⭐','Bonus iz udžbenika:','dodatne lekcije na dnu postaje. Nisu obavezne i ne pitaju se u mini testu ni na probnom ispitu, ali donose bodove.')+\n"
    "    li('📋','Vježbaj tablice','i 🔀 <b>Mješovita vježba</b>: za još vježbe kad su lekcije gotove.')+\n")
rep("    li('🦉','Ne znaš? Pitaj sovicu:','pokaže ti pravilo. U vježbi točan odgovor tada nosi +4. U mini testu i ponavljanju takav pogodak ne vrijedi: zadatak se vrati malo kasnije.')+",
    "    li('🦉','Ne znaš? Pitaj sovicu:','prvo da trag baš za taj zadatak (točan odgovor tada nosi +4). Ako ni to ne pomogne, pokaže rješenje, a zadatak se vrati da ga riješiš sama. U mini testu i ponavljanju zadatak se vrati već nakon traga.')+")
rep("    li('❌','Greška:','kod pisanja točan oblik napišeš još jednom, a zadatak se vraća. Ispravljen je kad ga dvaput riješiš točno bez pomoći (crveni gumb „Ispravi greške”).')+",
    "    li('❌','Greška:','dobiješ objašnjenje baš za tu grešku. Kod pisanja točan oblik napišeš još jednom, a zadatak se vraća. Ispravljen je kad ga dvaput riješiš točno bez pomoći (crveni gumb „Ispravi greške”).')+")
rep("    li('⭐','Bodovi:','napisano iz glave 10, odabrani odgovor 6, uz trag ili u dopunjavanju tablice 5, uz sovinu pomoć 4. Niz točnih donosi +5, a pobjeda nad Brkkom 30 do 50.')+",
    "    li('⭐','Bodovi:','napisano iz glave 10, odabrani odgovor 6, uz trag ili u dopunjavanju tablice 5, uz sovinu pomoć 4, oblik u rečenici 1. Niz točnih donosi +5, završena lekcija 10, bonus 15, a pobjeda nad Brkkom 30 do 50.')+")
rep("uz sovinu pomoć 4, niz točnih zaredom +5, pročitane kartice 10, završena vježba 15, ponavljanje 10,", "uz sovinu pomoć 4, oblik u rečenici 1, niz točnih zaredom +5, završena lekcija 10, bonus-lekcija 15, mješovita vježba 15, ponavljanje 10,")

open(out, 'w', encoding='utf-8').write(s)
print('OK', 'UŽIVO' if LIVE else 'proba', len(s))
