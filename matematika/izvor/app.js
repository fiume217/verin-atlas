var VERZIJA='Verzija 1.0 · 15. 12. 2026.';
var OWL='<svg class="owl" viewBox="0 0 120 130" aria-hidden="true"><polygon points="28,40 38,22 48,44" fill="#a86f38"/><polygon points="92,40 82,22 72,44" fill="#a86f38"/><ellipse cx="60" cy="70" rx="40" ry="44" fill="#c98b4f"/><ellipse cx="22" cy="74" rx="9" ry="26" fill="#a86f38"/><ellipse cx="98" cy="74" rx="9" ry="26" fill="#a86f38"/><ellipse cx="60" cy="84" rx="25" ry="27" fill="#f6e3c4"/><circle cx="44" cy="58" r="15" fill="#fff"/><circle cx="76" cy="58" r="15" fill="#fff"/><circle cx="46" cy="59" r="7" fill="#1b1a1f"/><circle cx="74" cy="59" r="7" fill="#1b1a1f"/><circle cx="48" cy="56" r="2.4" fill="#fff"/><circle cx="76" cy="56" r="2.4" fill="#fff"/><polygon points="60,64 53,75 67,75" fill="#ffc21a"/><ellipse cx="48" cy="114" rx="9" ry="4" fill="#ff9a1a"/><ellipse cx="72" cy="114" rx="9" ry="4" fill="#ff9a1a"/></svg>';
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* ---------- igrači i pohrana (isti način kao u ostalim učilicama) ----------
   Napredak: k[tip] = {h: broj prolaza u kojima je tip riješen točno bez sove (najviše 2), p: prolaz u kojem je zadnji put brojen,
   e: zadnji put pogrešno, t: vrijeme}; l[lekcija] = koliko je puta završena; ex = probni ispit.
   Tip zadatka je SVLADAN kad je h = 2: točno bez sove u dva različita prolaza (lekcija, ponavljanje ili probni ispit). */
var KEY='verinaMatematika1',WLD='matematika';
var AVS=['🐢','🦔','🐿️','🦦','🦥','🐞','🦋','🐬','🦜','🦩','🐳','🦒','🦘','🐝','🐹','🐰'],OLDAV=['🦊','🐱','🐶','🐼','🐸','🦄','🐯','🐙','🦁','🐧','🐨','🐵'];
var IDOK=/^p[0-9]{6,20}$/;
function num(x){x=+x;return isFinite(x)?x:0}
function pct(x){return Math.min(100,Math.max(0,num(x)|0))}
function blank(){return{name:'',pin:'',av:'',xp:0,t:0,k:{},l:{},ex:null}}
function sane(p){ /* sve što dolazi s diska ili iz oblaka prolazi ovuda: samo poznata polja, brojevi su brojevi */
  var o=blank();if(!p||typeof p!=='object')return o;
  o.name=String(p.name||'').trim().slice(0,16);o.pin=String(p.pin||'').slice(0,12);o.av=AVS.indexOf(p.av)>=0||OLDAV.indexOf(p.av)>=0?p.av:'';
  o.xp=Math.max(0,num(p.xp));o.t=num(p.t);if(p.rs)o.rs=num(p.rs);
  var k=p.k&&typeof p.k==='object'?p.k:{};
  Object.keys(k).forEach(function(id){var x=k[id];if(SK.hasOwnProperty(id)&&x&&typeof x==='object')o.k[id]={h:Math.min(2,Math.max(0,num(x.h)|0)),p:num(x.p),e:x.e?1:0,t:num(x.t)}});
  var l=p.l&&typeof p.l==='object'?p.l:{};
  Object.keys(l).forEach(function(id){if(LES.hasOwnProperty(id)){var n=Math.max(0,num(l[id])|0);if(n)o.l[id]=n}});
  var e=p.ex;if(e&&typeof e==='object')o.ex={l:pct(e.l),b:pct(e.b),n:Math.max(0,num(e.n)|0),t:num(e.t),w:(Array.isArray(e.w)?e.w:[]).filter(function(x){return SK.hasOwnProperty(x)}).slice(0,12)};
  return o;
}
var DB={cur:null,players:{},order:[]};
try{(function(){
  var raw=JSON.parse(localStorage.getItem(KEY)||'null');if(!raw||typeof raw.players!=='object'||!raw.players)return;
  Object.keys(raw.players).forEach(function(id){if(!IDOK.test(id))return;var p=sane(raw.players[id]);if(p.name)DB.players[id]=p});
  (Array.isArray(raw.order)?raw.order:[]).forEach(function(id){if(DB.players.hasOwnProperty(id)&&DB.order.indexOf(id)<0)DB.order.push(id)});
  Object.keys(DB.players).forEach(function(id){if(DB.order.indexOf(id)<0)DB.order.push(id)});
  if(typeof raw.cur==='string'&&DB.players.hasOwnProperty(raw.cur))DB.cur=raw.cur;
})()}catch(e){}
var P=DB.cur?DB.players[DB.cur]:blank(); /* napredak igrača koji upravo igra */
function store(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function save(){if(!DB.cur)return;P.t=Date.now();DB.players[DB.cur]=P;store();if(fam){dirty[DB.cur]=1;dirty._o=1;pushSoon()}}
function touch(id){var p=DB.players[id];if(!p)return;p.t=Date.now();store();if(fam){dirty[id]=1;dirty._o=1;pushSoon()}}
function pKnown(p){var n=0;SKL.forEach(function(s){var r=p.k[s.id];if(r&&r.h>=2)n++});return n}
function ranking(){ /* svi igrači; prvo po svladanom, zatim po bodovima */
  return DB.order.filter(function(id){return DB.players[id]}).map(function(id,k){var p=DB.players[id];return{id:id,k:k,p:p,xp:p.xp||0,kn:pKnown(p)}})
    .sort(function(a,b){return b.kn-a.kn||b.xp-a.xp||a.k-b.k});
}
/* PIN: isti način i isti glavni PIN za roditelja kao u ostalim učilicama */
var AUTHK='verinAuth_'+KEY,PINM='1hcp';
function pinHash(p){var x=7,s=String(p);for(var i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))%1000003;return x.toString(36)}
function authName(){try{return localStorage.getItem(AUTHK)||''}catch(e){return ''}}
function setAuth(p){try{localStorage.setItem(AUTHK,p.name.trim().toLowerCase())}catch(e){}}
function canUse(id){var p=DB.players[id];return !!p&&(!p.pin||authName()===p.name.trim().toLowerCase())}

