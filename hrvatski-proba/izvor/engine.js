/* ======================= (2.0) LEKCIJE: pravilo → odmah zadaci → pogrešni se vraćaju na kraju lekcije =======================
   Napredak postaje: m = bitovi završenih lekcija iz bilježnice, b = bitovi završenih bonus-lekcija, p = sve lekcije gotove (otvara mini test, bonus i sljedeću postaju). */
function lesBit(S,i){return !!((stp(S.id).m||0)&(1<<i))}
function bonDone(S,i){return !!((stp(S.id).b||0)&(1<<i))}
function lesDone(S){var n=0;for(var i=0;i<S.les.length;i++)if(lesBit(S,i))n++;return n}
function lesNext(S){for(var i=0;i<S.les.length;i++)if(!lesBit(S,i))return i;return S.les.length}
function lesOpen(S,i){return !!stp(S.id).p||i<=lesNext(S)}
function lesSteps(S,L){return L[1].split(' ').map(function(tok){
  if(tok==='cP')return{card:PADCARD};
  if(tok.charAt(0)==='c')return{card:S.cards[+tok.slice(1)]};
  if(tok.charAt(0)==='i')return{card:TK[S.id+'-'+tok.slice(1)].intro};
  var p=tok.split(':');return mk(TK[S.id+'-'+p[0]],p[1]||'head',p[1]==='mid')})}
function lesSub(L){var t=L[1].split(' '),nt=t.filter(function(x){return /^\d/.test(x)}).length;
  return t.some(function(x){return /:sen$/.test(x)})?'rečenice, pa tablica':'pravilo, pa '+zad(nt)}
function startLes(S,li,bon){
  if(!S)return;var L=(bon?S.bon:S.les)[li];
  if(!L||(bon?!stp(S.id).p:!lesOpen(S,li))){station(S);return}
  begin('les',S,lesSteps(S,L),{li:li,bon:bon?1:0,lt:L[0],senbad:0});
}
function lesTitle(){return R.mode==='les'?'<div class="lesh">'+(R.bon?'⭐ Bonus':'Lekcija '+(R.li+1))+' · '+esc(R.lt)+'</div>':''}
function lesHead(lbl){
  return lesTitle()+'<div class="qh"><span>'+Math.min(R.i+1,R.q.length)+' / '+R.q.length+'</span><span class="lvl">'+lbl+'</span><span id="xpc">⭐ '+R.xp+'</span></div><div class="prog"><b style="width:'+(100*R.i/R.q.length)+'%"></b></div>';
}
/* korak lekcije: kartica s pravilom; gumb vodi ravno na zadatak o tom pravilu */
function showLesCard(T){
  var c=T.card;R.fix=false;R.done=true;
  set(topBar(true)+'<div class="panel" style="margin-top:4px">'+lesHead(c.bn?'Bonus iz udžbenika':'Pravilo')+'<h2 class="mt">'+esc(c.h)+'</h2><div class="card">'+cardHtml(c)+'</div><div class="mt"><button class="btn" id="chk" data-a="act">Probaj ▶</button></div><div id="fb" aria-live="polite"></div></div>',quit);
}
/* kraj lekcije: napredak, bodovi i što je sljedeće */
function finishLes(S,miss,xp,hl){
  var sl=stp(S.id),li=R.li,bon=R.bon,NL=S.les.length,first,gain,allNow=false,i,nb=-1,btn,h,say;
  if(bon){first=!bonDone(S,li);if(first)sl.b=(sl.b||0)|(1<<li);gain=first?15:0}
  else{first=!lesBit(S,li);if(first){sl.m=(sl.m||0)|(1<<li);sl.l=1}gain=first?10:0;
    if(lesDone(S)>=NL){if(first)allNow=true;sl.p=1}}
  if(gain)addXp(gain);P.rounds++;save();sfx('win');if(allNow)confetti();
  var nx=lesNext(S),clean=!miss.length&&!R.senbad;
  if(bon)for(i=0;i<S.bon.length;i++)if(!bonDone(S,i)){nb=i;break}
  say=bon?'Bonus iz udžbenika je riješen. To je bilo i više od obaveznog!'
    :allNow?'Sve lekcije ove postaje su gotove! Brkko te čeka.'
    :clean?'Lekcija gotova bez greške!':'Lekcija gotova! Što nije išlo, već si ponovila.';
  if(bon)btn=nb>=0?'<button class="btn" data-a="bon" data-id="'+S.id+'|'+nb+'">⭐ Sljedeći bonus ▶</button>':'';
  else if(nx<NL)btn='<button class="btn" data-a="les" data-id="'+S.id+'|'+nx+'">'+(nx===li+1?'Sljedeća lekcija':'Lekcija '+(nx+1))+' ▶</button>';
  else if(!sl.s)btn='<button class="btn" data-a="duel" data-id="'+S.id+'">🤖 Na mini test</button>';
  else{var ns=ST[S.i+1];btn=ns?'<button class="btn" data-a="st" data-id="'+ns.id+'">Sljedeća postaja ▶</button>':''}
  h='<h2>'+(bon?'Bonus gotov':'Lekcija '+(li+1)+' gotova')+'</h2><div class="big">⭐ +'+(xp+gain)+'</div><div class="mut" style="margin:6px 0 12px">'+(clean?'Bez greške.':'')+hl+'</div>'+
    (miss.length?'<div class="mut">Vratilo se na kraju lekcije:</div><ul class="ml">'+missList(miss)+'</ul>':'')+
    (allNow&&S.bon.length?'<div class="tip">Otvorile su se i bonus-lekcije iz udžbenika ⭐. Nisu obavezne i ne pitaju se u mini testu ni na ispitu.</div>':'')+
    btn+'<div class="row"><button class="btn s" data-a="st" data-id="'+S.id+'">Sve lekcije</button><button class="btn s" data-a="home">Karta</button></div>';
  return{h:h,say:say};
}
/* ---------- tablica kroz rečenice: oblik po oblik u kratkoj rečenici, tablica se puni ---------- */
function senFrame(k,key){return (k.fr&&k.fr[key])||null}
function senCells(k){return cells(k).filter(function(c){return !(k.frskip&&k.frskip[c])})}
function senLabel(k,key){return k.ck==='pron'?k.cols[+key.split('_')[1]]:(k.pn||k.z)}
function senFull(k,key){var f=senFrame(k,key),a=cellAcc(k,key)[0];if(!f)return '<b>'+esc(a)+'</b>';
  if(f[0].indexOf('___')===0)a=a.charAt(0).toUpperCase()+a.slice(1);return esc(f[0]).replace('___','<b>'+esc(a)+'</b>')}
