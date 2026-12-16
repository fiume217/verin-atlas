/* Tajna razlomaka, proba 2.0: aplikacija.
   Teorija ide kroz kartice (dodir, bez upisa), račun ide na papir.
   Izvor: sadrzaj.js (kartice), crtezi.js (crteži), ovaj app.js; build.py ih slaže u ../index.html. */
(function(){
'use strict';
var KLJUC='verina-matematika-proba-v1',D=SADRZAJ,app=document.getElementById('app');

/* ---------- stanje (pamti se na uređaju) ---------- */
function prazno(){return{v:1,lek:{},cringe:{},s67:{},kriv:{},zagr:{},rod:false}}
function ucitaj(){var o=null,p=prazno(),k;try{o=JSON.parse(localStorage.getItem(KLJUC)||'null')}catch(e){}
  if(!o||o.v!==1)o=p;for(k in p)if(o[k]==null)o[k]=p[k];return o}
var S=ucitaj();
function spremi(){try{localStorage.setItem(KLJUC,JSON.stringify(S))}catch(e){}}
(function(){var m=/[?&]roditelj=([01])/.exec(location.search);if(m){S.rod=m[1]==='1';spremi()}})();

/* ---------- pomoćno ---------- */
function $(s,r){return(r||document).querySelector(s)}
function danas(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function mijesaj(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function idi(h){if(location.hash==='#'+h)ruta();else location.hash='#'+h}

var LEK={},RED=[];
D.cjeline.forEach(function(c){(c.lekcije||[]).forEach(function(l){l.cj=c;LEK[l.id]=l;RED.push(l)})});
function gotova(id){return!!(S.lek[id]&&S.lek[id].gotovo)}
function otkljucana(id){if(S.rod)return true;var i=RED.indexOf(LEK[id]);return i===0||gotova(RED[i-1].id)}
function cjelinaGotova(c){return!c.uskoro&&c.lekcije.every(function(l){return gotova(l.id)})}
function cjelinaOtvorena(c){return!c.uskoro&&otkljucana(c.lekcije[0].id)}
function imaS67(l){return JSON.stringify(l.kartice).indexOf('{6/7}!')>=0}
function sljedeca(l){var i=RED.indexOf(l);return i>=0&&i<RED.length-1?RED[i+1]:null}

/* ---------- zapis matematike → HTML ---------- */
function dio(x,gore){x=x.trim();var m=/^(\d+)>(\d+)$/.exec(x);
  if(!m)return x.replace(/\s*·\s*/g,' · ');
  return gore?'<span class="kr"><span class="nv">'+m[2]+'</span><span class="st">'+m[1]+'</span></span>'
             :'<span class="kr"><span class="st">'+m[1]+'</span><span class="nv">'+m[2]+'</span></span>'}
function govor(x){return x.replace(/\d+>(\d+)/g,'$1').replace(/·/g,'puta').trim()}
function raz(n,d){n=String(n);d=String(d);return '<span class="r" role="img" aria-label="'+govor(n)+' kroz '+govor(d)+'"><span class="b">'+dio(n,1)+'</span><span class="n">'+dio(d,0)+'</span></span>'}
function mat(s){if(s==null)return '';
  return String(s).replace(/\{([^{}]+)\}(!)?([.,;:?!])?/g,function(_,u,skriven,znak){
      var m=/^(\d+) (\d+(?:>\d+)?)\/(\d+(?:>\d+)?)$/.exec(u),i,h;
      if(m)h='<span class="mj"><span class="c">'+m[1]+'</span>'+raz(m[2],m[3])+'</span>';
      else{i=u.indexOf('/');h=raz(u.slice(0,i),u.slice(i+1))}
      if(skriven)h='<button type="button" class="s67" data-akc="s67" aria-label="6 kroz 7, skriveni razlomak">'+h+'</button>';
      return znak?'<span class="nb">'+h+znak+'</span>':h})  /* točka ili zarez ne smije ostati sam na početku retka */
    .replace(/\[\[/g,'<mark class="hl">').replace(/\]\]/g,'</mark>').replace(/ · /g,' <span class="puta">·</span> ')}
/* red računa: lomi se samo ispred znaka = */
function red(s){return '<div class="mat">'+String(s).split(' = ').map(function(x,i){return '<span class="komad">'+(i?'= ':'')+mat(x)+'</span>'}).join(' ')+'</div>'}
function jeRacun(q){return/^[\d\s·:+−=()]*$/.test(q.replace(/\{[^{}]+\}/g,''))}
function blok(b){if(b.m!=null)return red(b.m);if(b.t!=null)return '<p class="t">'+mat(b.t)+'</p>';if(b.crt)return CRT[b.crt.vrsta](b.crt);return ''}
function blokovi(a){return a.map(blok).join('')}
function oznaka(t){return '<span class="oznaka">'+t+'</span>'}
var IK={
 x:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5.5 18.5 19M19 5 5.5 18.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
 l:'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 kljuc:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
 kvaka:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4.5 13 10 18.5 20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'};

/* ---------- tijek lekcije ---------- */
var T=null;
function nova(c,kljuc){var st={};
  if(c.v==='pitanje'){st.red=mijesaj(c.op.map(function(_,i){return i}));st.odg=null}
  if(c.v==='primjer')st.kor=0;
  if(c.v==='ti'){st.faza=0;st.kor=0;st.skup=0;st.izbor=null}
  if(c.v==='kuka')st.otk=false;
  return{c:c,kljuc:kljuc,st:st}}
function pokreni(lek,kartice,vrsta){
  T={lek:lek,vrsta:vrsta||'lekcija',k:[],i:0,izPrve:0,pitanja:0,ti:null,gotovo:false};
  kartice.forEach(function(x,i){var c=x.kljuc?x.c:x;T.k.push(nova(c,x.kljuc||lek.id+'-'+i));if(c.v==='pitanje')T.pitanja++});
  T.k.push({c:{v:'kraj'},kljuc:lek.id+'-kraj',st:{}});
  crtajLekciju(true)}
function ukKoraka(zad){return zad.reduce(function(a,z){return a+z.k.length},0)}
function skup(x){return x.st.skup?x.c.drugi:x.c.zad}
function gumb(x){var c=x.c,s=x.st;
  switch(c.v){
    case 'kuka':return!s.otk?{t:c.gumb,a:'otkrij'}:{t:'Dalje',a:'dalje'};
    case 'primjer':return s.kor<c.k.length?{t:s.kor?'Sljedeći korak':'Prvi korak',a:'korak'}:{t:'Dalje',a:'dalje'};
    case 'ti':if(!s.faza)return{t:'Usporedi',a:'usporedi'};
      if(s.kor<ukKoraka(skup(x)))return{t:'Sljedeći korak',a:'korak'};
      return{t:'Dalje',a:'dalje',off:s.izbor===null};
    case 'pitanje':return{t:'Dalje',a:'dalje',off:s.odg===null};
    case 'kraj':var n=T.vrsta==='lekcija'?sljedeca(T.lek):null;
      return n?{t:n.cj===T.lek.cj?'Sljedeća lekcija':'Na '+n.cj.nm.toLowerCase(),a:'sljedeca'}:{t:'Natrag na sadržaj',a:'izlaz'};
    default:return{t:'Dalje',a:'dalje'}}}
function odgovori(x,oi){var c=x.c,s=x.st,k=x.kljuc;if(s.odg!==null)return;
  s.odg=oi;s.tocno=!!c.op[oi].ok;s.novo=true;
  if(s.tocno){if(!x.ponovno)T.izPrve++;if(T.vrsta==='zagrijavanje'&&S.kriv[k]){S.kriv[k]--;if(!S.kriv[k])delete S.kriv[k]}}
  else{S.kriv[k]=(S.kriv[k]||0)+1;var kop=nova(c,k);kop.ponovno=true;T.k.splice(T.k.length-1,0,kop)}
  spremi();crtajLekciju()}
function zavrsi(){if(T.gotovo)return;T.gotovo=true;
  if(T.vrsta==='zagrijavanje')S.zagr={dan:danas(),tocno:T.izPrve,od:T.pitanja};
  else{var p=S.lek[T.lek.id]||{};S.lek[T.lek.id]={gotovo:1,izPrve:T.izPrve,od:T.pitanja,naj:Math.max(p.naj||0,T.izPrve),ti:T.ti,kad:danas(),puta:(p.puta||0)+1}}
  spremi()}

/* ---------- kartice ---------- */
function korak(k,novo){return '<li class="korak'+(novo?' novo':'')+'">'+red(k.m)+(k.z?'<p class="zasto">'+mat(k.z)+'</p>':'')+'</li>'}
function kKuka(c,s){return '<h1>'+c.n+'</h1>'+blokovi(c.b)+(s.otk?'<div class="otkriveno'+(s.novo?' novo':'')+'">'+blokovi(c.o)+'</div>':'')}
function kPrimjer(c,s){var h=oznaka('riješeni primjer')+'<h1>'+c.n+'</h1><div class="zad">'+mat(c.zad)+'</div><ol class="koraci">';
  for(var i=0;i<s.kor;i++)h+=korak(c.k[i],s.novo&&i===s.kor-1);
  return h+'</ol>'}
function kTi(x){var c=x.c,s=x.st,zad=skup(x),g=0,h=oznaka('sad ti')+'<h1>'+(s.skup?'Još jedan par':c.n)+'</h1>';
  h+='<p class="t">'+(s.faza?'Usporedi sa svojim računom, korak po korak.':s.skup?'Polako, korak po korak. Riješi u bilježnicu.':'Riješi u bilježnicu. Onda usporedi.')+'</p>';
  zad.forEach(function(z){h+='<div class="tiz"><div class="zad"><span class="oz">'+z.oz+')</span> '+mat(z.z)+'</div>';
    if(s.faza){h+='<ol class="koraci">';z.k.forEach(function(k){if(g<s.kor)h+=korak(k,s.novo&&g===s.kor-1);g++});h+='</ol>'}
    h+='</div>'});
  if(s.faza&&s.kor>=ukKoraka(zad)){
    if(s.izbor===null)h+='<div class="izbor"><p class="t">Je li tvoj rezultat isti?</p><button type="button" class="op" data-akc="ti-isto">Isto je kao moje</button><button type="button" class="op" data-akc="ti-nije">Nije isto</button></div>';
    else h+='<p class="zasto">'+(s.izbor==='isto'?'Odlično. Idemo dalje.':'U redu. Pravilo je na sljedećoj kartici, a na kraju cjeline čeka i video.')+'</p>'}
  return h}
function kPravilo(c){return oznaka('pravilo')+'<h1>'+c.n+'</h1><div class="pravilo">'+mat(c.p)+'</div>'+red(c.mini)+'<div class="zamka"><b>Zamka</b>'+mat(c.zamka)+'</div>'}
function kPitanje(x){var c=x.c,s=x.st,h=oznaka(x.ponovno?'još jednom':c.pon?'ponavljanje':'pitanje')+'<h1>'+c.tip+'</h1>';
  h+=jeRacun(c.q)?'<div class="zad">'+mat(c.q)+'</div>':'<p class="t pit">'+mat(c.q)+'</p>';
  h+='<div class="opcije">';
  s.red.forEach(function(oi){var o=c.op[oi],kl='op';
    if(s.odg!==null)kl+=o.ok?' ok':oi===s.odg?' ne':' tiho';
    h+='<button type="button" class="'+kl+'" data-akc="odg" data-i="'+oi+'"'+(s.odg!==null?' disabled':'')+'>'+mat(o.t)+'</button>'});
  h+='</div>';
  if(s.odg!==null)h+='<div class="povrat '+(s.tocno?'da':'ne')+(s.novo?' novo':'')+'" role="status"><b>'+(s.tocno?'Točno.':'Nije još.')+'</b> '+mat(c.obj)+(c.objm?red(c.objm):'')+(s.tocno?'':'<span class="opet">Ovo pitanje dolazi još jednom na kraju.</span>')+'</div>';
  return h}
function kKraj(){var l=T.lek,h='',c=l.cj,n;
  if(T.vrsta==='zagrijavanje')return '<h1>Zagrijano</h1><p class="t">Iz prve:</p><div class="velr">'+raz(T.izPrve,T.pitanja)+'</div><p class="t">Sutra opet tri pitanja.</p>';
  h+='<h1>'+(l.vrsta==='provjera'?'Provjera je prošla':'Lekcija je gotova')+'</h1>';
  h+='<p class="t">Iz prve:</p><div class="velr">'+raz(T.izPrve,T.pitanja)+'</div>';
  if(imaS67(l))h+=S.s67[l.id]?'<p class="t"><span class="nalj">'+raz(6,7)+'</span> Skriveni 6/7 je nađen.</p>':'<p class="t">U ovoj se lekciji skriva 6/7. Potraži ga u „Sad ti”.</p>';
  n=sljedeca(l);
  if(!n||n.cj!==c){h+='<div class="pravilo">Cjelina '+c.nm+' je gotova. Sad papir.</div>';
    if(c.listic)h+='<a class="op veza" href="'+c.listic.dat+'" target="_blank" rel="noopener">'+c.listic.nm+' (PDF)</a>'}
  else if(l.vrsta!=='provjera')h+='<p class="t">Pravilo i zamka su u šalabahteru.</p>';
  return h}

function crtajLekciju(novaKartica){var x=T.k[T.i],c=x.c,s=x.st,n=T.k.length-1,a=Math.min(T.i+1,n),tijelo,g,seg='',i,stari=$('#sadrzaj'),sk=stari&&!novaKartica?stari.scrollTop:0;
  if(c.v==='kraj'){zavrsi();tijelo=kKraj()}
  else if(c.v==='tekst')tijelo='<h1>'+c.n+'</h1>'+blokovi(c.b);
  else if(c.v==='kuka')tijelo=kKuka(c,s);
  else if(c.v==='primjer')tijelo=kPrimjer(c,s);
  else if(c.v==='ti')tijelo=kTi(x);
  else if(c.v==='pravilo')tijelo=kPravilo(c);
  else tijelo=kPitanje(x);
  g=gumb(x);
  for(i=0;i<n;i++)seg+='<i class="'+(i<T.i||c.v==='kraj'?'pun':i===T.i?'sad':'')+'"></i>';
  app.innerHTML='<div class="list lekcija boja-'+(T.lek.cj?T.lek.cj.boja:'zut')+'" data-vrsta="'+c.v+'" data-kljuc="'+x.kljuc+'">'+
    '<header class="vrh"><button type="button" class="ik" data-akc="izlaz" aria-label="Zatvori i vrati se na sadržaj">'+IK.x+'</button>'+
    '<div class="traka" aria-hidden="true">'+seg+'</div><div class="gdje" aria-label="Kartica '+a+' od '+n+'">'+raz(a,n)+'</div>'+
    (c.v==='kraj'?'':'<button type="button" class="cringe" data-akc="cringe" aria-pressed="'+(S.cringe[x.kljuc]?'true':'false')+'">cringe</button>')+'</header>'+
    '<main class="sadrzaj" id="sadrzaj"><article class="kartica">'+tijelo+'</article></main>'+
    '<footer class="dno">'+(T.i>0&&c.v!=='kraj'?'<button type="button" class="natrag" data-akc="natrag">Natrag</button>':'')+
    (c.v==='kraj'&&g.a!=='izlaz'?'<button type="button" class="natrag" data-akc="izlaz">Sadržaj</button>':'')+
    '<button type="button" class="glavni" id="glavni" data-akc="'+g.a+'"'+(g.off?' disabled':'')+'>'+g.t+'</button></footer></div>';
  if(T.vrsta==='lekcija'&&S.s67[T.lek.id])[].forEach.call(app.querySelectorAll('.s67'),function(b){b.classList.add('nadjen')});
  var sad=$('#sadrzaj'),nov=$('.novo',sad);sad.scrollTop=sk;s.novo=false;
  if(nov&&nov.scrollIntoView)nov.scrollIntoView({block:'nearest',behavior:'smooth'});
  var gl=$('#glavni');if(gl&&!gl.disabled&&gl.focus)gl.focus({preventScroll:true})}

/* ---------- sadržaj (put) ---------- */
function redLekcije(l){var o=otkljucana(l.id),g=gotova(l.id),r=S.lek[l.id];
  return '<li><button type="button" class="lk'+(g?' got':o?' otv':' zak')+'" data-akc="otvori" data-lek="'+l.id+'"'+(o?'':' disabled')+'><span class="ln">'+l.nm+'</span>'+
    '<span class="ls">'+(g?'iz prve '+raz(r.izPrve,r.od):o?(l.opis||'kreni'):IK.kljuc)+'</span></button></li>'}
function redCjeline(c,i){var otv=cjelinaOtvorena(c),got=cjelinaGotova(c),h;
  h='<li class="cj boja-'+c.boja+(c.uskoro?' usk':got?' got':otv?' otv':' zak')+'" data-cj="'+c.id+'"><div class="cjgl"><span class="br">'+(c.finale?'':(i+1)+'.')+'</span>'+
    '<span class="ime"><span>'+c.nm+'</span></span><span class="stanje">'+(c.uskoro?'stiže':got?IK.kvaka:otv?'':IK.kljuc)+'</span></div>'+
    '<p class="str">udžbenik, str. '+c.str+'</p>';
  if(!c.uskoro){h+='<ul class="lek">'+c.lekcije.map(redLekcije).join('')+'</ul>';
    if(otv&&(c.listic||c.video)){h+='<div class="dodaci">';
      if(c.listic&&(got||S.rod))h+='<a class="dod" href="'+c.listic.dat+'" target="_blank" rel="noopener">'+c.listic.nm+' (PDF)</a>';
      if(c.video)h+='<button type="button" class="dod" data-akc="video" data-cj="'+c.id+'">Nije sjelo? Video, '+c.video.traje+'</button>';
      h+='</div>'}}
  return h+'</li>'}
function crtajPut(){var uk=RED.filter(imaS67).length,nad=RED.filter(function(l){return S.s67[l.id]}).length,ima=RED.some(function(l){return gotova(l.id)}),h;
  h='<div class="list put"><main class="sadrzaj" id="sadrzaj"><header class="naslovnica"><h1><span>Tajna razlomaka</span></h1>'+
    '<p class="pod">Ovdje skužiš zašto. Računaš u bilježnicu.</p>'+
    '<p class="skup"><span class="nalj'+(nad?'':' prazna')+'">'+raz(6,7)+'</span><span>U lekcijama se skriva 6/7. Nađeno: '+nad+' od '+uk+'.</span></p></header>';
  if(ima)h+='<button type="button" class="zagr" data-akc="idi" data-h="zagrijavanje"><b>Zagrijavanje</b><span>'+(S.zagr.dan===danas()?'danas riješeno, iz prve '+raz(S.zagr.tocno,S.zagr.od):'3 pitanja iz onoga što već znaš')+'</span></button>';
  h+='<ol class="cjeline">'+D.cjeline.map(redCjeline).join('')+'</ol>'+
    '<div class="alati"><button type="button" class="alat" data-akc="idi" data-h="salabahter">Šalabahter</button>'+(S.rod?'<button type="button" class="alat" data-akc="idi" data-h="roditelj">Za roditelje</button>':'')+'</div>'+
    '<p class="verzija" id="verzija">'+D.verzija+(S.rod?' Roditeljski način.':'')+'</p></main></div>';
  app.innerHTML=h;dugiPritisak($('#verzija'))}
function dugiPritisak(el){var t=null;function stani(){clearTimeout(t);t=null}
  el.addEventListener('pointerdown',function(){stani();t=setTimeout(function(){S.rod=!S.rod;spremi();crtajPut()},1200)});
  ['pointerup','pointerleave','pointercancel'].forEach(function(e){el.addEventListener(e,stani)});
  el.addEventListener('contextmenu',function(e){e.preventDefault()})}

/* ---------- šalabahter, roditelji, video ---------- */
function zaglavlje(t){return '<header class="vrh"><button type="button" class="ik" data-akc="idi" data-h="put" aria-label="Natrag na sadržaj">'+IK.l+'</button><h1 class="vn">'+t+'</h1></header>'}
function crtajSalabahter(){var h='';
  RED.forEach(function(l){if(gotova(l.id)||S.rod)l.kartice.forEach(function(c){if(c.v==='pravilo')h+='<section class="sal boja-'+l.cj.boja+'"><h2>'+c.n+'</h2><div class="pravilo">'+mat(c.p)+'</div>'+red(c.mini)+'<div class="zamka"><b>Zamka</b>'+mat(c.zamka)+'</div></section>'})});
  app.innerHTML='<div class="list">'+zaglavlje('Šalabahter')+'<main class="sadrzaj" id="sadrzaj">'+(h||'<p class="t prazno">Šalabahter se puni sam. Svaka gotova lekcija doda jedno pravilo i jednu zamku.</p>')+'</main></div>'}
function opisKartice(k){var m=/^(.+)-(\d+)$/.exec(k),l=m&&LEK[m[1]],c=l&&l.kartice[+m[2]];if(!c)return k;
  return l.nm+', kartica '+(+m[2]+1)+': '+(c.n||c.tip||c.v)}
function crtajRoditelja(){var h='<p class="t">Ovo vidi samo onaj tko zna za dugi pritisak na verziju. U ovom je načinu sve otključano.</p><div class="rtw"><table class="rt"><tr><th>Lekcija</th><th>Iz prve</th><th>Sad ti</th><th>6/7</th><th>Puta</th></tr>',kr=Object.keys(S.cringe),TI={isto:'isto iz prve',drugi:'isto tek na drugom paru',nije:'nije isto'};
  RED.forEach(function(l){var r=S.lek[l.id];h+='<tr><td>'+l.nm+'</td><td>'+(r?raz(r.izPrve,r.od):'još nije')+'</td><td>'+(r&&r.ti?TI[r.ti]:'')+'</td><td>'+(imaS67(l)?(S.s67[l.id]?'da':'ne'):'')+'</td><td>'+(r?r.puta:'')+'</td></tr>'});
  h+='</table></div><h2>Označeno kao cringe</h2>'+(kr.length?'<ul class="crl">'+kr.map(function(k){return '<li>'+opisKartice(k)+'</li>'}).join('')+'</ul>':'<p class="t">Ništa nije označeno.</p>');
  h+='<h2>Zagrijavanje</h2><p class="t">'+(S.zagr.dan?'Zadnji put '+S.zagr.dan+', iz prve '+S.zagr.tocno+' od '+S.zagr.od+'.':'Još nije rađeno.')+'</p>';
  h+='<h2>Listići</h2>'+D.cjeline.filter(function(c){return c.listic}).map(function(c){return '<a class="op veza" href="'+c.listic.dat+'" target="_blank" rel="noopener">'+c.nm+': '+c.listic.nm.toLowerCase()+' (PDF)</a>'}).join('');
  h+='<div class="alati"><button type="button" class="alat" data-akc="reset" id="reset">Poništi napredak</button><button type="button" class="alat" data-akc="rod-izlaz">Izađi iz roditeljskog načina</button></div>';
  app.innerHTML='<div class="list">'+zaglavlje('Za roditelje')+'<main class="sadrzaj" id="sadrzaj">'+h+'</main></div>'}
function zatvoriVideo(){var v=$('#video');if(v)v.parentNode.removeChild(v)}
function otvoriVideo(c){zatvoriVideo();var v=c.video,o=document.createElement('div');o.id='video';o.className='prekrivac';
  o.innerHTML='<div class="vokvir" role="dialog" aria-label="'+v.nm+'"><div class="vgl"><b>'+v.nm+'</b><button type="button" class="ik" data-akc="video-zatvori" aria-label="Zatvori video">'+IK.x+'</button></div>'+
    '<div class="vplayer"><iframe src="https://www.youtube-nocookie.com/embed/'+v.yt+'?rel=0&amp;playsinline=1" title="'+v.nm+'" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'+
    '<p class="t mala">Ne otvara se? <a href="https://www.youtube.com/watch?v='+v.yt+'" target="_blank" rel="noopener">Otvori video na YouTubeu.</a></p></div>';
  document.body.appendChild(o)}
function nalijepi67(){var n=document.createElement('div');n.className='let67';n.innerHTML='<span class="nalj">'+raz(6,7)+'</span><b>Nađen!</b>';document.body.appendChild(n);
  setTimeout(function(){if(n.parentNode)n.parentNode.removeChild(n)},1700)}

/* ---------- zagrijavanje: 3 pitanja iz gotovih lekcija, prvo ona koja su išla krivo ---------- */
function zagrijavanje(){var b=[];
  RED.forEach(function(l){if(gotova(l.id))l.kartice.forEach(function(c,i){if(c.v==='pitanje')b.push({c:c,kljuc:l.id+'-'+i})})});
  b=mijesaj(b);b.sort(function(p,q){return(S.kriv[q.kljuc]||0)-(S.kriv[p.kljuc]||0)});
  return b.slice(0,3)}

/* ---------- radnje ---------- */
var AKC={
 idi:function(b){idi(b.getAttribute('data-h'))},
 otvori:function(b){idi('l='+b.getAttribute('data-lek'))},
 izlaz:function(){idi('put')},
 dalje:function(){if(!T)return;var g=gumb(T.k[T.i]);if(g.off)return;if(T.i<T.k.length-1){T.i++;crtajLekciju(true)}},
 natrag:function(){if(T&&T.i>0){T.i--;crtajLekciju(true)}},
 korak:function(){var s=T.k[T.i].st;s.kor++;s.novo=true;crtajLekciju()},
 otkrij:function(){var s=T.k[T.i].st;s.otk=true;s.novo=true;crtajLekciju()},
 usporedi:function(){var s=T.k[T.i].st;s.faza=1;s.kor=1;s.novo=true;crtajLekciju()},
 'ti-isto':function(){var s=T.k[T.i].st;s.izbor='isto';T.ti=s.skup?'drugi':'isto';crtajLekciju()},
 'ti-nije':function(){var x=T.k[T.i],s=x.st;T.ti='nije';
   if(!s.skup&&x.c.drugi){s.skup=1;s.faza=0;s.kor=0;s.izbor=null;crtajLekciju(true)}else{s.izbor='nije';crtajLekciju()}},
 odg:function(b){odgovori(T.k[T.i],+b.getAttribute('data-i'))},
 cringe:function(){var k=T.k[T.i].kljuc;if(S.cringe[k])delete S.cringe[k];else S.cringe[k]=1;spremi();crtajLekciju()},
 s67:function(b){if(!T||T.vrsta!=='lekcija'||S.s67[T.lek.id])return;S.s67[T.lek.id]=1;spremi();b.classList.add('nadjen');nalijepi67()},
 sljedeca:function(){var n=sljedeca(T.lek);if(n)idi('l='+n.id)},
 video:function(b){var id=b.getAttribute('data-cj');D.cjeline.forEach(function(c){if(c.id===id)otvoriVideo(c)})},
 'video-zatvori':zatvoriVideo,
 reset:function(b){if(b.getAttribute('data-sigurno')){S=prazno();S.rod=true;spremi();crtajRoditelja()}else{b.setAttribute('data-sigurno','1');b.textContent='Sigurno? Dodirni još jednom'}},
 'rod-izlaz':function(){S.rod=false;spremi();idi('put')}};
document.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-akc]'):null;if(!b||b.disabled)return;var f=AKC[b.getAttribute('data-akc')];if(f)f(b,e)});
document.addEventListener('keydown',function(e){if(!T||e.target.tagName==='BUTTON'&&(e.key==='Enter'||e.key===' '))return;
  if(e.key==='ArrowRight'||e.key==='Enter'){var g=$('#glavni');if(g&&!g.disabled)g.click()}
  else if(e.key==='ArrowLeft')AKC.natrag();else if(e.key==='Escape')AKC.izlaz()});

/* ---------- rute ---------- */
function ruta(){var h=location.hash.replace(/^#/,''),l,z,n=$('.let67');zatvoriVideo();if(n)n.parentNode.removeChild(n);
  if(h.indexOf('l=')===0){l=LEK[h.slice(2)];
    if(l&&otkljucana(l.id)){pokreni(l,l.kartice);return}
    history.replaceState(null,'','#put')}
  else if(h==='zagrijavanje'){z=zagrijavanje();if(z.length){pokreni({id:'zagr',nm:'Zagrijavanje'},z,'zagrijavanje');return}history.replaceState(null,'','#put')}
  else if(h==='salabahter'){T=null;crtajSalabahter();return}
  else if(h==='roditelj'&&S.rod){T=null;crtajRoditelja();return}
  T=null;crtajPut()}
window.addEventListener('hashchange',ruta);
ruta();
})();