/* ---- Oblak: ista obitelj i isti Firebase kao ostale učilice; ova igra PIŠE SAMO u polje 'matematika' (i zajednički ts) ---- */
var FBC={apiKey:"AIzaSyBz7B7e0RScUkrhwSPMvi3NowpdvsLM5XY",authDomain:"verin-atlas.firebaseapp.com",projectId:"verin-atlas",storageBucket:"verin-atlas.firebasestorage.app",messagingSenderId:"776359473099",appId:"1:776359473099:web:4e82665a996c673b0b904e"};
var FAM='verinObitelj',DEF_FAM='VERA-W27B3H-5',fam='';
try{fam=localStorage.getItem(FAM)||'';if(/^VERA-W27B3H(-[234])?$/.test(fam)){fam=DEF_FAM;localStorage.setItem(FAM,fam)}if(!fam&&localStorage.getItem(FAM+'Off')!=='1')fam=DEF_FAM}catch(e){}
var fref=null,fsub=null,pushT=null,syncSt=fam?'spajam':'off',dirty={},firstSnap=true;
function stab(o){if(Array.isArray(o))return '['+o.map(stab).join(',')+']';if(o&&typeof o==='object')return '{'+Object.keys(o).sort().map(function(k){return JSON.stringify(k)+':'+stab(o[k])}).join(',')+'}';return JSON.stringify(o)}
function clone(o){return JSON.parse(JSON.stringify(o))}
function newer(x,y){return x.t>y.t||(x.t===y.t&&stab(x)>=stab(y))}
function loadJs(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function mergeP(a,b){ /* a = ovaj uređaj, b = oblak; rezultat je isti kojim god redom stigli */
  var ra=a.rs||0,rb=b.rs||0;
  if(ra!==rb)return clone(ra>rb?a:b); /* „Ispočetka” pobjeđuje stariji napredak */
  var o=clone(newer(a,b)?a:b); /* ime, PIN i lik: od novijeg */
  o.k={};
  [a.k,b.k].forEach(function(src){Object.keys(src).forEach(function(id){var x=src[id],y=o.k[id];if(!y||(x!==y&&newer(x,y)))o.k[id]={h:x.h,p:x.p,e:x.e,t:x.t}})});
  o.l={};
  [a.l,b.l].forEach(function(src){Object.keys(src).forEach(function(id){o.l[id]=Math.max(o.l[id]||0,src[id])})});
  var ea=a.ex,eb=b.ex;o.ex=!ea?(eb?clone(eb):null):!eb?clone(ea):clone(newer(ea,eb)?ea:eb);
  if(ea&&eb){o.ex.b=Math.max(ea.b,eb.b);o.ex.n=Math.max(ea.n,eb.n)}
  o.xp=Math.max(a.xp,b.xp);o.t=Math.max(a.t,b.t);
  return o;
}
function seedFrom(d,rem){ /* imena, PIN-ovi i likovi iz Tajne zamjenica (samo čitanje), bez napretka: da nitko ne mora praviti profil ispočetka */
  var z=d&&d.zamjenice,src=z&&z.players,chg=false;if(!src||typeof src!=='object')return false;
  var ord=(Array.isArray(z.order)?z.order:[]).filter(function(id){return typeof id==='string'&&src[id]});
  Object.keys(src).forEach(function(id){if(ord.indexOf(id)<0)ord.push(id)});
  ord.forEach(function(id){
    var q=src[id];if(!IDOK.test(id)||DB.players[id]||rem[id]||!q||typeof q!=='object')return;
    var nm=String(q.name||'').trim().slice(0,16);if(!nm)return;
    if(Object.keys(DB.players).some(function(x){return DB.players[x].name.toLowerCase()===nm.toLowerCase()}))return;
    var p=blank();p.name=nm;p.pin=String(q.pin||'').slice(0,12);p.av=AVS.indexOf(q.av)>=0||OLDAV.indexOf(q.av)>=0?q.av:'';
    DB.players[id]=p;DB.order.push(id);chg=true;
  });
  return chg;
}
function onRemote(r,d){
  var rp=r&&r.players&&typeof r.players==='object'?r.players:{},ro=r&&Array.isArray(r.order)?r.order:[],rem={},chg=false,first=firstSnap;
  Object.keys(rp).forEach(function(id){if(!IDOK.test(id))return;var p=sane(rp[id]);if(p.name)rem[id]=p});
  if(firstSnap){ /* isto ime na dva uređaja = isti igrač */
    Object.keys(DB.players).forEach(function(lid){
      if(rem[lid])return;var nm=DB.players[lid].name.toLowerCase();
      var rid=Object.keys(rem).filter(function(x){return!DB.players[x]&&rem[x].name.toLowerCase()===nm})[0];
      if(!rid)return;
      DB.players[rid]=DB.players[lid];delete DB.players[lid];DB.order=DB.order.map(function(x){return x===lid?rid:x});if(DB.cur===lid)DB.cur=rid;delete dirty[lid];chg=true;
    });
    firstSnap=false;
  }
  Object.keys(rem).forEach(function(id){
    var Rm=rem[id];if(!DB.players[id]){DB.players[id]=Rm;chg=true;return}
    var m=mergeP(DB.players[id],Rm);
    if(stab(m)!==stab(DB.players[id])){DB.players[id]=m;chg=true}
    if(stab(m)!==stab(Rm))dirty[id]=1;
  });
  if(first&&seedFrom(d,rem))chg=true;
  Object.keys(DB.players).forEach(function(id){if(!rem[id])dirty[id]=1});
  ro=ro.filter(function(id){return typeof id==='string'&&IDOK.test(id)});
  var no=ro.filter(function(id,i){return DB.players[id]&&ro.indexOf(id)===i});
  DB.order.forEach(function(id){if(no.indexOf(id)<0&&DB.players[id])no.push(id)});
  Object.keys(DB.players).forEach(function(id){if(no.indexOf(id)<0)no.push(id)});
  if(no.join()!==DB.order.join()){DB.order=no;chg=true}
  if(DB.order.some(function(id){return ro.indexOf(id)<0}))dirty._o=1;
  if(chg){if(DB.cur&&DB.players[DB.cur])P=DB.players[DB.cur];store();refreshAfterSync()}
  if(Object.keys(dirty).length)pushSoon(300);
}
function pushSoon(ms){if(!fref)return;clearTimeout(pushT);pushT=setTimeout(push,ms==null?600:ms)}
function push(){
  var ids=Object.keys(dirty);if(!fref||!ids.length)return;
  var u={},sent=dirty;dirty={};
  ids.forEach(function(id){if(id!=='_o'&&DB.players[id])u[WLD+'.players.'+id]=clone(DB.players[id])});
  if(DB.order.length)u[WLD+'.order']=firebase.firestore.FieldValue.arrayUnion.apply(null,DB.order);
  u.ts=firebase.firestore.FieldValue.serverTimestamp();
  fref.update(u).catch(function(e){
    Object.keys(sent).forEach(function(k){dirty[k]=1});
    if(e&&e.code==='not-found')fref.set({ts:Date.now()},{merge:true}).then(function(){pushSoon(100)}).catch(function(){syncSt='greska';syncUI()});
    else{syncSt='greska';syncUI()}
  });
}
function flush(){if(fref&&Object.keys(dirty).length){clearTimeout(pushT);try{push()}catch(e){}}}
function cloudStart(){
  if(!fam)return;syncSt='spajam';syncUI();
  var b='https://www.gstatic.com/firebasejs/10.14.1/';
  (window.firebase&&firebase.firestore?Promise.resolve():loadJs(b+'firebase-app-compat.js').then(function(){return loadJs(b+'firebase-auth-compat.js')}).then(function(){return loadJs(b+'firebase-firestore-compat.js')}))
  .then(function(){if(!firebase.apps.length)firebase.initializeApp(FBC);return firebase.auth().signInAnonymously()})
  .then(function(){
    if(fsub)fsub();
    fref=firebase.firestore().collection('obitelji').doc(fam);firstSnap=true;
    fsub=fref.onSnapshot(function(sn){
      syncSt='ok';var d=sn.exists?sn.data():null;
      if(!d){Object.keys(DB.players).forEach(function(id){dirty[id]=1});dirty._o=1;fref.set({ts:Date.now()},{merge:true}).then(function(){pushSoon(100)}).catch(function(){syncSt='greska';syncUI()})}
      else onRemote(d[WLD],d);
      syncUI();
    },function(){syncSt='greska';syncUI()});
  }).catch(function(){syncSt='offline';syncUI()});
}
window.addEventListener('online',function(){if(fam&&syncSt!=='ok')cloudStart()});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flush()});
window.addEventListener('pagehide',flush);