function normS(x){return String(x).toLowerCase().replace(/[.,!?;:„”"'()]/g,' ').trim().replace(/\s+/g,' ')}
function senOk(k,key,v){var no=(k.senx&&k.senx[key])||[],acc=cellAcc(k,key).filter(function(a){return no.indexOf(a)<0}),f=senFrame(k,key);return okW(acc,v)||(!!f&&acc.some(function(a){return normS(f[0].replace('___',a))===normS(v)}))} /* priznaje se i cijela prepisana rečenica */
function senTag(k,key){var p=key.split('_'),ri=+p[0],ci=+p[1],two=k.cols.length>1&&!!k.r[ri][1-ci],t='<b>'+PADS[ri]+'</b> · '+PADN[ri];
  if(two&&k.ck==='ls')t+=' · '+(ci?'kraći (nenaglašeni)':'dulji (naglašeni)')+' oblik';
  else if(two&&k.ck==='dk')t+=' · '+(ci?'kraći':'dulji')+' oblik';
  if(k.tagx)t+=' · '+k.tagx;
  return t}
function senTable(T){
  var k=T.k,cur=R.done?null:T.sq[T.sx];
  var h='<div class="tbw" id="s_tbl"><div class="tbt">'+esc(k.z)+'</div><table class="dt mini"><tr><th></th>'+k.cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr>';
  k.r.forEach(function(row,ri){
    h+='<tr><td class="pd"><b>'+PADS[ri]+'</b><small>'+(k.ck==='pron'?'':PADT[ri])+'</small></td>';
    row.forEach(function(c,ci){var key=ri+'_'+ci;
      if(!c)h+='<td class="na">–</td>';
      else if(key===cur)h+='<td class="cur">?</td>';
      else if(ri===0||T.sdone[key]||T.sfx[key]||(k.frskip&&k.frskip[key]))h+='<td class="gv'+(T.sfx[key]&&!T.sdone[key]?' fx':'')+(T.snew===key?' new':'')+'">'+esc(c.slice(0,c.sh||c.length).join(' / '))+'</td>';
      else h+='<td class="pend"></td>'});
    h+='</tr>'});
  return h+'</table></div>';
}
function showSen(T){
  R.fix=false;R.done=false;
  set(topBar(true)+'<div class="panel" style="margin-top:4px">'+lesHead('Rečenice · <span id="s_cnt"></span>')+
   '<div class="sgrid"><div><div class="verb mt">Upiši zamjenicu <b id="s_lab"></b> u pravom obliku:</div><div class="sen big2" id="s_sen"></div><div class="stag" id="s_tag"></div>'+
   '<label class="fld"><input id="f_s" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Oblik zamjenice"></label>'+
   '<div class="mt"><button class="btn" id="chk" data-a="act">Provjeri</button></div><div id="fb" aria-live="polite"></div></div>'+
   senTable(T)+'</div><div id="askw"></div></div>',quit);
  $('f_s').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();act()}};
  senPaint(T);
}
function senPaint(T){
  var k=T.k,key=T.sq[T.sx],i=$('f_s');
  $('s_lab').textContent=senLabel(k,key);
  $('s_sen').innerHTML=sentHtml(senFrame(k,key)[0]);
  $('s_tag').innerHTML=senTag(k,key)+(T.sret[key]?' · <span class="again">još jednom</span>':'');
  $('s_cnt').textContent=Math.min(T.sx+1,T.sq.length)+' / '+T.sq.length;
  $('s_tbl').outerHTML=senTable(T);T.snew=null;
  i.value='';i.className='';i.placeholder='';$('chk').textContent='Provjeri';
  $('askw').innerHTML=askBtn(T);
  i.focus();
}
function checkSen(T){
  var k=T.k,key=T.sq[T.sx],el=$('f_s'),v=el.value,f=senFrame(k,key);
  if(!normA(v)){shake(el);el.focus();return}
  if(!senOk(k,key,v)){ /* krivo: objašnjenje baš za taj oblik, pa ispravak */
    if(R.fix){shake(el);el.value='';el.focus();return}
    R.fix=true;T.sbad++;R.senbad=1;sfx('bad');
    var d=diag(k,key,v);
    $('fb').innerHTML='<div class="fb no">'+(d?'<div>'+d+'</div>':'')+'<div>'+esc(f[1])+' → '+senFull(k,key)+'</div><div class="mut">Upiši točan oblik. Ova rečenica dolazi još jednom na kraju.</div></div>';
    el.value='';el.classList.add('badI');el.placeholder='napiši točno';$('chk').textContent='Provjeri ispravak';$('askw').innerHTML='';el.focus();
    return;
  }
  $('fb').innerHTML='';
  if(R.fix||T.shelp>1){ /* nakon greške ili pokazanog rješenja: rečenica se vraća na kraj niza (najviše dvaput) */
    T.sfx[key]=1;
    if((T.sret[key]||0)<2){T.sret[key]=(T.sret[key]||0)+1;T.sq.push(key);if(T.shelp>1){T.snoask=T.snoask||{};T.snoask[key]=1}}
    else T.sdone[key]=1;
    sfx('ok');
  }else{
    T.sdone[key]=1;delete T.sfx[key];T.snew=key;
    if(!T.shelp){addXp(1);popText('+1')}
    sfx('ok');
  }
  save();R.fix=false;T.shelp=0;T.sx++;
  $('xpc').textContent='⭐ '+R.xp;
  if(T.sx<T.sq.length)senPaint(T);else senEnd(T);
}
function senEnd(T){
  var k=T.k;rec(k.id).t=Date.now();R.ok++;addXp(5);save();R.done=true;sfx('win');
  $('s_tbl').outerHTML=senTable(T);
  document.querySelector('.sgrid>div').innerHTML='<h2 class="mt">Sklonidba je složena!</h2><p class="hn" style="margin:0 0 10px">'+(T.sbad?'Oblike u kojima si pogriješila ponovila si na kraju. ':'Sve iz prve! ')+'Pogledaj tablicu još jednom: u sljedećem zadatku neka polja bit će prazna.</p><div class="mt"><button class="btn" id="chk" data-a="act">Dalje</button></div><div id="fb" aria-live="polite"></div>';
  $('askw').innerHTML='';$('xpc').textContent='⭐ '+R.xp;$('s_cnt').textContent=T.sq.length+' / '+T.sq.length;$('chk').focus();
}
/* što je učenik zapravo upisao: dulji umjesto kraćeg, oblik drugog padeža ili druge zamjenice */
function listHr(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' i '+a[a.length-1]}
function diag(k,key,typed){
  var v=normA(typed);if(!v)return '';
  var p=key.split('_'),ri=+p[0],ci=+p[1],q='„'+esc(v)+'”',has=function(c){return !!c&&okW(c,v)};
  if(k.cols.length>1&&has(k.r[ri][1-ci])){
    if(k.ck==='pron')return q+' je oblik zamjenice '+esc(k.cols[1-ci])+', a ovdje se traži oblik zamjenice '+esc(k.cols[ci])+'.';
    var n=k.ck==='ls'?[' (naglašeni)',' (nenaglašeni)']:['',''];
    return q+' je '+(ci?'dulji'+n[0]:'kraći'+n[1])+' oblik, a ovdje se traži '+(ci?'kraći':'dulji')+'.';
  }
  var rows=[];k.r.forEach(function(row,r2){if(r2!==ri&&row.some(has))rows.push(PADN[r2])});
  if(rows.length)return q+' je oblik za '+listHr(rows)+', a ovdje se traži '+PADN[ri]+'.';
  var o=k.S.k.filter(function(t){return t.t==='tb'&&t!==k&&t.r.some(function(row){return row.some(has)})})[0];
  if(o)return q+' je oblik zamjenice '+esc(o.pnx||o.pn||o.z)+', a ovdje se traži oblik zamjenice '+esc(k.pnx||senLabel(k,key))+'.';
  return '';
}
function cellWhy(k,key,typed){var d=diag(k,key,typed),f=senFrame(k,key);return (d||f)?'<span class="cw">'+(d?d+' ':'')+(f?esc(f[1])+' → '+senFull(k,key):'')+'</span>':''}
/* ---------- sova u dva koraka: trag baš za taj zadatak, pa rješenje ---------- */
function slova(n){return n+' '+(n%10===1&&n%100!==11?'slovo':'slova')}
function isSen(T){return !!T.k&&T.k.t==='tb'&&T.stg==='sen'}
function hasTip(T){var k=T.k;return !!k&&!!(k.t==='tb'?k.fr:k.tip)}
function tipHtml(T){
  var k=T.k;
  if(k.t!=='tb')return '<p>'+esc(k.tip)+'</p>';
  if(isSen(T)){var key=T.sq[T.sx],a=cellAcc(k,key)[0];
    return '<p>'+esc(senFrame(k,key)[1])+' Reci rečenicu naglas pa upiši što čuješ.</p><p>Oblik počinje slovom <b>'+esc(a.charAt(0))+'</b> i ima '+slova(a.length)+'.</p>'}
  return '<p>Za svako prazno polje reci rečenicu naglas pa upiši oblik koji čuješ:</p><ul>'+T.bl.slice().sort().map(function(c){var f=senFrame(k,c);return '<li><b>'+esc(cellName(k,c))+'</b>: '+(f?sentHtml(f[0]):'isti oblik kao u akuzativu')+'</li>'}).join('')+'</ul>';
}
function solHtml(T){
  var k=T.k;
  if(k.t!=='tb')return '<p class="ex">Točno je: <b>'+esc(k.t==='ch'&&k.o==='pad'?k.a+' ('+PADN[PADS.indexOf(k.a)]+')':ansText(k))+'</b></p>'+(k.why?'<p>'+esc(k.why)+'</p>':'');
  if(isSen(T)){var key=T.sq[T.sx];return '<p class="ex">'+esc(senFrame(k,key)[1])+' → '+senFull(k,key)+'</p>'}
  return '<p>Pogledaj cijelu tablicu, zapamti oblike koji ti fale pa ih upiši.</p>'+tblHtml(k);
}
function openTip(step){
  if(!R||R.fix||R.done)return;var T=R.q[R.i],k=T.k,sen=isSen(T);
  if(T.noask||(sen&&T.snoask&&T.snoask[T.sq[T.sx]]))return;
  if(sen)T.shelp=Math.max(T.shelp||0,step);else T.peek=Math.max(T.peek||0,step);
  if(R.helped.indexOf(k.id)<0)R.helped.push(k.id);sfx('tap');
  var sm=document.querySelector('#askb small');if(sm)sm.textContent=step>1?'sova je pokazala rješenje · zadatak se vraća':backMode()?'sova je dala trag · zadatak se vraća kasnije':'sova je dala trag · ako ne ide, pokaže i rješenje';
  if(fight()){R.anim='';R.say='Hej! Sova ti šapće? Nije fer! Bip!';refreshBoss()}
  var back=sen?'Ova rečenica dolazi još jednom na kraju, a tada je riješi bez sove.':R.mode==='les'?'Zadatak se vraća na kraju lekcije, a tada ga riješi bez sove.':'Zadatak se vraća malo kasnije, a tada ga riješi bez sove.';
  var ov=$('ov');BOARD=false;ASKO=true;ov.className='ov';
  ov.innerHTML='<div class="sheet ask" role="dialog" aria-modal="true" aria-label="Sova pomaže"><div class="nh">'+OWL+'<div><b>Sova Mudra</b><p>'+(step>1?'Evo rješenja. Pročitaj zašto, pa ga upiši.':'Evo traga baš za ovaj zadatak. Probaj!')+'</p></div></div>'+
   '<div class="nent"><small>'+(step>1?'Rješenje':'Trag')+'</small><div class="card">'+(step>1?solHtml(T):tipHtml(T))+'</div></div>'+
   (step>1?'<p class="hn">'+back+'</p><div class="mt"><button class="btn" data-a="askclose">Idem riješiti</button></div>'
          :'<div class="mt"><button class="btn" data-a="askclose">Pokušat ću</button></div><div class="row"><button class="btn s" data-a="asksol">Ne ide. Pokaži rješenje</button></div>')+'</div>';
  ov.scrollTop=0;
}
/* ---------- postaja: lekcije iz bilježnice, mini test, bonus iz udžbenika ---------- */
function stationLes(S){
  var s=stp(S.id),er=errs(S).length,nk=S.core.filter(known).length,N=S.les.length,nd=lesDone(S),nx=lesNext(S),open=!!s.p;
  function row(L,i,a,lock,done,bon,cur){return '<button class="step les'+(bon?' bon':'')+(lock?' lock':'')+(done?' done':'')+(cur?' cur':'')+'" style="--c:'+S.c+'" data-a="'+a+'" data-id="'+S.id+'|'+i+'"><span class="ic">'+(bon?'⭐':i+1)+'</span><span><b>'+esc(L[0])+'</b><small>'+lesSub(L)+'</small></span><span class="go">'+(lock?'🔒':done?'✓':'▶')+'</span></button>'}
  var rows=S.les.map(function(L,i){var op=open||i<=nx;return row(L,i,op?'les':'lk3',!op,lesBit(S,i),false,i===nx)}).join('');
  var bon=S.bon.length?'<div class="bonh">⭐ Bonus iz udžbenika<small>Nije obavezno. Ne pita se u mini testu ni na probnom ispitu.</small></div>'+S.bon.map(function(L,i){return row(L,i,open?'bon':'lk5',!open,bonDone(S,i),true,false)}).join(''):'';
  var shield=!open?'':er?'Ispravi greške iz ove postaje ('+er+') i dobivaš štit 🛡️':'Nemaš grešaka u ovoj postaji: štit 🛡️ je tvoj!';
  var h=topBar(true)+scene(esc(S.hook))+
   '<div class="panel"><h2>'+(S.i+1)+'. '+esc(S.n)+'</h2><div class="mut">Lekcije iz bilježnice: '+nd+' / '+N+' · svladano '+nk+' / '+S.core.length+' zadataka</div>'+rows+
   '<button class="step'+(open?'':' lock')+(s.s?' done':'')+'" style="--c:'+S.c+'" data-a="'+(open?'duel':'lk4')+'" data-id="'+S.id+'"><span class="ic">🤖</span><span><b>Mini test: Brkko</b><small>'+(s.s?'Najbolje: '+'★'.repeat(s.s)+'☆'.repeat(3-s.s)+'. Probaj za tri zvjezdice!':'Pobijedi Brkka i osvoji slovo „'+S.L+'”.')+'</small></span><span class="go">'+(open?(s.s?'✓':'▶'):'🔒')+'</span></button>'+
   (s.l&&S.tbs.length>1?'<button class="btn s mt" data-a="tbl" data-id="'+S.id+'" style="width:100%">📋 Vježbaj tablice ('+S.tbs.length+')</button>':'')+
   (open?'<button class="btn s mt" data-a="play" data-id="'+S.id+'" style="width:100%">🔀 Mješovita vježba</button>':'')+
   (shield?'<div class="tip mt">'+shield+'</div>':'')+
   (er?'<button class="btn red" data-a="errS" data-id="'+S.id+'">Ispravi greške postaje ('+er+')</button>':'')+
   bon+'</div>';
  set(h,home);
}
/* ---------- bilježnica: pravila i tablice; bonus iz udžbenika posebno označen ---------- */
function albumBody(S){
  function cards(bn){return S.cards.filter(function(c){return !!c.bn===bn}).map(function(c){return '<h3>'+(bn?'⭐ ':'')+esc(c.h)+'</h3><div class="card">'+cardHtml(c)+'</div>'}).join('')}
  function tabs(list){return list.map(function(k){return tblHtml(k)}).join('')}
  return cards(false)+(S.tbs.length?'<h3>Sklonidba</h3>'+tabs(S.tbs):'')+
    (S.bon.length?'<div class="bonh">⭐ Bonus iz udžbenika<small>Nije obavezno.</small></div>'+cards(true)+tabs(S.tbsB):'');
}