/* ---------- sitnice ---------- */
function toast(msg){var e=document.createElement('div');e.className='toast';e.textContent=msg;document.body.appendChild(e);setTimeout(function(){e.remove()},2400)}
function shake(el){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk')}
function popText(t){var e=document.createElement('div');e.className='pop';e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},1000)}
function confetti(){var em=['🎉','⭐','✨','🦉','🎊'];for(var i=0;i<16;i++){(function(i){var e=document.createElement('span');e.className='cf';e.textContent=em[i%em.length];e.style.left=(4+ri(0,92))+'%';e.style.animationDelay=(i*.06)+'s';document.body.appendChild(e);setTimeout(function(){e.remove()},2800)})(i)}}
function ov(html){BOARD=false;var o=$('ov');o.className='ov';o.innerHTML=html;o.scrollTop=0}
function closeOv(){BOARD=false;var o=$('ov');o.className='';o.innerHTML=''}
function topBar(title,back){return '<div class="top">'+(back?'<button class="ib" data-a="'+back+'" aria-label="Natrag">←</button>':'')+'<div class="logo">'+title+'</div>'+(back?'':'<button class="chip plr" data-a="who" aria-label="Promijeni igrača">'+pIcon(P)+'<span>'+esc(P.name||'Igrač')+'</span></button><button class="ib" data-a="help" aria-label="Kako se igra">?</button>')+'</div>'}

/* ---------- stanje igre ---------- */
var R=null,onHome=false,CURS=null,IN={},KIND={},RES={},AB=null;
var SPM='',PINFOR=null,EDIT=null,AVFOR=null,AVRET='',RSARM=null,BOARD=false;
function rec(sk){return P.k[sk]||(P.k[sk]={h:0,p:0,e:0,t:0})}
function markOk(sk,clean,pts){var r=rec(sk);r.t=Date.now();if(!clean)return;if(r.p!==R.pass){r.h=Math.min(2,r.h+1);r.p=R.pass}r.e=0;P.xp+=pts;R.pts+=pts}
function markBad(sk){var r=rec(sk);r.h=0;r.e=1;r.p=0;r.t=Date.now()}
function stKnown(S){return SKL.filter(function(k){var r=P.k[k.id];return k.st===S.id&&r&&r.h>=2}).length}
function stAll(S){return SKL.filter(function(k){return k.st===S.id}).length}
function revList(){ /* viđeni tipovi koji još nisu svladani: prvo pogrešni, zatim oni s manje pogodaka, zatim najstariji */
  return SKL.filter(function(k){var r=P.k[k.id];return r&&r.h<2}).sort(function(a,b){var x=P.k[a.id],y=P.k[b.id];return y.e-x.e||x.h-y.h||x.t-y.t}).map(function(k){return k.id});
}

/* ---------- početna ---------- */
function home(){
  onHome=true;R=null;CURS=null;var kn=pKnown(P),N=SKL.length,pend=revList().length;
  $('app').innerHTML=topBar('Tajna razlomaka')+
   '<div class="panel mast"><div class="mh"><b>Svladano</b><span><b id="knx">'+kn+'</b> / '+N+'</span></div><div class="prog"><b style="width:'+Math.round(kn/N*100)+'%"></b></div>'+
   '<p class="mut">Tip zadatka je svladan kad ga riješiš točno bez sove dvaput, u dva različita prolaza. · ⭐ <span id="xpx">'+P.xp+'</span> bodova</p></div>'+
   '<button class="btn mt" data-a="rev">🔁 Ponavljanje'+(pend?' · '+Math.min(8,pend)+' '+(Math.min(8,pend)===1?'zadatak':Math.min(8,pend)<5?'zadatka':'zadataka'):'')+'</button>'+
   STS.map(function(S,i){var done=S.les.filter(function(L){return P.l[L.id]>0}).length;
     return '<button class="step" data-a="st" data-id="'+S.id+'" style="--c:'+S.c+'"><span class="ic">'+(i+1)+'</span><span><b>'+S.nm+(S.sub?' <small style="display:inline">('+S.sub+')</small>':'')+'</b><small>svladano '+stKnown(S)+' / '+stAll(S)+' · lekcije '+done+' / '+S.les.length+'</small></span><span class="go">'+(done===S.les.length?'✓':'▶')+'</span></button>'}).join('')+
   '<button class="step" data-a="exam" style="--c:#1b1a1f"><span class="ic">8</span><span><b>Probni ispit</b><small>12 zadataka kao na ispitu, bez sove'+(P.ex?' · zadnji put '+P.ex.l+' %, najbolje '+P.ex.b+' %':'')+'</small></span><span class="go">▶</span></button>'+
   '<div class="row"><button class="btn w s" data-a="rules">📒 Pravila</button><button class="btn w s" data-a="board">🏆 Ljestvica</button></div>'+
   '<p class="foot">'+VERZIJA+'<br><span id="cst">'+CLOUD[syncSt]+'</span></p>';
}
function station(S){
  onHome=false;R=null;CURS=S;var ks=SKL.filter(function(k){return k.st===S.id}),kn=stKnown(S);
  $('app').innerHTML=topBar(S.nm,'home')+'<div class="panel"><div class="mast"><div class="mh"><b>Svladano</b><span>'+kn+' / '+ks.length+'</span></div><div class="prog"><b style="width:'+Math.round(kn/ks.length*100)+'%"></b></div></div>'+
   S.les.map(function(L,i){var done=P.l[L.id]>0,open=i===0||P.l[S.les[i-1].id]>0;
     return '<button class="step'+(open?'':' lock')+(done?' done':'')+'" data-a="'+(open?'les':'lk')+'" data-id="'+S.id+'|'+i+'" style="--c:'+S.c+'"><span class="ic">'+(i+1)+'</span><span><b>'+L.nm+'</b><small>pravilo i '+L.seq.length+' zadataka'+(done?' · riješeno '+P.l[L.id]+'×':'')+'</small></span><span class="go">'+(done?'✓':open?'▶':'🔒')+'</span></button>'}).join('')+
   '<div class="sk">'+ks.map(function(k){var r=P.k[k.id],h=r?r.h:0;return '<span>'+k.nm+'</span><i'+(r&&r.e?' class="er"':'')+' aria-label="'+h+' od 2">'+(h>=1?'<b>●</b>':'●')+(h>=2?'<b>●</b>':'●')+'</i>'}).join('')+'</div>'+
   '<p class="hn">Dvije zelene točke: tip zadatka je svladan. Crvene točke: zadnji put je bilo pogrešno.</p></div>';
  window.scrollTo(0,0);
}

/* ---------- lekcija, ponavljanje, probni ispit ---------- */
function newRun(mode,title,q){R={mode:mode,title:title,pass:Date.now(),q:q,i:0,ok:0,pts:0,n0:q.length,kn0:pKnown(P),t0:Date.now(),ci:0,cards:[]};onHome=false}
function startLes(S,li){var L=S.les[li];if(!L)return;newRun('les',L.nm,L.seq.map(function(x){return{sk:x.sk,g:x.g,v:x.v,ret:0}}));R.S=S;R.L=L;R.li=li;R.cards=L.cards;showCard()}
function startRev(){
  var ids=revList().slice(0,8);
  if(!ids.length){ids=shuf(SKL.filter(function(k){return P.k[k.id]}).map(function(k){return k.id})).slice(0,8)}
  if(!ids.length){toast('Prvo riješi jednu lekciju, pa se vrati na ponavljanje');return}
  newRun('rev','Ponavljanje',ids.map(function(id){return{sk:id,g:0,v:null,ret:0}}));showTask();
}
function examIntro(){ov('<div class="sheet" role="dialog" aria-modal="true" aria-label="Probni ispit"><div class="bh"><h2>📝 Probni ispit</h2><button class="ib" data-a="close" aria-label="Zatvori">✕</button></div><ul class="jl"><li><i>✏️</i><span><b>12 zadataka</b> istih tipova kao u oglednom ispitu u udžbeniku, s novim brojevima.</span></li><li><i>🦉</i><span><b>Bez sove</b> i bez provjere nakon svakog zadatka, kao na pravom ispitu.</span></li><li><i>📄</i><span>Računaj <b>na papiru</b>. Na ispitu imaš 45 minuta.</span></li><li><i>📊</i><span>Na kraju vidiš <b>postotak točnih</b> i što treba ponoviti. Ocjene nema.</span></li></ul><div class="mt"><button class="btn" data-a="examgo">KRENI</button></div></div>')}
function startExam(){closeOv();newRun('ex','Probni ispit',EXAM.map(function(a){return{sk:pk(a),g:0,v:null,ret:0}}));showTask()}
function showCard(){
  var c=R.cards[R.ci];if(!c){showTask();return}R.view='card';
  $('app').innerHTML=topBar(esc(R.title),'quit')+'<div class="panel card"><div class="cnum">Pravilo '+(R.cards.length>1?(R.ci+1)+' / '+R.cards.length:'')+'</div><h2>'+c.h+'</h2>'+c.b+
   '<div class="row">'+(R.ci?'<button class="btn s" data-a="cprev">Natrag</button>':'')+'<button class="btn" data-a="cnext" id="chk">'+(R.ci+1<R.cards.length?'DALJE':'NA ZADATKE')+'</button></div></div>';
  window.scrollTo(0,0);
}
function curParts(it){var T=it.t;if(it.g&&T.steps)return it.si<T.steps.length?[{p:T.steps[it.si],i:'s'+it.si}]:[];return T.parts.map(function(p,i){return{p:p,i:i}})}
function boxIds(it){var a=[];curParts(it).forEach(function(x){var id='p'+x.i;if(x.p.k==='f')a.push(id+'w',id+'n',id+'d');else if(x.p.k!=='c')a.push(id+'x')});return a}
function defBox(it){var ps=curParts(it);for(var j=0;j<ps.length;j++){var k=ps[j].p.k;if(k!=='c')return 'p'+ps[j].i+(k==='f'?'n':'x')}return null}
var BOXL={w:'Cijeli dio',n:'Brojnik',d:'Nazivnik',x:'Odgovor'};
function boxH(id,cls,dis){return '<button type="button" class="box '+cls+(RES[id]?' '+RES[id]:'')+(AB===id&&!dis?' on':'')+'" data-a="box" data-id="'+id+'" aria-label="'+BOXL[id.slice(-1)]+'"'+(dis?' disabled':'')+'>'+esc(IN[id]||'')+'</button>'}
function partH(p,pid,dis){
  var h;
  if(p.k==='f')h='<span class="fw">'+boxH(pid+'w','bw',dis)+'<span class="fb2">'+boxH(pid+'n','',dis)+boxH(pid+'d','',dis)+'</span></span>';
  else if(p.k==='c')h='<div class="opts">'+p.o.map(function(o,i){var c=IN[pid+'c']===i,r=RES[pid+'c'];return '<button type="button" class="opt'+(r&&i===p.a&&dis?' ok':c&&r==='bad'?' no':c?' on':'')+'" data-a="opt" data-id="'+pid+'|'+i+'"'+(dis?' disabled':'')+'>'+o+'</button>'}).join('')+'</div>';
  else h=boxH(pid+'x','bx',dis);
  return '<div class="prt'+(p.k==='c'?' col':'')+'">'+(p.l?'<span class="pl">'+p.l+'</span>':'')+h+(p.u?'<span class="pl">'+p.u+'</span>':'')+'</div>';
}
function kpH(){var dec=AB&&KIND[AB]==='n';return '<div class="kp" id="kp">'+['1','2','3','4','5','6','7','8','9',',','0','⌫'].map(function(k){return '<button type="button" data-a="key" data-id="'+k+'"'+(k===','&&!dec?' disabled':'')+' aria-label="'+(k==='⌫'?'Obriši':k===','?'Decimalni zarez':k)+'">'+k+'</button>'}).join('')+'</div>'}
function owlBtn(it){return '<button class="askd" data-a="owl"><i class="ad">'+OWL+'</i><span><b>Ne znaš? Pitaj sovicu</b><small>'+(it.owl?'sova je već pomogla · ovaj tip zadatka vraća se na kraju':'prvo trag, a ako ne ide, i rješenje · tada se zadatak ne broji u svladano')+'</small></span></button>'}
function fbH(cls,title,more){return '<div class="fb '+cls+'" role="status">'+title+(more||'')+'</div>'}
function showTask(){
  var it=R.q[R.i];R.view='task';
  if(!it.t){it.t=gen(it.sk,it.v,it.g);it.si=0;it.dn=[];it.fb='';IN={};KIND={};RES={};AB=null}
  var T=it.t,G=!!(it.g&&T.steps),ps=curParts(it),tot=R.q.length;
  ps.forEach(function(x){var id='p'+x.i,k=x.p.k;if(k==='f')KIND[id+'w']=KIND[id+'n']=KIND[id+'d']='f';else if(k!=='c')KIND[id+'x']=k});
  if(it.done)AB=null;else if(!AB||boxIds(it).indexOf(AB)<0)AB=defBox(it);
  var b='<div class="qh"><span>Zadatak '+(R.i+1)+' / '+tot+'</span><span class="lvl">'+SK[it.sk].nm+(it.ret?' · ponovno':'')+'</span></div><div class="prog"><b style="width:'+Math.round(R.i/tot*100)+'%"></b></div>'+
    '<div class="q'+(T.tx?' tx':'')+'" id="q">'+T.q+'</div>';
  if(G)b+='<ol class="stp">'+it.dn.map(function(h){return '<li class="dn">'+h+'</li>'}).join('')+(ps.length?'<li class="cur"><div>'+ps[0].p.p+'</div>'+partH(ps[0].p,'p'+ps[0].i,it.done)+'</li>':'')+'</ol>';
  else b+=ps.map(function(x){return partH(x.p,'p'+x.i,it.done)}).join('');
  b+='<div id="fb">'+(it.fb||'')+'</div>';
  if(!it.done)b+=(boxIds(it).length?kpH():'')+'<button class="btn mt" data-a="chk" id="chk">PROVJERI</button>'+(R.mode==='ex'?'<button class="lnk" data-a="skip">Ne znam, idem na sljedeći zadatak</button>':owlBtn(it));
  else b+='<button class="btn mt" data-a="chk" id="chk">'+(R.i+1<R.q.length?'DALJE':'ZAVRŠI')+'</button>';
  $('app').innerHTML=topBar(esc(R.title),'quit')+'<div class="panel" id="task">'+b+'</div>';
}
function setAB(id){AB=id;var bs=document.querySelectorAll('.box');for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].getAttribute('data-id')===id);var c=document.querySelector('#kp [data-id=","]');if(c)c.disabled=KIND[id]!=='n'}
function typeKey(k){
  if(!R||R.view!=='task'||!AB)return;var it=R.q[R.i];if(!it||it.done)return;var v=IN[AB]||'',dec=KIND[AB]==='n';
  if(k==='⌫')v=v.slice(0,-1);
  else if(k===','){if(!dec||!v||v.indexOf(',')>=0)return;v+=','}
  else{if(v.replace(',','').length>=(dec?7:4))return;v+=k}
  IN[AB]=v;var b=document.querySelector('.box[data-id="'+AB+'"]');if(b)b.textContent=v;
  var pre=AB.slice(0,-1);['w','n','d','x'].forEach(function(s){delete RES[pre+s];var o=document.querySelector('.box[data-id="'+pre+s+'"]');if(o)o.classList.remove('badI','frm','okI')});
}
function moveAB(dir){var it=R&&R.q[R.i];if(!it||it.done)return;var ids=boxIds(it),i=ids.indexOf(AB);if(i<0||!ids.length)return;setAB(ids[(i+dir+ids.length)%ids.length])}
function evalPart(p,pid){
  if(p.k==='c'){var c=IN[pid+'c'];return c==null?{r:'empty'}:{r:c===p.a?'ok':'bad'}}
  if(p.k==='n'||p.k==='i'){var s=IN[pid+'x']||'';if(!s)return{r:'empty'};var v=parseFloat(s.replace(',','.'));return{r:isFinite(v)&&Math.abs(v-p.a)<1e-6?'ok':'bad'}}
  var w=IN[pid+'w']||'',n=IN[pid+'n']||'',d=IN[pid+'d']||'';
  if(!w&&!n&&!d)return{r:'empty'};
  if(n&&!d&&!w){w=n;n=''} /* samo gornje polje = prirodni broj (da se ne mora dirati lijevo polje) */
  if((n&&!d)||(!n&&d))return{r:'half'};if(d&&+d===0)return{r:'zero'};
  var W=+w||0,N=+n||0,Dn=d?+d:1,val=Fr(W*Dn+N,Dn);
  if(val.n!==p.a.n||val.d!==p.a.d)return{r:'bad'};
  if(p.raw||(p.one&&Dn===1&&d))return{r:'ok'}; /* one: kod recipročnog broja smije ostati nazivnik 1 (npr. 3/1) */
  if(p.imp)return W?{r:'form',msg:'Vrijednost je točna, ali zapiši je kao nepravi razlomak: bez cijelog dijela.'}:{r:'ok'};
  if(!d)return{r:'ok'};
  if(Dn===1||N===0)return{r:'form',msg:'Vrijednost je točna, ali to je prirodni broj. Zapiši ga bez razlomačke crte.'};
  if(gcd(N,Dn)>1)return{r:'form',msg:'Vrijednost je točna, ali razlomak se još može skratiti. Skrati do kraja!'};
  if(W&&N>=Dn)return{r:'form',msg:'Vrijednost je točna, ali razlomački dio mora biti manji od 1. Uredi zapis.'};
  return{r:'ok'};
}
function paint(p,pid,r){var c=r==='ok'?'okI':r==='form'?'frm':'badI';if(p.k==='f')RES[pid+'w']=RES[pid+'n']=RES[pid+'d']=c;else if(p.k==='c')RES[pid+'c']=r;else RES[pid+'x']=c}
function givenOne(p,pid){
  if(p.k==='c'){var c=IN[pid+'c'];return c==null?'—':/<svg/.test(p.o[c])?'odabrani dijagram':p.o[c]}
  if(p.k!=='f')return esc(IN[pid+'x']||'—');
  var w=IN[pid+'w']||'',n=IN[pid+'n']||'',d=IN[pid+'d']||'';return !w&&!n?'—':esc(w)+(n?fh(esc(n),esc(d)):'');
}
function ansOne(p){return p.k==='f'?MH(p.a)+(p.a.d!==1&&p.a.n>p.a.d?' ili '+SH(p.a):''):p.k==='c'?(/<svg/.test(p.o[p.a])?'označeni dijagram':p.o[p.a]):dc(p.a)}
function ansAll(ps){return ps.length===1&&!ps[0].p.l?'Točno je: <b>'+ansOne(ps[0].p)+'</b>':'Točno je: '+ps.map(function(x){return (x.p.l?x.p.l+' ':'')+'<b>'+ansOne(x.p)+'</b>'+(x.p.u?' '+x.p.u:'')}).join(' &nbsp; ')}
function backTxt(it){return (it.ret||0)>=2?'':' Ovaj tip zadatka vraća se na kraju'+(SK[it.sk].fx?'.':', s novim brojevima.')}
function requeue(it){if(R.mode==='ex'||(it.ret||0)>=2)return;var v=it.v,f=SK[it.sk].fx;if(f)v=((v==null?it.t.v:v)+1)%f;R.q.push({sk:it.sk,g:it.g,v:v,ret:(it.ret||0)+1})}
function ptsOf(T){return T.parts.every(function(p){return p.k==='c'})?5:10}
function check(){
  if(!R||R.view!=='task')return;var it=R.q[R.i];if(it.done){next();return}
  var T=it.t,G=!!(it.g&&T.steps),ps=curParts(it),rs=ps.map(function(x){return evalPart(x.p,'p'+x.i)});
  var inc=rs.filter(function(r){return r.r==='empty'||r.r==='half'||r.r==='zero'})[0];
  if(inc){toast(inc.r==='half'?'Upiši i brojnik i nazivnik':inc.r==='zero'?'Nazivnik ne može biti 0':ps.length>1?'Odgovori na sve dijelove zadatka':'Prvo upiši odgovor');var t=$('task');if(t)shake(t);return}
  RES={};ps.forEach(function(x,j){paint(x.p,'p'+x.i,rs[j].r)});
  var bad=rs.some(function(r){return r.r==='bad'}),form=rs.filter(function(r){return r.r==='form'})[0];
  if(G){checkStep(it,ps[0],rs[0]);return}
  if(!bad&&form){it.fb=fbH('okish',form.msg);showTask();return}
  it.given=ps.map(function(x){return givenOne(x.p,'p'+x.i)}).join('; ');
  if(R.mode==='ex'){it.done=1;it.res=bad?0:1;next();return}
  if(bad){it.done=1;it.res=0;markBad(it.sk);requeue(it);
    it.fb=fbH('no','Nije točno.'+backTxt(it),'<div>'+ansAll(ps)+'</div><div class="sol">'+T.s+'</div>')}
  else{it.done=1;it.res=1;var clean=!it.owl,pts=ptsOf(T);markOk(it.sk,clean,pts);
    if(clean){if(!it.ret)R.ok++;it.fb=fbH('ok','Točno! +'+pts+' ⭐');popText('+'+pts+' ⭐')}
    else{requeue(it);it.fb=fbH('ok','Točno!','<div>Sova je pomogla, pa se ovaj tip zadatka vraća na kraju i ne broji se u svladano.</div>')}}
  save();showTask();
}
function checkStep(it,x,r){
  var T=it.t,s=x.p,pid='p'+x.i;
  if(r.r==='form'){it.fb=fbH('okish',r.msg);showTask();return}
  if(r.r==='bad'){it.bad=1;it.tries=(it.tries||0)+1;
    if(it.tries<2){it.fb=fbH('no','Nije točno. Ispravi pa provjeri još jednom.');showTask();return}
    it.dn.push(s.p+'<br><span class="mut">Rješenje koraka:</span> '+s.w);it.fb=fbH('no','Evo rješenja tog koraka. Idemo dalje.')}
  else{it.dn.push(s.p+' <b>'+givenOne(s,pid)+'</b> ✓');it.fb='';
    var strict=s.k==='f'&&s.fin&&evalPart({k:'f',a:s.a},pid).r==='ok',nx=T.steps[it.si+1];
    if(strict&&nx&&nx.k==='f'&&!nx.raw){it.dn.push(nx.p+' <b>Već je skraćeno</b> ✓');it.si++}}
  it.tries=0;IN={};RES={};AB=null;it.si++;
  if(it.si>=T.steps.length){it.done=1;
    if(it.bad){it.res=0;markBad(it.sk);requeue(it);it.fb=fbH('no','Zadatak je gotov, ali s greškom u koraku.'+backTxt(it),'<div class="sol">'+T.s+'</div>')}
    else{it.res=1;var clean=!it.owl;markOk(it.sk,clean,10);
      if(clean){if(!it.ret)R.ok++;it.fb=fbH('ok','Točno, korak po korak! +10 ⭐');popText('+10 ⭐')}
      else{requeue(it);it.fb=fbH('ok','Točno!','<div>Sova je pomogla, pa se ovaj tip zadatka vraća na kraju i ne broji se u svladano.</div>')}}
    save()}
  showTask();
}
function skipTask(){if(!R||R.mode!=='ex')return;var it=R.q[R.i];if(it.done)return;it.done=1;it.res=0;it.given='';next()}
function next(){IN={};KIND={};RES={};AB=null;R.i++;if(R.i>=R.q.length)finish();else{showTask();window.scrollTo(0,0)}}
function openOwl(){
  if(!R||R.view!=='task'||R.mode==='ex')return;var it=R.q[R.i];if(it.done)return;it.owl=Math.max(it.owl||0,1);
  ov('<div class="sheet ask" role="dialog" aria-modal="true" aria-label="Sova pomaže"><div class="nh">'+OWL+'<div><b>Sova Mudra</b><p>Evo traga. Ostalo je na tebi.</p></div></div><div class="nent">'+it.t.h+'</div><p class="hn">Uz sovinu pomoć zadatak se ne broji u svladano i vraća se na kraju.</p><div class="row"><button class="btn" data-a="owlclose">Idem riješiti</button><button class="btn s" data-a="owl2">Pokaži rješenje</button></div></div>');
}
function owlSol(){
  var it=R&&R.q[R.i];if(!it||it.done)return;var T=it.t;it.owl=2;it.done=1;it.res=0;requeue(it);
  it.fb=fbH('okish','Sova je pokazala rješenje.','<div>'+backTxt(it).trim()+'</div><div class="sol">'+T.s+'</div>');save();showTask();
  ov('<div class="sheet ask" role="dialog" aria-modal="true" aria-label="Rješenje"><div class="nh">'+OWL+'<div><b>Rješenje</b><p>Prouči korake. Takav zadatak dolazi opet na kraju.</p></div></div><div class="nent"><div class="sol">'+T.s+'</div></div><div class="mt"><button class="btn" data-a="owlnext">DALJE</button></div></div>');
}
function finish(){
  if(R.mode==='ex'){examEnd();return}R.view='end';
  var les=R.mode==='les';if(les)P.l[R.L.id]=(P.l[R.L.id]||0)+1;save();
  var kn=pKnown(P),nx=les?R.S.les[R.li+1]:null;
  $('app').innerHTML=topBar(esc(R.title),'quit')+'<div class="panel ctr"><h2>'+(les?'Lekcija je gotova!':'Ponavljanje je gotovo!')+'</h2><p class="big" id="endok">'+R.ok+' / '+R.n0+'</p><p class="mut" style="margin:0">točno iz prve, bez sove</p>'+
   '<p><b>⭐ +'+R.pts+' bodova · Svladano '+kn+' / '+SKL.length+(kn>R.kn0?' (+'+(kn-R.kn0)+')':'')+'</b></p>'+
   '<p class="hn">'+(les?'Tip zadatka postaje svladan kad ga točno riješiš i drugi put, u Ponavljanju ili kad ponoviš lekciju.':'Ono što još nije svladano čeka te u sljedećem ponavljanju.')+'</p>'+
   (nx?'<button class="btn mt" data-a="les" data-id="'+R.S.id+'|'+(R.li+1)+'">Sljedeća lekcija: '+nx.nm+'</button>':'')+
   '<div class="row"><button class="btn s" data-a="rev">🔁 Ponavljanje</button><button class="btn s" data-a="quit">'+(les?'Natrag na postaju':'Početna')+'</button></div></div>';
  if(R.ok===R.n0)confetti();window.scrollTo(0,0);
}
function examEnd(){
  R.view='end';var ok=0,wrong=[];
  R.q.forEach(function(it){if(it.res){ok++;markOk(it.sk,true,10)}else{markBad(it.sk);if(wrong.indexOf(it.sk)<0)wrong.push(it.sk)}});
  var p=Math.round(ok/R.q.length*100),mins=Math.max(1,Math.round((Date.now()-R.t0)/60000));
  P.ex={l:p,b:Math.max(p,P.ex?P.ex.b:0),n:(P.ex?P.ex.n:0)+1,t:Date.now(),w:wrong};save();
  $('app').innerHTML=topBar('Probni ispit','home')+'<div class="panel"><div class="ctr"><h2>Rezultat probnog ispita</h2><p class="big" id="expct">'+p+' %</p><p style="margin:0"><b>'+ok+' od '+R.q.length+'</b> zadataka točno · trajalo je '+mins+' min (na ispitu imaš 45)</p></div>'+
   (wrong.length?'<h2 class="mt">Za ponavljanje</h2><ul id="exw">'+wrong.map(function(id){return '<li><b>'+SK[id].nm+'</b></li>'}).join('')+'</ul><p class="hn">Ti tipovi zadataka čekaju te u Ponavljanju.</p>':'<p class="ctr"><b>Sve je točno. Bravo!</b></p>')+
   '<div class="row"><button class="btn s" data-a="rev">🔁 Ponavljanje</button><button class="btn s" data-a="home">Početna</button></div></div>'+
   '<div class="panel"><h2>Zadaci</h2>'+R.q.map(function(it,i){var T=it.t;return '<div class="xr"><div class="xh"><span>'+(it.res?'✅':'❌')+'</span><span>'+(i+1)+'. '+SK[it.sk].nm+'</span></div>'+(it.res||!T?'':'<div class="q'+(T.tx?' tx':'')+'">'+T.q+'</div><div>Tvoj odgovor: <b>'+(it.given||'bez odgovora')+'</b></div><div class="sol">'+T.s+'</div>')+'</div>'}).join('')+'</div>';
  if(ok===R.q.length)confetti();window.scrollTo(0,0);
}
function quit(){
  if(R&&R.mode==='ex'&&R.view==='task'){ov('<div class="sheet" role="dialog" aria-modal="true" aria-label="Prekid ispita"><div class="bh"><h2>Prekinuti ispit?</h2></div><p class="sinfo">Rezultat ovog probnog ispita neće se spremiti.</p><div class="row"><button class="btn" data-a="close">Nastavi ispit</button><button class="btn s" data-a="home">Prekini</button></div></div>');return}
  var S=R&&R.S;R=null;if(S)station(S);else home();
}

/* ---------- pravila, pomoć, ljestvica ---------- */
function rules(){
  onHome=false;R=null;
  $('app').innerHTML=topBar('📒 Pravila','home')+'<div class="panel"><p class="mut" style="margin:0">Sva pravila iz lekcija na jednom mjestu.</p>'+STS.map(function(S,i){return '<details class="nb"><summary>'+(i+1)+'. '+S.nm+'</summary>'+S.les.map(function(L){return L.cards.map(function(c){return '<h3>'+c.h+'</h3><div class="card">'+c.b+'</div>'}).join('')}).join('')+'</details>'}).join('')+'</div>';
  window.scrollTo(0,0);
}
function renderHelp(){
  function li(ic,t,d){return '<li><i>'+ic+'</i><span><b>'+t+'</b> '+d+'</span></li>'}
  ov('<div class="sheet help" role="dialog" aria-modal="true" aria-label="Kako se igra"><div class="bh"><h2>❓ Kako se igra</h2><button class="ib" data-a="close" aria-label="Zatvori">✕</button></div><ul class="jl">'+
   li('📚','Lekcije:','prvo kratko pravilo s primjerom, zatim odmah zadaci. Što pogriješiš, vrati se na kraju lekcije s novim brojevima.')+
   li('📄','Računaj na papiru,','kao na ispitu. U učilicu upiši rezultat. U nekim zadacima upisuješ i korake.')+
   li('🔢','Razlomak:','dodirni polje pa tipkaj. Lijevo je cijeli dio (za mješoviti broj), gore brojnik, dolje nazivnik. Za prirodni broj ispuni samo lijevo polje.')+
   li('✂️','Skrati do kraja!','Nepravi razlomak i mješoviti broj jednako vrijede, ali neskraćen rezultat se ne priznaje.')+
   li('🦉','Sova:','prvo da trag, a ako ne ide, i cijelo rješenje. Taj se zadatak tada ne broji i vraća se na kraju.')+
   li('✅','Svladano:','tip zadatka je svladan kad ga riješiš točno bez sove dvaput, u dva različita prolaza: u lekciji, pa u Ponavljanju ili probnom ispitu.')+
   li('🔁','Ponavljanje:','do 8 zadataka iz onoga što još nije svladano, uvijek s novim brojevima.')+
   li('📝','Probni ispit:','12 zadataka bez sove. Na kraju vidiš postotak točnih i što treba ponoviti.')+
   li('⭐','Bodovi:','10 za svaki točan zadatak bez sove (5 kad samo biraš odgovor). Ljestvica se ipak slaže po svladanom.')+
   '</ul><div class="mt"><button class="btn" data-a="close">Idemo računati</button></div></div>');
}
function renderBoard(){
  var rows=ranking(),md=['🥇','🥈','🥉'];
  ov('<div class="sheet" role="dialog" aria-modal="true" aria-label="Obiteljska ljestvica"><div class="bh"><h2>🏆 Obiteljska ljestvica</h2><button class="ib" data-a="close" aria-label="Zatvori">✕</button></div><div class="brows">'+
   (rows.map(function(x,i){return '<div class="brow'+(x.id===DB.cur&&!SPM?' mine':'')+(i<3&&x.kn?' med':'')+'"><span class="rk">'+(x.kn&&i<3?md[i]:i+1)+'</span>'+pIcon(x.p)+'<span class="nm"><b>'+esc(x.p.name)+'</b><small>⭐ '+x.xp+' bodova'+(x.p.ex?' · ispit '+x.p.ex.b+' %':'')+'</small></span><span class="pts">'+x.kn+'<small>svladano od '+SKL.length+'</small></span></div>'}).join('')||'<p class="sinfo">Još nema igrača.</p>')+
   '</div><p class="sinfo" style="margin:12px 0 0">Ljestvica se slaže po broju svladanih tipova zadataka. Bodovi odlučuju samo kad je svladano jednako.</p><div class="mt"><button class="btn" data-a="close">Natrag</button></div></div>');
  BOARD=true;
}
function refreshAfterSync(){if(BOARD)renderBoard();if(SPM==='pick')showSplash('pick');else if(!SPM&&onHome){var y=window.scrollY;home();window.scrollTo(0,y)}}
function syncUI(){if(SPM==='pick')showSplash('pick');var c=$('cst');if(c)c.textContent=CLOUD[syncSt]}

/* ---------- igrači: odabir, PIN, lik ---------- */
var PCOL=['#ff5d73','#ffa400','#13b5a0','#7a5cff','#ff7a3d','#3a86ff','#16a34a'];
var CLOUD={ok:'☁️ Spojeno. Napredak se sprema i vidi na svim uređajima.',spajam:'⏳ Spajam se s oblakom i tražim igrače…',offline:'📴 Nema interneta. Napredak se čuva na ovom uređaju i šalje kad se spojiš.',greska:'⚠️ Spajanje s oblakom nije uspjelo. Napredak se čuva samo na ovom uređaju.',off:'Ovaj uređaj nije spojen s obiteljskim kodom, pa se napredak čuva samo ovdje.'};
function pIcon(p){
  if(p&&p.av)return '<i class="av">'+p.av+'</i>';
  var nm=(p&&p.name)||'?',h=0;for(var i=0;i<nm.length;i++)h+=nm.charCodeAt(i);
  return '<i class="av ini" style="background:'+PCOL[h%PCOL.length]+'">'+esc(Array.from(nm)[0].toUpperCase())+'</i>';
}
function showSplash(mode){
  var sp=$('sp'),body='';
  if(mode==='pick'&&!DB.order.length&&!fam)mode='new';
  SPM=mode;sp.className='sp';
  if(mode==='pick'){
    body='<div class="ptop"><button data-a="board">🏆<b>Ljestvica</b></button><button data-a="help">❓<b>Kako se igra</b></button></div><p class="hi">Tko računa?</p><div class="plist">'+ranking().map(function(x,r){
      var p=x.p,md=x.kn?['gold','silver','bronze'][r]||'':'',lk=!canUse(x.id),arm=RSARM===x.id;
      return '<div class="pcard'+(lk?' plk':'')+'"><button class="pbtn'+(x.id===DB.cur&&!lk?' on':'')+(md?' '+md:'')+'" data-a="pick" data-p="'+x.id+'">'+pIcon(p)+'<span class="nm"><b>'+esc(p.name)+'</b><small>⭐ '+x.xp+' bodova</small></span><span class="pxp">'+(md?'<span class="md">'+{gold:'🥇',silver:'🥈',bronze:'🥉'}[md]+'</span>':'')+'<b>'+x.kn+' / '+SKL.length+'</b><small>svladano</small></span></button>'+
        (lk?'':'<div class="pico"><button data-a="avp" data-p="'+x.id+'">👑 Lik</button><button data-a="editp" data-p="'+x.id+'">✏️ Ime i PIN</button><button data-a="resetp" data-p="'+x.id+'"'+(arm?' class="warn"':'')+'>'+(arm?'Obrisati napredak? Dodirni opet':'↺ Ispočetka')+'</button></div>')+'</div>';
    }).join('')+'</div><button class="btn pur" data-a="newp" style="margin-top:14px">+ Novi igrač</button>'+
    (DB.order.length?'':'<p class="sinfo" style="margin-top:12px">Svatko napravi svoj profil i odabere svoj PIN od 4 broja.</p>')+'<p class="cloud">'+CLOUD[syncSt]+'</p>';
  }else if(mode==='pin'){
    var q=DB.players[PINFOR];
    body='<div class="bigav">'+pIcon(q)+'</div><p class="hi" style="margin:6px 0 4px">'+esc(q?q.name:'')+'</p><p class="sinfo">Upiši svoj PIN. Isti je kao u ostalim učilicama.</p><form id="pf"><input id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="••••" aria-label="PIN" style="letter-spacing:10px;font-size:28px;text-align:center"><button class="btn" type="submit">UĐI</button></form><button class="lnk" data-a="who">Natrag na igrače</button>';
  }else if(mode==='av'){
    var a=DB.players[AVFOR];
    body='<p class="p1">'+esc(a?a.name:'')+'</p><p class="hi" style="margin:0 0 6px">Odaberi svoj lik</p><p class="sinfo">Prati te na ljestvici.</p><div class="avg">'+AVS.map(function(e){return '<button class="avb'+(a&&a.av===e?' on':'')+'" data-a="setav" data-v="'+e+'" aria-label="Lik '+e+'">'+e+'</button>'}).join('')+'</div>'+(AVRET==='pick'?'<button class="lnk" data-a="who">Natrag na igrače</button>':'');
  }else{
    var ed=mode==='edit',pe=ed?DB.players[EDIT]:null;
    body='<p class="p1">'+(ed?'Uredi profil':'Igrač '+(DB.order.length+1))+'</p><form id="nf" data-m="'+mode+'"><label for="pname">'+(ed?'Ime':'Kako se zoveš?')+'</label><input id="pname" maxlength="16" autocomplete="off" placeholder="Upiši ime" value="'+(pe?esc(pe.name):'')+'"><label for="npin">'+(ed?'Novi PIN (ako ga želiš promijeniti)':'Smisli PIN od 4 broja')+'</label><input id="npin" type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="npr. 1234" style="letter-spacing:8px"><small class="pinn">PIN čuva tvoj profil: nitko drugi ne može igrati umjesto tebe. Isti PIN vrijedi na mobitelu, tabletu i računalu. Zapamti ga!</small><button class="btn" type="submit">'+(ed?'SPREMI':'IGRAJ')+'</button></form>'+(DB.order.length?'<button class="lnk" data-a="who">Natrag na igrače</button>':'');
  }
  sp.innerHTML='<div class="spc">'+OWL+'<h1>Tajna razlomaka</h1>'+body+'</div>';
  if(mode==='pin')setTimeout(function(){var i=$('pin');if(i)i.focus()},50);
  if(mode==='new'||mode==='edit')setTimeout(function(){var i=$('pname');if(i)i.focus()},50);
}
function hideSplash(){SPM='';var sp=$('sp');sp.className='';sp.innerHTML=''}
function enter(){hideSplash();closeOv();R=null;home()}
function doPick(id){
  DB.cur=id;P=DB.players[id];setAuth(P);save();
  if(!P.av||AVS.indexOf(P.av)<0&&OLDAV.indexOf(P.av)<0){AVFOR=id;AVRET='enter';showSplash('av');return}
  enter();
}
document.addEventListener('submit',function(e){
  var f=e.target;if(f.id!=='pf'&&f.id!=='nf')return;e.preventDefault();
  if(f.id==='pf'){
    var i=$('pin'),q=DB.players[PINFOR],hv=pinHash(i.value.trim());
    if(!q||(hv!==q.pin&&hv!==PINM)){i.value='';shake(i);return}
    var id=PINFOR;PINFOR=null;doPick(id);return;
  }
  var ni=$('pname'),v=ni.value.trim().slice(0,16),pn=$('npin'),pv=pn.value.trim(),ed=f.getAttribute('data-m')==='edit';
  if(!v){shake(ni);return}
  if((!ed||pv)&&!/^\d{4}$/.test(pv)){shake(pn);toast('PIN mora imati 4 broja');return}
  if(DB.order.some(function(x){return!(ed&&x===EDIT)&&DB.players[x].name.toLowerCase()===v.toLowerCase()})){shake(ni);toast('Igrač s tim imenom već postoji');return}
  if(ed){
    var pe=DB.players[EDIT];if(!pe||!canUse(EDIT)){showSplash('pick');return}
    pe.name=v;if(pv)pe.pin=pinHash(pv);setAuth(pe);touch(EDIT);showSplash('pick');if(!R)home();return;
  }
  var nid='p'+Date.now();while(DB.players[nid])nid+='0';
  var np=blank();np.name=v;np.pin=pinHash(pv);DB.players[nid]=np;DB.order.push(nid);
  DB.cur=nid;P=np;setAuth(P);save();AVFOR=nid;AVRET='enter';showSplash('av');
});

/* ---------- dodiri i tipke ---------- */
function byId(id){for(var i=0;i<STS.length;i++)if(STS[i].id===id)return STS[i];return null}
var ACT={
  home:function(){closeOv();home();window.scrollTo(0,0)},quit:quit,close:closeOv,
  st:function(id){station(byId(id))},
  les:function(id){var p=String(id).split('|');closeOv();startLes(byId(p[0]),+p[1])},
  lk:function(){toast('🔒 Prvo završi prethodnu lekciju')},
  rev:startRev,exam:examIntro,examgo:startExam,rules:rules,help:renderHelp,board:renderBoard,
  cnext:function(){R.ci++;showCard()},cprev:function(){if(R.ci>0){R.ci--;showCard()}},
  box:function(id){var it=R&&R.q[R.i];if(it&&!it.done)setAB(id)},
  key:function(k){typeKey(k)},
  opt:function(id){var it=R&&R.q[R.i];if(!it||it.done)return;var p=String(id).split('|');IN[p[0]+'c']=+p[1];delete RES[p[0]+'c'];showTask()},
  chk:check,skip:skipTask,owl:openOwl,owl2:owlSol,owlclose:closeOv,owlnext:function(){closeOv();next()},
  who:function(){RSARM=null;showSplash('pick')},
  newp:function(){showSplash('new')},
  pick:function(_,b){var id=b.getAttribute('data-p');if(!DB.players[id])return;if(canUse(id))doPick(id);else{PINFOR=id;showSplash('pin')}},
  avp:function(_,b){var id=b.getAttribute('data-p');if(!canUse(id))return;AVFOR=id;AVRET='pick';showSplash('av')},
  setav:function(_,b){var p=DB.players[AVFOR],v=b.getAttribute('data-v');if(!p||AVS.indexOf(v)<0)return;p.av=v;touch(AVFOR);if(AVRET==='enter'){AVRET='';enter()}else{showSplash('pick');if(!R)home()}},
  editp:function(_,b){var id=b.getAttribute('data-p');if(!canUse(id))return;EDIT=id;showSplash('edit')},
  resetp:function(_,b){
    var id=b.getAttribute('data-p'),p=DB.players[id];if(!p||!canUse(id))return;
    if(RSARM!==id){RSARM=id;showSplash('pick');setTimeout(function(){if(RSARM===id){RSARM=null;if(SPM==='pick')showSplash('pick')}},4000);return}
    RSARM=null;var n=blank();n.name=p.name;n.pin=p.pin;n.av=p.av;n.rs=Date.now();DB.players[id]=n;if(DB.cur===id)P=n;
    touch(id);toast('↺ '+p.name+' kreće ispočetka');showSplash('pick');if(!R)home();
  }
};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b||b.disabled)return;var f=ACT[b.getAttribute('data-a')];if(f)f(b.getAttribute('data-id'),b)});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if($('ov').className)closeOv();return}
  if(SPM||$('ov').className||!R||e.ctrlKey||e.metaKey||e.altKey)return;
  if(R.view==='card'){if(e.key==='Enter'){e.preventDefault();ACT.cnext()}return}
  if(R.view!=='task')return;
  var k=e.key;
  if(k==='Enter'){e.preventDefault();check();return}
  if(/^[0-9]$/.test(k)){typeKey(k);return}
  if(k===','||k==='.'){typeKey(',');return}
  if(k==='Backspace'){e.preventDefault();typeKey('⌫');return}
  if(k==='Tab'){e.preventDefault();moveAB(e.shiftKey?-1:1);return}
  if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();moveAB(1);return}
  if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();moveAB(-1);return}
  if((k==='/'||k===' ')&&AB&&/[wn]$/.test(AB)&&KIND[AB]==='f'){e.preventDefault();moveAB(1)}
});
/* za automatske testove (izvor/test_mat.py) */
window.__mat={set:function(t){var it=R.q[R.i];t.sk=it.sk;it.t=t;it.g=t.steps?1:0;it.si=0;it.dn=[];it.fb='';it.done=0;it.owl=0;it.bad=0;it.tries=0;IN={};KIND={};RES={};AB=null;showTask()},run:function(){return R},player:function(){return P},db:function(){return DB},skills:SKL,stations:STS,exam:EXAM,gen:gen,known:function(){return pKnown(P)},
  cur:function(){var it=R&&R.q&&R.q[R.i];if(!it||!it.t)return null;return{sk:it.sk,v:it.t.v,g:!!(it.g&&it.t.steps),si:it.si,done:!!it.done,ret:it.ret||0,owl:it.owl||0,q:it.t.q,parts:curParts(it).map(function(x){return{id:'p'+x.i,k:x.p.k,a:x.p.a,raw:!!x.p.raw,one:!!x.p.one,imp:!!x.p.imp,n:x.p.o?x.p.o.length:0}})}}};
home();
showSplash('pick');
cloudStart();
if('serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){})});
