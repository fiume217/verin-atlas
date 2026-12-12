/* ======================= (2.0) SADRŽAJ: jezgra = Verina bilježnica, bonus = samo udžbenik =======================
   Lekcija = koraci: 'c0' kartica postaje, 'cP' kartica o padežu, 'i9' uvod u tablicu zadatka 9,
   '9:sen' tablica kroz rečenice, '9:hint' fale 2 oblika, '9:mid' pola (ponavljanje), '21:hint' pisanje uz trag slovima, '18' zadatak iz glave.
   k.bn = bonus (samo udžbenik): ne ulazi u mini test, probni ispit, ponavljanje ni greške. */
var PADN=['nominativ','genitiv','dativ','akuzativ','vokativ','lokativ','instrumental'];
var V4=['osobna','povratna','posvojna','povratno-posvojna']; /* „Zamjenice (nastavak)” */
var V5=['osobna','posvojna','povratno-posvojna','povratna','upitna']; /* zelena tablica vrsta, stupci redom kao u bilježnici */
var CIJI=['Čiji?','Čija?','Čije?'];
(function(){
  var S1=ST[0],S2=ST[1],S3=ST[2],S4=ST[3],S5=ST[4],S6=ST[5];
  function K(S,n){return TK[S.id+'-'+n]}
  function add(S,k){k.id=S.id+'-'+(S.k.length+1);k.S=S;S.k.push(k);TK[k.id]=k;ALL.push(k);return k}
  function setTb(S,n,z,cols,rows,tip,note){var t=tb(z,cols,rows,tip,note),k=K(S,n);k.z=t.z;k.cols=t.cols;k.r=t.r;k.tip=t.tip;k.note=t.note;return k}
  function txt(S,n,q,why,a,o){var k=K(S,n);k.q=q;if(why)k.why=why;if(a)k.a=k.t==='wr'?a.split('|'):a;if(o)k.o=o}
  function bonus(S,list){list.forEach(function(n){K(S,n).bn=1})}
  function tips(S,o){Object.keys(o).forEach(function(n){var k=K(S,n);if(!k)throw new Error('nema zadatka '+S.id+'-'+n);k.tip=o[n]})}
  function frames(k,pn,ck,fr,skip){k.pn=pn;k.ck=ck;k.fr=fr;k.frskip=skip||{}}
  var end='<p>Sad ti: dopuni rečenice i složi cijelu sklonidbu.</p>';

  /* ---------- tablice: oblici kako su zapisani u bilježnici; dvostruki oblici iz udžbenika priznaju se, ali se ne prikazuju ---------- */
  setTb(S1,9,'ja',NN,['ja;-','mene;me','meni;mi','mene;me','-;-','meni;-','mnom~mnome;-']);
  setTb(S1,11,'on',NN,['on;-','njega;ga','njemu;mu','njega;ga~nj','-;-','njemu;-','njim~njime;-']);
  setTb(S1,12,'ona',NN,['ona;-','nje;je','njoj;joj','nju;je/ju','-;-','njoj;-','njom~njome;-'],'U akuzativu su dva kraća oblika: je i ju. Prednost ima je.');
  setTb(S3,11,'moj',['dulji oblik','kraći oblik'],['moj;-','mojeg/mojega;mog/moga','mojem/mojemu;mom/momu~mome','mojeg/mojega;mog/moga','moj;-','mojem/mojemu;mom/momu~mome','mojim;-'],'Akuzativ je ovdje za živo i jednak je genitivu (vidim mog brata); za neživo je moj.','U akuzativu napiši oblike za živo.');
  setTb(S3,12,'moja',['oblik'],['moja','moje','mojoj','moju','moja','mojoj','mojom']);
  setTb(S5,15,'koji (jednina)',['oblik'],['koji','kojeg/kojega','kojem/kojemu','kojeg/kojega','-','kojem/kojemu','kojim'],'Akuzativ je ovdje za živo; za neživo je koji.','U akuzativu napiši oblik za živo.');
  setTb(S5,28,'koji (množina)',['oblik'],['koji','kojih','kojim~kojima','koje','-','kojim/kojima','kojim/kojima']);
  K(S6,10).z='ovaj';K(S6,11).z='ova';

  /* ---------- rečenice za sklonidbu: 'redak_stupac' → [rečenica, pitanje] ---------- */
  var OS={'1_0':['Bez ___ ne ide.','Bez koga?'],'1_1':['Nema ___ doma.','Nema koga?'],'2_0':['Ide prema ___.','Prema komu?'],'2_1':['Daje ___ knjigu.','Daje komu?'],'3_0':['Ovo je za ___.','Za koga?'],'3_1':['Vidi ___.','Vidi koga?'],'4_0':['Hej, ___!','Koga dozivamo?'],'5_0':['Priča o ___.','O komu?'],'6_0':['Ide s ___.','S kim?']};
  [[9,'ja'],[10,'ti'],[11,'on'],[12,'ona'],[13,'mi'],[14,'vi'],[15,'oni']].forEach(function(x){var k=K(S1,x[0]),f={};cells(k).forEach(function(c){f[c]=OS[c]});if(x[1]==='ja')f['6_0']=['Ide sa ___.','S kim?'];frames(k,x[1],'ls',f)});
  K(S1,11).senx={'3_1':['nj']}; /* „nj” dolazi samo iza prijedloga (za nj), pa u rečenici „Vidi ___.” ne vrijedi */
  frames(K(S2,9),'sebe','ls',{'1_0':['Dao je sve od ___.','Od koga?'],'2_0':['Bio je strog prema ___.','Prema komu?'],'2_1':['Napravio ___ je mjesto za spavanje.','Napravio je komu?'],'3_0':['Vidim ___ u zrcalu.','Vidim koga?'],'3_1':['Češljam ___.','Češljam koga?'],'5_0':['Brine se samo o ___.','O komu?'],'6_0':['Uvijek nosi torbu sa ___.','S kim?']},{'1_1':1});
  var MOJ=function(g,d,a,v,l,i){return{'1_0':g,'1_1':g,'2_0':d,'2_1':d,'3_0':a,'3_1':a,'4_0':v,'5_0':l,'5_1':l,'6_0':i}};
  frames(K(S3,11),'moj','dk',MOJ(['Nema ___ brata.','Čijeg brata nema?'],['Ana piše ___ bratu.','Čijem bratu piše?'],['Ana vidi ___ brata.','Čijeg brata vidi?'],['Dođi, ___ brate!','Koga dozivamo?'],['Ana priča o ___ bratu.','O čijem bratu priča?'],['Ana ide s ___ bratom.','S čijim bratom ide?']));
  frames(K(S3,12),'moja','',{'1_0':['Nema ___ sestre.','Čije sestre nema?'],'2_0':['Ana piše ___ sestri.','Čijoj sestri piše?'],'3_0':['Ana vidi ___ sestru.','Čiju sestru vidi?'],'4_0':['Dođi, ___ sestro!','Koga dozivamo?'],'5_0':['Ana priča o ___ sestri.','O čijoj sestri priča?'],'6_0':['Ana ide s ___ sestrom.','S čijom sestrom ide?']});
  frames(K(S5,14),'tko','pron',{'1_0':['Bez ___ ne ideš na izlet?','Pitamo za osobu, u genitivu.'],'1_1':['___ se najviše boji pitanje?','Pitamo za stvar, u genitivu.'],'2_0':['___ pišeš pismo?','Pitamo za osobu, u dativu.'],'2_1':['___ se čudiš?','Pitamo za stvar, u dativu.'],'3_0':['U ___ je zaljubljen usklik?','Pitamo za osobu, u akuzativu.'],'3_1':['___ čitaš?','Pitamo za stvar, u akuzativu.'],'5_0':['O ___ pričaš?','Pitamo za osobu, u lokativu.'],'5_1':['O ___ sanjaš?','Pitamo za stvar, u lokativu.'],'6_0':['S ___ se igraš?','Pitamo za osobu, u instrumentalu.'],'6_1':['___ pišeš zadaću?','Pitamo za stvar, u instrumentalu.']});
  frames(K(S5,15),'koji','',{'1_0':['Bez ___ prijatelja ne ideš?','Bez koga?'],'2_0':['___ prijatelju pišeš?','Komu pišeš?'],'3_0':['___ prijatelja zoveš?','Koga zoveš?'],'5_0':['O ___ prijatelju pričaš?','O komu?'],'6_0':['S ___ prijateljem ideš?','S kim?']});
  frames(K(S5,28),'koji','',{'1_0':['Bez ___ ljudi ne ideš?','Bez koga?'],'2_0':['___ ljudima pišeš?','Komu pišeš?'],'3_0':['___ ljude zoveš?','Koga zoveš?'],'5_0':['O ___ ljudima pričaš?','O komu?'],'6_0':['S ___ ljudima ideš?','S kim?']});
  K(S5,15).pnx='koji (jednina)';K(S5,15).tagx='jednina';K(S5,28).pnx='koji (množina)';K(S5,28).tagx='množina';
  frames(K(S6,10),'ovaj','',{'1_0':['Nema ___ dječaka.','Koga nema?'],'2_0':['Pišem ___ dječaku.','Komu pišem?'],'3_0':['Vidim ___ dječaka.','Koga vidim?'],'5_0':['Pričam o ___ dječaku.','O komu?'],'6_0':['Idem s ___ dječakom.','S kim?']});
  frames(K(S6,11),'ova','',{'1_0':['Nema ___ knjige.','Čega nema?'],'2_0':['Radujem se ___ knjizi.','Čemu se radujem?'],'3_0':['Čitam ___ knjigu.','Što čitam?'],'5_0':['Pričam o ___ knjizi.','O čemu?'],'6_0':['Idem u školu s ___ knjigom.','S čim?']});

  /* ---------- uvodi u tablice ---------- */
  K(S1,9).intro={h:'Sklonidba: ja',b:'<p>Osobne zamjenice <b>sklanjaju se</b>: mijenjaju oblik po padežima. U genitivu, dativu i akuzativu imaju <b>dva oblika</b>:</p><table class="rt"><tr><th>naglašeni oblik</th><th>nenaglašeni oblik</th></tr><tr><td>mene, meni (dulji)</td><td>me, mi (kraći)</td></tr></table><p class="ex"><b>Mene</b> su pozvali na rođendan.<br>Pozvali su <b>me</b> na rođendan.</p>'+end};
  K(S1,10).intro={h:'Sklonidba: ti',b:'<p>Zamjenica <b>ti</b> sklanja se kao <b>ja</b>:</p><p class="ex">mene → <b>tebe</b> · meni → <b>tebi</b> · me → <b>te</b></p><p>Ima i vokativ, kad nekoga dozivamo: <i>Hej, <b>ti</b>!</i></p>'+end};
  K(S1,11).intro={h:'Sklonidba: on',b:'<p>Dulji oblici zamjenice <b>on</b> počinju s <b>nj</b>:</p><p class="ex">Bez <b>njega</b> ne ide. · Ide prema <b>njemu</b>.</p><p>Kraći oblik je kraj duljega: nje<b>ga</b> → <b>ga</b>, nje<b>mu</b> → <b>mu</b>.</p>'+end};
  K(S1,12).intro={h:'Sklonidba: ona',b:'<p>Zamjenica <b>ona</b>:</p><p class="ex">Bez <b>nje</b> ne ide. · Ide prema <b>njoj</b>. · Ovo je za <b>nju</b>.</p><p>Kraći oblici su <b>je</b> (genitiv i akuzativ) i <b>joj</b> (dativ). U akuzativu postoji i kraći oblik <b>ju</b>; o njemu govori sljedeća lekcija.</p>'+end};
  K(S1,13).intro={h:'Sklonidba: mi',b:'<p>Zamjenica <b>mi</b>:</p><p class="ex">Bez <b>nas</b> ne ide. · Ide prema <b>nama</b>.</p><p><b>Nas</b> je i dulji i kraći oblik (u bilježnici: nas, nas). Kraći oblik od <i>nama</i> je <b>nam</b>.</p>'+end};
  K(S1,14).intro={h:'Sklonidba: vi',b:'<p>Zamjenica <b>vi</b> sklanja se kao <b>mi</b>:</p><p class="ex">nas → <b>vas</b> · nama → <b>vama</b> · nam → <b>vam</b></p><p>Ima i vokativ: <i>Hej, <b>vi</b>!</i></p>'+end};
  K(S1,15).intro={h:'Sklonidba: oni, one, ona',b:'<p>Zamjenice <b>oni</b>, <b>one</b> i <b>ona</b> (množina) imaju iste oblike:</p><p class="ex">Bez <b>njih</b> ne ide. · Ide prema <b>njima</b>.</p><p>Kraći oblici su <b>ih</b> (genitiv i akuzativ) i <b>im</b> (dativ).</p>'+end};
  K(S2,9).intro={h:'Sklonidba: sebe',b:'<p>Povratna zamjenica <b>sebe</b> nema nominativa ni vokativa. U genitivu, dativu i akuzativu ima dulji i kraći oblik:</p><p class="ex">sebe → <b>se</b> · sebi → <b>si</b></p><p>Kraći oblik u genitivu isti je kao u akuzativu (<b>se</b>), pa je u tablici već upisan.</p>'+end};
  K(S3,11).intro={h:'Sklonidba: moj',b:'<p>Posvojna zamjenica <b>moj</b> u genitivu, dativu i lokativu ima <b>dulji i kraći</b> oblik:</p><p class="ex">Nema <b>mojeg(a)</b> ili <b>mog(a)</b> brata.<br>Ana piše <b>mojem(u)</b> ili <b>mom(u)</b> bratu.</p><p>Akuzativ je (za živo) jednak genitivu: A = G.</p>'+end};
  K(S3,12).intro={h:'Sklonidba: moja',bn:1,b:'<p>Uz imenicu ženskoga roda zamjenica glasi <b>moja</b> i sklanja se kao pridjev:</p><p class="ex"><b>Moja</b> baka je najbolja. · <b>Mojoj</b> baki ništa nije teško.</p><p>Ovdje nema duljih i kraćih oblika.</p>'+end};
  K(S5,14).intro={h:'Sklonidba: tko i što',b:'<p>Upitne zamjenice promjenjiva su vrsta riječi i <b>sklanjaju se</b>. Oblike zamjenica <b>tko</b> i <b>što</b> već znaš: to su padežna pitanja!</p><p class="ex">U <b>koga</b> je zaljubljen usklik? – U uskličnik.<br><b>Čega</b> se najviše boji pitanje? – Odgovora.</p><p>Sad ti: dopuni pitanja i složi sklonidbu. Lijevi stupac pita za osobu (tko), desni za stvar (što).</p>'};
  K(S5,15).intro={h:'Sklonidba: koji (jednina)',b:'<p>Zamjenica <b>koji</b> sklanja se kao pridjev: koj<b>eg(a)</b>, koj<b>em(u)</b>, koj<b>im</b>.</p><p>U akuzativu: <b>kojeg(a)</b> za živo, <b>koji</b> za neživo.</p><p class="ex"><b>Kojeg</b> prijatelja zoveš? · <b>Koji</b> film gledaš?</p><p>Sad ti: dopuni pitanja (uz imenicu za živo) i složi sklonidbu.</p>'};
  K(S5,28).intro={h:'Sklonidba: koji (množina)',b:'<p>U množini zamjenica <b>koji</b> glasi: koji, <b>kojih</b>, <b>kojim</b>, <b>koje</b>, <b>kojim(a)</b>.</p><p class="ex"><b>Koje</b> ljude zoveš? · S <b>kojim</b> ljudima ideš?</p><p>Sad ti: dopuni pitanja i složi sklonidbu.</p>'};
  K(S6,10).intro={h:'Sklonidba: ovaj',bn:1,b:'<p>Pokazne zamjenice sklanjaju se kao pridjevi. Uz imenicu muškoga roda:</p><p class="ex">Nema <b>ovog(a)</b> dječaka. · Pričam o <b>ovom(e)</b> dječaku.</p>'+end};
  K(S6,11).intro={h:'Sklonidba: ova',bn:1,b:'<p>Uz imenicu ženskoga roda zamjenica glasi <b>ova</b>:</p><p class="ex">Nema <b>ove</b> knjige. · Čitam <b>ovu</b> knjigu.</p>'+end};

  /* ====================== 1. OSOBNE ====================== */
  add(S1,wr(3,'Emil je plemenit i vedar dječak. → ___ je plemenit i vedar dječak.','Zamijeni ime osobnom zamjenicom:','on','Emil → on. Osobna zamjenica zamjenjuje imenicu (ime).')); /* 41 */
  add(S1,wr(3,'S Emilom završava svijet čudesa. → S ___ završava svijet čudesa.','Zamijeni ime osobnom zamjenicom:','njim|njime','S Emilom → s njim: s kim? Instrumental zamjenice on.')); /* 42 */
  add(S1,wr(3,'Emila poznaju mnoga današnja djeca. → ___ poznaju mnoga današnja djeca.','Zamijeni ime osobnom zamjenicom:','njega','Emila → njega: poznaju koga? Akuzativ zamjenice on.')); /* 43 */
  add(S1,ch(5,'O [tebi] imam dobro mišljenje. Može li ovdje stajati kraći oblik (ti)?',['može','ne može'],'ne može','Iza prijedloga (o) stoji samo dulji oblik: o tebi. U bilježnici piše: nema kratice.')); /* 44 */
  add(S1,wr(3,'Sviđa li [ti] se Marija? → ___ se sviđa Marija?','Napiši naglašeni oblik:','tebi','Ti → tebi (dativ od ti): sviđa se komu?')); /* 45 */
  add(S1,ch(5,'Dragi učenici, pozivamo ___ na priredbu.',['vas','Vas'],'vas','Obraćamo se većem broju osoba: vas malim početnim slovom.')); /* 46 */
  add(S1,ch(5,'Baka ___ je zagrlila.',['ju','je'],'ju','Iza crte već stoji je (glagol biti). Dva je ne idu jedan do drugoga: Baka ju je zagrlila.')); /* 47 */
  add(S1,ch(5,'Svaki dan ___ vidim u školi.',['je','ju'],'je','Uz crtu nema drugog je, pa ide oblik koji ima prednost: je.')); /* 48 */
  add(S1,ch(5,'___ su pozvali na rođendan, a ne tebe.',['Mene','Me'],'Mene','Zamjenicu naglašavamo (mene, a ne tebe) i stoji na početku rečenice: dulji oblik.')); /* 49 bonus */
  add(S1,ch(5,'Ovaj dar je za ___.',['tebe','te'],'tebe','Iza prijedloga (za) stoji dulji oblik: za tebe.')); /* 50 bonus */
  add(S1,ch(5,'Baka ___ je ispekla kolač.',['mi','meni'],'mi','Usred rečenice, bez naglašavanja i bez prijedloga, stoji kraći oblik: Baka mi je ispekla kolač.')); /* 51 bonus */
  S1.cards=[
   {h:'Osobne zamjenice',b:'<p><b>Osobne zamjenice</b> su promjenjive riječi koje zamjenjuju najčešće imenice, odnosno osobe.</p><p class="ex"><u>Emil</u> je plemenit i vedar dječak.<br>→ <b>On</b> je plemenit i vedar dječak.</p><p>Zamjenica je u istom padežu kao imenica koju zamjenjuje: <i>s Emilom</i> → <i>s njim</i>.</p>'},
   {h:'Tko sudjeluje u razgovoru?',b:'<table class="rt"><tr><th></th><th>jednina</th><th>množina</th></tr><tr><td>1. <b>govorna</b> osoba<br>(tko govori)</td><td>ja</td><td>mi</td></tr><tr><td>2. <b>sugovorna</b> osoba<br>(s kim se govori)</td><td>ti</td><td>vi</td></tr><tr><td>3. <b>negovorna</b> osoba<br>(o komu se govori)</td><td>on, ona, ono</td><td>oni, one, ona</td></tr></table>'},
   {h:'Ju ili je?',b:'<p>Zamjenica <b>ona</b> u akuzativu ima dva kraća oblika: <b>je</b> i <b>ju</b>.</p><p>U hrvatskom jeziku prednost se daje obliku <b>je</b>:</p><p class="ex">Vidio sam <b>je</b> u gradu.</p><p><b>Ju</b> pišemo kad bi se inače našla dva <i>je</i> jedan do drugoga:</p><p class="ex">Nije <s>je</s> vidio. → Nije <b>ju</b> vidio.<br>Pozvao <s>je</s> je. → Pozvao <b>ju</b> je.</p>'},
   {h:'Kraći oblik → dulji oblik',b:'<p>Kraći (nenaglašeni) oblik možeš zamijeniti duljim (naglašenim) oblikom iste zamjenice, u istom padežu:</p><p class="ex">Pogledao <b>ga</b> je u čudu. → <b>njega</b><br>Vjeruje <b>nam</b> u potpunosti. → <b>nama</b></p><p>Iza prijedloga stoji samo dulji oblik – <b>nema kratice</b>:</p><p class="ex"><b>O tebi</b> imam dobro mišljenje.</p>'},
   {h:'Vi velikim slovom',b:'<p>Zamjenicu <b>vi</b> (vas, vam, vama) pišemo:</p><ul><li><b>velikim</b> početnim slovom kad se <b>jednoj osobi</b> obraćamo s poštovanjem</li><li><b>malim</b> početnim slovom kad se obraćamo <b>većem broju osoba</b></li></ul><p class="ex">Poštovani ravnatelju, zahvaljujemo <b>Vam</b> na pomoći.<br>Dragi učenici, zahvaljujemo <b>vam</b> na pomoći.</p>'},
   {h:'Kad dulji, a kad kraći oblik?',bn:1,b:'<p>Dulji, naglašeni oblik upotrebljavaš:</p><ul><li>kad zamjenicu želiš <b>naglasiti</b>: <i>Mene su pozvali, a ne tebe.</i></li><li>na <b>početku</b> rečenice: <i>Njemu je Lastavić pomogao.</i></li><li>iza <b>prijedloga</b>: <i>o meni, s njim, bez nje</i></li></ul><p>Kraći oblik ne može stajati na početku rečenice: <i>Pogledao <b>ga</b> je.</i> → <i><b>Njega</b> je pogledao.</i></p>'}
  ];
  S1.les=[
   ['Osobne zamjenice','c0 41 42:hint 43'],
   ['Govorna, sugovorna i negovorna osoba','c1 1 2 6 4 3 7'],
   ['Sklonidba: ja','i9 9:sen 9:hint 22 24'],
   ['Sklonidba: ti','i10 10:sen 10:hint 25 9:mid'],
   ['Sklonidba: on','i11 11:sen 11:hint 38 23 10:mid'],
   ['Sklonidba: ona','i12 12:sen 12:hint 11:mid'],
   ['Ju ili je?','c2 37 36 35 47 48'],
   ['Sklonidba: mi','i13 13:sen 13:hint 12:mid'],
   ['Sklonidba: vi','i14 14:sen 14:hint 13:mid'],
   ['Sklonidba: oni, one, ona','i15 15:sen 15:hint 14:mid'],
   ['Kraći oblik → dulji oblik','c3 21:hint 17 19 16 45 18 44 15:mid'],
   ['U kojem je padežu?','cP 29 33 31 32 28 27 30 34 26'],
   ['Vi velikim slovom','c4 39 40 46']
  ];
  S1.bon=[['Kad dulji, a kad kraći oblik?','c5 20 49 50 51']];
  bonus(S1,[20,49,50,51]);
  (function(){
   function o1(w){return 'Postavi si dva pitanja. Prvo: označuje li „'+w+'” onoga tko govori (1. osoba), onoga s kim se govori (2. osoba) ili onoga o komu se govori (3. osoba)? Drugo: je li to jedna osoba ili ih je više?'}
   function o2(w){return 'Postavi si dva pitanja. Prvo: označuje li „'+w+'” one koji govore (1. osoba), one s kojima se govori (2. osoba) ili one o kojima se govori (3. osoba)? Drugo: je li to jedna osoba ili ih je više?'}
   function dulji(kr,zam,pit){return '„'+kr+'” je kraći oblik zamjenice '+zam+'. Pitaj: '+pit+' Na početku rečenice stoji dulji oblik iste zamjenice.'}
   function glagol(g,a,b){return 'Postavi pitanje glagolom '+g+': '+a+' Probaj s duljim oblikom: '+b}
   var bez='Ispred zamjenice je prijedlog bez. Pitamo: bez koga? Tako pitamo i uz nema: nema koga? Koji padež odgovara na to pitanje?';
   var vi='Komu se obraćamo: jednoj osobi kojoj iskazujemo poštovanje ili većem broju osoba?';
   tips(S1,{1:o1('ja'),2:o1('ti'),3:o2('oni'),4:o2('mi'),5:o2('vi'),6:o1('ona'),
    7:'„mu” je kraći oblik zamjenice on: pomogli su komu? → njemu. '+o1('on'),
    8:'„nas” je oblik zamjenice mi: pozvali su koga? → nas. '+o2('mi'),
    16:dulji('im','oni','uputio je komu?'),17:dulji('me','ja','pitati koga?'),18:dulji('mu','on','pomogao je komu?'),
    19:dulji('nam','mi','vjeruje komu?'),20:dulji('joj','ona','poklonila je komu?'),21:dulji('ga','on','pogledao je koga?'),
    22:'„Mene” je dulji oblik: pozvali su koga? Usred rečenice, kad ništa posebno ne naglašavamo, stoji kraći oblik. Sjeti se: Vidi mene. → Vidi …',
    23:'Pitaj: razgovarali smo o komu? Iza prijedloga uvijek stoji dulji oblik. Sjeti se rečenice: Priča o …',
    24:'Pitaj: ideš u kino s kim? To je instrumental zamjenice ja. Sjeti se rečenice: Ide sa …',
    25:'Pitaj: mislim na koga? Iza prijedloga stoji dulji oblik zamjenice ti. Sjeti se rečenice: Ovo je za …',
    26:glagol('pitati','pitati koga? ili pitati komu?','pitati mene ili pitati meni?'),
    27:glagol('vjerovati','vjeruje koga? ili vjeruje komu?','vjeruje nas ili vjeruje nama?'),
    28:glagol('pogledati','pogledao je koga? ili komu?','pogledao je njega ili pogledao je njemu?'),
    29:bez,30:glagol('sviđati se','sviđa se koga? ili sviđa se komu?','sviđa se tebe ili sviđa se tebi?'),
    31:'Ispred zamjenice je prijedlog o. Pitamo: o komu? Koji padež uvijek ima prijedlog i odgovara na to pitanje?',
    32:'Ispred zamjenice je prijedlog s. Pitamo: s kim? Koji padež odgovara na pitanje s kim? čime?',
    33:bez,34:glagol('uputiti','uputio je koga? ili uputio je komu?','uputio je njih ili uputio je njima?'),
    35:'Pogledaj riječ iza crte: tamo već stoji je (glagol biti). Smiju li dva je stajati jedan do drugoga?',
    36:'Pogledaj riječ ispred crte: nije završava slogom je. Koji oblik pišemo da se je ne ponovi?',
    37:'Stoji li uz crtu glagol je ili riječ koja završava slogom je (kao nije)? Ako ne stoji, piše se oblik koji ima prednost.',
    38:'Pitaj: pomogao je komu? Dulji oblik je njemu. Kraći oblik je kraj duljega: zadnja dva slova.',
    39:vi,40:vi,46:vi,
    41:'Emil je dječak: jedna osoba o kojoj se govori. Pitamo: tko je plemenit? Kojom zamjenicom zamjenjujemo muško ime u nominativu?',
    42:'S Emilom: s kim? To je instrumental. Kako glasi instrumental zamjenice on? Sjeti se rečenice: Ide s …',
    43:'Emila poznaju: poznaju koga? To je akuzativ zamjenice on. Na početku rečenice stoji dulji oblik.',
    44:'Ispred zamjenice je prijedlog o. Što u bilježnici piše ispod rečenice „O tebi imam dobro mišljenje”?',
    47:'Pogledaj riječ iza crte: tamo već stoji je (glagol biti). Smiju li dva je stajati jedan do drugoga?',
    48:'Stoji li uz crtu glagol je ili riječ koja završava slogom je (kao nije)? Ako ne stoji, piše se oblik koji ima prednost.',
    49:'Zamjenica je na početku rečenice i naglašena je (… a ne tebe). Koji oblik tada stoji: dulji ili kraći?',
    50:'Ispred crte je prijedlog za. Koji oblik stoji iza prijedloga: dulji ili kraći?',
    51:'Zamjenica je usred rečenice, nije naglašena i ispred nje nema prijedloga. Koji oblik tada stoji: dulji ili kraći?',
    45:dulji('ti','ti','sviđa se komu?')});
  })();

  /* ====================== 2. POVRATNA ====================== */
  add(S2,ch(1,'Vidim [sebe] u zrcalu. Tko vidi sebe?',['ja','ti','on'],'ja','Vidim: to radim ja. Povratna zamjenica ovdje zamjenjuje osobnu zamjenicu ja.')); /* 24 */
  add(S2,ch(1,'Odijevam [se] na krevetu. Tko se odijeva?',['ja','ti','mi'],'ja','Odijevam: to radim ja. Radnju obavljam na sebi.')); /* 25 */
  add(S2,ch(1,'Češljaš [se] svako jutro. Tko se češlja?',['ja','ti','oni'],'ti','Češljaš: to radiš ti. Sebe zamjenjuje sve osobne zamjenice, pa i ti.')); /* 26 */
  add(S2,ch(1,'Dječaci [se] umivaju hladnom vodom. Tko se umiva?',['mi','vi','oni'],'oni','Umivaju se dječaci, dakle oni. Povratna zamjenica ista je za sve osobe.')); /* 27 */
  add(S2,ch(5,'U kojoj je rečenici povratni glagol?',['Smijem se šali.','Pričam šalu.'],'Smijem se šali.','Smijati se: glagol uza se ima povratnu zamjenicu se.')); /* 28 */
  add(S2,ch(5,'Djeca ___ natječu u trčanju.',['se','si'],'se','Natjecati se: povratni glagoli uza se imaju zamjenicu se.')); /* 29 */
  S2.cards=[
   {h:'Radnja na sebi',b:'<p class="ex">Vidim <b>sebe</b> u zrcalu. Tko vidi sebe? (ja)<br>Odijevam <b>se</b> na krevetu. Tko se odijeva? (ja)<br>Češljam <b>se</b>. Tko se češlja? (ja)</p><p><b>Povratna zamjenica sebe</b> zamjenjuje sve osobne zamjenice kada onaj tko obavlja radnju čini to <b>na sebi</b>.</p>'},
   {h:'Se ili si?',bn:1,b:'<p>Pitaj se <b>koga?</b> ili <b>komu?</b></p><ul><li>Umivam <b>koga</b>? Sebe → <b>se</b> (akuzativ): <i>Umivam se.</i></li><li>Napravio je <b>komu</b>? Sebi → <b>si</b> (dativ): <i>Napravio si je mjesto za spavanje.</i></li></ul>'},
   {h:'Povratni glagoli',bn:1,b:'<p><b>Povratni glagoli</b> uza se imaju povratnu zamjenicu <b>se</b>: smijem se, umivam se, skrbim se, natječem se.</p>'}
  ];
  S2.les=[
   ['Radnja na sebi','c0 24 25 26 27 1 2 6'],
   ['Sklonidba: sebe','i9 9:sen 9:hint 4 10 11'],
   ['U kojem je padežu?','cP 15 18 17 16']
  ];
  S2.bon=[['Se ili si?','c1 20 21 23 22 14'],['Povratni glagoli','c2 28 29']];
  bonus(S2,[14,20,21,22,23,28,29]);
  (function(){
   function op(w){return 'Tko obavlja radnju i na kome? Ako se radnja vraća na onoga tko je obavlja, „'+w+'” je povratna zamjenica (sebe, se, si). Ako je usmjerena na nekoga drugog, osobna je.'}
   function tk(g){return 'Pogledaj glagol „'+g+'”. Tko to radi? Taj isti radnju obavlja na sebi.'}
   tips(S2,{1:op('sebe'),2:op('tebe'),3:op('se'),4:op('si'),5:op('se'),6:op('nju'),7:op('njemu'),8:op('sebe'),
    10:'S kim? Treba ti instrumental povratne zamjenice: zadnji redak tablice.',
    11:'O komu? Iza prijedloga o treba ti lokativ povratne zamjenice.',
    12:'Izvan koga? Treba ti genitiv povratne zamjenice, dulji oblik.',
    13:'Kupila je komu? Treba ti dativ povratne zamjenice, dulji oblik.',
    14:'„Sebi” je dulji oblik u dativu. Koji je kraći oblik u dativu? Ima dva slova.',
    15:'Postavi pitanje glagolom vidjeti: vidim koga? ili vidim komu?',
    16:'Postavi pitanje: kupila je knjigu komu? ili koga?',
    17:'Ispred zamjenice je prijedlog sa. Pitamo: s kim? Koji padež odgovara na to pitanje?',
    18:'Ispred zamjenice je prijedlog o. Pitamo: o komu? Koji padež uvijek ima prijedlog?',
    19:'Ispred zamjenice je prijedlog izvan. Pitamo: izvan koga? Tako pitamo i uz nema: nema koga?',
    20:'Umivam koga ili komu? Ako je odgovor sebe, piše se se; ako je sebi, piše se si.',
    21:'Što je napravio? Sendvič. A komu ga je napravio: sebe ili sebi?',
    22:'Što je kupila? Torbu. A komu ju je kupila: sebe ili sebi?',
    23:'Češljam koga ili komu? Ako je odgovor sebe, piše se se; ako je sebi, piše se si.',
    24:tk('vidim'),25:tk('odijevam'),26:tk('češljaš'),27:'Tko se umiva? Dječaci. Kojom osobnom zamjenicom zamjenjujemo imenicu dječaci kad o njima govorimo?',
    28:'U kojoj rečenici uz glagol stoji povratna zamjenica se?',29:'Kako glasi glagol u rječniku: natjecati …? Koju zamjenicu ima uza se?'});
  })();

  /* ====================== 3. POSVOJNE ====================== */
  add(S3,ch(1,'Svake zime [moja] baka hrani gladne ptice.',CIJI,'Čija?','Čija baka? Moja. Baka je ženskog roda, pa pitamo čija.')); /* 36 */
  add(S3,ch(1,'Kad gusjenice navale na [njezin] kupus, ptice se zalijeću i kljucaju ih.',CIJI,'Čiji?','Čiji kupus? Njezin. Kupus je muškog roda, pa pitamo čiji.')); /* 37 */
  add(S3,ch(1,'[Naša] baka radije spašava pčele.',CIJI,'Čija?','Čija baka? Naša. Baka je ženskog roda, pa pitamo čija.')); /* 38 */
  add(S3,ch(1,'Nosi ih do obale kako bi se [njihova] krila osušila.',CIJI,'Čija?','Čija krila? Njihova. Krila su u množini srednjeg roda (ta krila), pa pitamo čija.')); /* 39 */
  add(S3,ch(1,'[Tvoj] vrt je njegovan.',PRIP,'sugovornoj osobi','Tvoj: vrt pripada onomu s kim razgovaram (ti).')); /* 40 */
  add(S3,ch(1,'[Njegovo] bilje napreduje.',PRIP,'negovornoj osobi','Njegovo: bilje pripada onomu o komu se govori (on).')); /* 41 */
  add(S3,ch(1,'[Naša] baka spašava pčele.',PRIP,'govornoj osobi','Naša: to je baka onih koji govore (mi).')); /* 42 */
  add(S3,ch(4,'[Njegova] baka peče kolače.',['ž. r., jd., N','ž. r., mn., N','m. r., jd., N','ž. r., jd., A'],'ž. r., jd., N','Baka: ženski rod, jednina, nominativ (tko peče?).')); /* 43 */
  add(S3,ch(4,'Iznad [njihovih] glava lete ptice.',['ž. r., mn., G','ž. r., jd., G','ž. r., mn., A','m. r., mn., G'],'ž. r., mn., G','Iznad čega? Glava (više njih): ženski rod, množina, genitiv.')); /* 44 */
  add(S3,ch(4,'Dođi ovamo, [moje] dijete!',['s. r., jd., V','s. r., jd., N','m. r., jd., V','s. r., mn., V'],'s. r., jd., V','Dijete dozivamo: vokativ. Dijete je srednjeg roda, jednina.')); /* 45 */
  add(S3,ch(4,'[Tvoj] život je lijep.',['m. r., jd., N','m. r., jd., A','s. r., jd., N','m. r., mn., N'],'m. r., jd., N','Život: muški rod, jednina, nominativ (što je lijepo?).')); /* 46 */
  txt(S3,10,'[Njegove] voćke su se rascvale.');
  txt(S3,30,'Mi smo ___ kuću, razrednice, brzo pronašli.','Obraćamo se jednoj osobi (razrednici) s poštovanjem: Vašu velikim slovom.');
  txt(S3,31,'Čuli smo da ___ razrednici rado putuju.','Obraćamo se većem broju osoba (učenicima koji imaju više razrednika): vaši malim slovom.');
  S3.cards=[
   {h:'Čije je što?',b:'<p class="ex">Svake zime <b>moja</b> baka hrani gladne ptice. (čija?)<br>Kad gusjenice navale na <b>njezin</b> kupus, ptice se zalijeću i kljucaju ih. (čiji?)</p><p><b>Posvojne zamjenice</b> odgovaraju na pitanje <b>čije je što?</b> i zamjenjuju posvojne pridjeve.</p><table class="rt"><tr><th></th><th>jednina</th><th>množina</th></tr><tr><td>1.</td><td>moj</td><td>naš</td></tr><tr><td>2.</td><td>tvoj</td><td>vaš</td></tr><tr><td>3.</td><td>njegov, njezin</td><td>njihov</td></tr></table>'},
   {h:'Kojoj osobi pripada?',b:'<p>Posvojna zamjenica kaže kojoj osobi što pripada:</p><table class="rt"><tr><td><b>Moja</b> baka voli prirodu.</td><td>pripadnost <b>govornoj</b> osobi</td></tr><tr><td><b>Tvoj</b> vrt je njegovan.</td><td>pripadnost <b>sugovornoj</b> osobi</td></tr><tr><td><b>Njegovo</b> bilje napreduje.</td><td>pripadnost <b>negovornoj</b> osobi</td></tr></table>'},
   {h:'Rod, broj i padež prema imenici',b:'<p>Posvojnim zamjenicama određujemo <b>rod, broj i padež prema imenici</b> na koju se odnose.</p><p class="ex"><b>Moja</b> baka je najbolja. → N, jd., ž. r.<br><b>Mojoj</b> baki ništa nije teško. → D, jd., ž. r.<br>S <b>našom</b> bakom svi su dobri. → I, jd., ž. r.</p><p>Nađi imenicu uz zamjenicu i odredi joj rod, broj i padež.</p>'},
   {h:'Njih ili njihov?',b:'<p>Pazi, ove dvije se lako pobrkaju!</p><ul><li><b>njih</b> je <b>osobna</b> zamjenica (od oni): <i>Vidio sam <b>njih</b>.</i></li><li><b>njihov</b> je <b>posvojna</b> zamjenica, kaže čije je što: <i>To je <b>njihov</b> pas.</i></li></ul>'},
   {h:'Vaš velikim slovom',b:'<p><b>Vaš</b> pišemo:</p><ul><li><b>velikim</b> početnim slovom kad se <b>jednoj osobi</b> obraćamo s poštovanjem</li><li><b>malim</b> početnim slovom kad se obraćamo <b>većem broju osoba</b></li></ul><p class="ex">Poštovani učitelju, uvijek će Vas se sjećati <b>Vaš</b> učenik.</p>'}
  ];
  S3.les=[
   ['Čije je što?','c0 36 37 38 39 3 6'],
   ['Kojoj osobi pripada?','c1 42 8 10 9 40 41'],
   ['Sklonidba: moj','i11 11:sen 11:hint 14 34 15'],
   ['Rod, broj i padež prema imenici','c2 43 21 44 46 45 19 20'],
   ['Njih ili njihov?','c3 1 2 26 27 4'],
   ['Vaš velikim slovom','c4 30 31 28 29']
  ];
  S3.bon=[['Sklonidba: moja','i12 12:sen 12:hint 16 17']];
  bonus(S3,[12,16,17]);
  (function(){
   function osp(w){return 'Pitaj se: zamjenjuje li „'+w+'” osobu (koga? komu?) ili kaže čije je nešto (čiji? čija? čije?)? Posvojna zamjenica stoji uz imenicu i kaže komu to pripada.'}
   function prip(w){return 'Od koje je osobne zamjenice nastala zamjenica „'+w+'”? Ja i mi govore (govorna osoba), s ti i vi se govori (sugovorna), o njemu, njoj i njima se govori (negovorna).'}
   function cj(n,r){return 'Zamjenica stoji uz imenicu „'+n+'”. '+r+' Za muški rod pitamo čiji, za ženski čija, za srednji čije.'}
   function rb(n,p){return 'Zamjenica se slaže s imenicom „'+n+'”. Odredi joj rod i broj, a padež pitanjem: '+p}
   var vv='Komu se obraćamo: jednoj osobi kojoj iskazujemo poštovanje ili većem broju osoba?';
   tips(S3,{1:osp('njihov'),2:osp('njih'),3:osp('tvoj'),4:osp('njih'),5:osp('njegovo'),6:osp('joj'),7:osp('naša'),
    8:prip('vaše'),9:prip('moja'),10:prip('njegove'),40:prip('tvoj'),41:prip('njegovo'),42:prip('naša'),
    13:'Pomogla je komu? Baki: ženski rod, jednina, dativ. Sjeti se rečenice iz bilježnice: … baki ništa nije teško.',
    14:'S kim se igra? S psom: muški rod, jednina, instrumental. Sjeti se tablice moj: zadnji redak.',
    15:'O komu? O prijatelju: muški rod, jednina, lokativ. Tvoj se sklanja kao moj: o mojem(u), mom(u) → o …',
    16:'Koga nema? Učiteljice: ženski rod, jednina, genitiv. Njihova se sklanja kao moja: nema moje → nema …',
    17:'Vidim što? Kuću: ženski rod, jednina, akuzativ. Naša se sklanja kao moja: vidim moju → vidim …',
    18:rb('baka','tko je najbolja?'),19:rb('baki','komu ništa nije teško?'),20:rb('bakom','s kim su svi dobri?'),
    21:rb('kosa','što je duga i smeđa? Pazi: je li kosa jedna ili ih je više?'),22:rb('knjige','što su ovo? Je li knjiga jedna ili ih je više?'),
    23:rb('prijatelja','bez koga nije zabavno? Je li prijatelj jedan ili ih je više?'),24:rb('psu','o komu smo razgovarali?'),25:rb('brata','vidim koga?'),
    26:'Koja od ovih dviju riječi može stajati uz imenicu i reći čije je nešto: … pas?',
    27:'Čija kuća? Traži se posvojna zamjenica za njih (oni). Kuća je ženskog roda, pa i zamjenica mora biti.',
    28:vv,29:vv,32:vv,30:'Komu se obraćamo? Riječ razrednice je vokativ jednine: jedna osoba, kojoj iskazujemo poštovanje.',
    31:'Razrednika je više. Može li jedna osoba imati više razrednika? Komu se onda obraćamo?',
    33:'Dijete dozivamo: vokativ. Dijete je srednjeg roda. Kako glasi moj u srednjem rodu: … dijete?',
    34:'Prijatelja dozivamo: vokativ muškog roda. U vokativu je posvojna zamjenica ista kao u nominativu.',
    35:rb('bako','dozivamo li baku ili o njoj nešto govorimo?'),
    36:cj('baka','Kojeg je roda baka?'),37:cj('kupus','Kojeg je roda kupus?'),38:cj('baka','Kojeg je roda baka?'),
    39:'Zamjenica stoji uz imenicu „krila”. Kažemo: ta krila, moja krila. Koje od triju pitanja završava jednako?',
    43:rb('baka','tko peče kolače?'),44:rb('glava','iznad čega lete ptice? Je li glava jedna ili ih je više?'),
    45:rb('dijete','dozivamo li dijete ili o njemu nešto govorimo?'),46:rb('život','što je lijepo?')});
  })();

  /* ====================== 4. POVRATNO-POSVOJNA ====================== */
  add(S4,ch(6,'Lastavić [mu] je pomogao.',V4,'osobna','Mu je kraći oblik od njemu (on): zamjenjuje osobu, pa je osobna.')); /* 23 */
  add(S4,ch(6,'Kraljević je dao [svoje] zlatne listiće.',V4,'povratno-posvojna','Listići pripadaju kraljeviću, koji obavlja radnju → svoje: povratno-posvojna.')); /* 24 */
  add(S4,ch(6,'[Njegov] šofer pomogao je piscu.',V4,'posvojna','Čiji šofer? Njegov: posvojna zamjenica.')); /* 25 */
  add(S4,ch(6,'Lastavić se želio vratiti [svojoj] trski.',V4,'povratno-posvojna','Trska pripada Lastaviću, koji obavlja radnju → svojoj: povratno-posvojna.')); /* 26 */
  add(S4,ch(6,'Napravio [si] je mjesto za spavanje.',V4,'povratna','Napravio je komu? Sebi → si: povratna zamjenica.')); /* 27 */
  add(S4,ch(6,'Mučilo [ga] je što ne može odletjeti.',V4,'osobna','Ga je kraći oblik od njega (on): zamjenjuje osobu, pa je osobna.')); /* 28 */
  S4.cards=[
   {h:'Svoje ili tuđe?',b:'<p class="ex">Tea nosi <b>njezinu</b> žutu majicu. → Ivaninu (tuđu)<br>Tea nosi <b>svoju</b> žutu majicu. → majica pripada Tei</p><p><b>Povratno-posvojna zamjenica svoj</b> zamjenjuje sve posvojne zamjenice. Njome se određuje da što pripada <b>onome tko obavlja neku radnju</b>.</p>'},
   {h:'Svoj za sve osobe',b:'<p class="ex">1. Ja ću ti dati <b>svoju</b> knjigu.<br>2. Ti ćeš mi dati <b>svoju</b> knjigu.<br>3. On, ona, ono će mi dati <b>svoju</b> knjigu.<br>1. Mi ćemo vam dati <b>svoje</b> knjige.<br>2. Vi ćete nam dati <b>svoje</b> knjige.<br>3. Oni, one, ona će nam dati <b>svoje</b> knjige.</p><p>Knjiga pripada onome tko je daje, pa u svim osobama ide <b>svoj</b>, a ne moj, tvoj ili naš.</p>'},
   {h:'Rod, broj i padež',b:'<p>Zamjenica <b>svoj</b> slaže se s imenicom u rodu, broju i padežu, kao i posvojne zamjenice.</p><p class="ex"><b>Svojoj</b> baki poklonit ću cvijeće. → ž. r., jd., D<br>Sa <b>svojom</b> bakom radit ću u vrtu. → ž. r., jd., I</p><p>Sklanja se kao <b>moj</b>: mojoj → svojoj, mojim → svojim.</p>'},
   {h:'Koja je vrsta?',b:'<p>Do sada znaš četiri vrste zamjenica:</p><table class="rt"><tr><td><b>osobna</b></td><td>zamjenjuje osobu: ja, ti, on… (me, mu, ga, njih)</td></tr><tr><td><b>povratna</b></td><td>radnja se vraća na onoga tko je obavlja: sebe, se, si</td></tr><tr><td><b>posvojna</b></td><td>čije je? moj, tvoj, njegov, njezin, naš, vaš, njihov</td></tr><tr><td><b>povratno-posvojna</b></td><td>pripada onome tko obavlja radnju: svoj</td></tr></table>'}
  ];
  S4.les=[
   ['Svoje ili tuđe?','c0 8 7 3 4'],
   ['Svoj za sve osobe','c1 20 21 18 19 22'],
   ['Rod, broj i padež','c2 16 17 10 11 14 15'],
   ['Koja je vrsta?','c3 24 25 26 27 28 23']
  ];
  S4.bon=[];
  (function(){
   var pp='Pogledaj samu riječ: je li to oblik zamjenice svoj (svoju, svoje, svojoj…)? Svoj kaže da nešto pripada onome tko obavlja radnju i zato je povratno-posvojna. Moj, tvoj, njegov, njezin, naš, vaš i njihov su posvojne.';
   function rb(n,p){return 'Zamjenica se slaže s imenicom „'+n+'”. Odredi joj rod i broj, a padež pitanjem: '+p}
   function v4(w){return 'Pitaj se redom. Zamjenjuje li „'+w+'” osobu (osobna)? Vraća li se radnja na onoga tko je obavlja (povratna: sebe, se, si)? Kaže li čije je nešto (posvojna)? Pripada li to onome tko obavlja radnju (povratno-posvojna: svoj)?'}
   function kao(p,m){return p+' Svoj se sklanja kao moj: '+m+' → …'}
   tips(S4,{1:pp,2:pp,3:pp,4:pp,5:pp,6:pp,
    7:'Kad majica pripada onoj koja je nosi, kažemo svoju. Koja je riječ upotrijebljena ovdje?',
    8:'Kad majica pripada onoj koja je nosi, kažemo svoju. Koja je riječ upotrijebljena ovdje?',
    9:kao('Uzmi što? Torbu: ženski rod, jednina, akuzativ.','moju'),10:kao('Komu je pisao? Mami: ženski rod, jednina, dativ.','mojoj'),
    11:kao('S kim je došla? Sa psom: muški rod, jednina, instrumental.','mojim'),12:kao('Bez koga? Prijatelja je više: muški rod, množina, genitiv.','mojih'),
    13:kao('O čemu je pričao? O putovanju: srednji rod, jednina, lokativ.','o mojem(u), mom(u)'),
    14:rb('baki','komu ću pokloniti cvijeće?'),15:rb('bakom','s kim ću raditi u vrtu?'),
    16:rb('prijateljima','s kim ćemo ići na izlet? Je li prijatelj jedan ili ih je više?'),17:rb('trski','čemu se želio vratiti?'),
    18:'Tko ide na izlet? Mi. Čiji su prijatelji: onih koji idu na izlet ili nekoga drugog?',
    19:'Tko vadi čitanke? Vi. Čije su čitanke: onih koji ih vade ili nekoga drugog?',
    20:'Tko daje knjigu? Ja. Čija je knjiga: onoga tko je daje ili nekoga drugog?',
    21:'Tko daje knjigu? Ti. Čija je knjiga: onoga tko je daje ili nekoga drugog?',
    22:'Tko je posudio bicikl? Marko. Čiji je bicikl? Pripada li onome tko obavlja radnju?',
    23:v4('mu'),24:v4('svoje'),25:v4('njegov'),26:v4('svojoj'),27:v4('si'),28:v4('ga')});
  })();

  /* ====================== 5. UPITNE ====================== */
  txt(S5,1,'___ se uvijek može pouzdati u imenicu? – U imenicu se može pouzdati pridjev.','U imenicu se može pouzdati pridjev. Za onoga tko nešto čini pitamo tko.');
  txt(S5,2,'___ prilog misli o glagolu? – Prilog se prilaže glagolu.','Prilog se prilaže glagolu. Za stvar ili misao pitamo što.');
  txt(S5,3,'___ je sin veznik? – Veznik je sin rečenice.','Veznik je sin rečenice. Za pripadanje pitamo čiji.');
  txt(S5,4,'___ je najveći strah vlastite imenice? – Najveći strah vlastite imenice je malo početno slovo.','Strahova je više, a traži se jedan određeni: pitamo koji.',null,['Koji','Kolik','Čiji','Tko']);
  txt(S5,6,'___ na svijetu postoji imenica? – Postoji ih beskonačno.','Odgovor je količina (beskonačno): pitamo koliko.','Koliko',['Koliko','Koji','Čiji','Tko']);
  txt(S5,5,'___ je odnos između lokativa i prijedloga? – Odnos između lokativa i prijedloga je nerazdvojiv.');
  txt(S5,7,'___ se najviše boji pitanje? – Pitanje se najviše boji odgovora.','Bojati se čega? Genitiv od što.');
  add(S5,ch(1,'U ___ je zaljubljen usklik? – Usklik je zaljubljen u uskličnik.',['koga','komu','čega','čiji'],'koga','Zaljubljen u koga? Akuzativ zamjenice tko.')); /* 29 */
  [['nas','osobna','Nas je oblik zamjenice mi (bez nas, vidi nas): osobna.'],['te','osobna','Te je kraći oblik od tebe (vidi te): osobna.'],['mi','osobna','Mi je nominativ (mi idemo) ili kraći oblik od meni (daje mi): osobna.'],['njih','osobna','Njih je oblik zamjenice oni (bez njih): osobna.'],['njihov','posvojna','Njihov kaže čije je nešto (njihov pas): posvojna. Nije isto što i njih!'],['meni','osobna','Meni je oblik zamjenice ja (ide prema meni): osobna.'],['moj','posvojna','Moj kaže čije je nešto (moj pas): posvojna.'],['svojim','povratno-posvojna','Svojim je oblik zamjenice svoj: povratno-posvojna.'],['svojoj','povratno-posvojna','Svojoj je oblik zamjenice svoj: povratno-posvojna.'],['si','povratna','Si je kraći oblik od sebi: povratna.'],['se','povratna','Se je kraći oblik od sebe: povratna.'],['koga','upitna','Koga je oblik zamjenice tko, padežno pitanje: upitna.'],['čijem','upitna','Čijem je oblik zamjenice čiji, kojom pitamo: upitna.']]
   .forEach(function(x){add(S5,ch(6,'['+x[0]+']',V5,x[1],x[2]))}); /* 30–42 */
  add(S5,ch(5,'Pogriješio je onaj [tko] napiše vlastitu imenicu malim slovom.',['upitna','odnosna'],'odnosna','Ne pita ništa, nego spaja dvije rečenice: odnosna.')); /* 43 */
  add(S5,ch(5,'[Što] si želio raditi danas?',['upitna','odnosna'],'upitna','Pita nešto i očekuje odgovor: upitna.')); /* 44 */
  add(S5,ch(5,'Ovo je dječak [koji] je pobijedio.',['upitna','odnosna'],'odnosna','Spaja dvije rečenice (Ovo je dječak. Dječak je pobijedio.): odnosna.')); /* 45 */
  add(S5,ch(5,'[Koji] je tvoj omiljeni predmet?',['upitna','odnosna'],'upitna','Pita nešto i očekuje odgovor: upitna.')); /* 46 */
  S5.cards=[
   {h:'Upitne zamjenice',b:'<p><b>Upitne zamjenice</b> upitne su riječi u upitnim rečenicama: <b>tko, što, koji, čiji, kakav, kolik</b>.</p><p class="ex"><b>Tko</b> se uvijek može pouzdati u imenicu? – Pridjev.<br><b>Čiji</b> je sin veznik? – Veznik je sin rečenice.</p><ul><li><b>tko</b> pita za osobu, <b>što</b> za stvar</li><li><b>koji</b>: jedan od više njih · <b>čiji</b>: komu pripada</li><li><b>kakav</b>: osobina · <b>kolik, koliko</b>: veličina ili količina</li></ul>'},
   {h:'Razvrstaj po vrsti',b:'<p>Zamjenicu možeš razvrstati i kad stoji sama, bez rečenice:</p><table class="rt"><tr><td><b>osobna</b></td><td>oblik zamjenica ja, ti, on, mi, vi, oni: mene, te, mu, nas…</td></tr><tr><td><b>posvojna</b></td><td>čije je? moj, tvoj, njegov, naš, vaš, njihov</td></tr><tr><td><b>povratno-posvojna</b></td><td>oblik zamjenice svoj</td></tr><tr><td><b>povratna</b></td><td>sebe, sebi, se, si, sobom</td></tr><tr><td><b>upitna</b></td><td>oblik zamjenica tko, što, koji, čiji, kakav, kolik</td></tr></table>'},
   {h:'Što, a ne šta',bn:1,b:'<p>U razgovornom jeziku često se čuje <b>šta</b>. U hrvatskom standardnom jeziku upitna zamjenica glasi <b>što</b>.</p><p class="ex"><s>Šta</s> <b>Što</b> si želio raditi danas?</p>'},
   {h:'Upitne i odnosne',bn:1,b:'<p>Iste riječi mogu biti i <b>odnosne zamjenice</b>: tada ne pitaju, nego <b>spajaju dvije rečenice</b>.</p><p class="ex">Pogriješio je onaj <b>tko</b> napiše vlastitu imenicu malim slovom.<br>Najbolji je prijatelj prijedlogu imenica, <b>što</b> potvrđuje njihov odnos.</p>'}
  ];
  S5.les=[
   ['Upitne zamjenice','c0 1 2 4 3 5 6'],
   ['Sklonidba: tko i što','i14 14:sen 14:hint 16:hint 18 17 19'],
   ['Sklonidba: koji (jednina)','i15 15:sen 15:hint 21 22 14:mid'],
   ['Sklonidba: koji (množina)','i28 28:sen 28:hint 15:mid'],
   ['Razvrstaj po vrsti','c1 30 31 33 34 35 36 37 39 41 42 28:mid']
  ];
  S5.bon=[['Što, a ne šta','c2 26 27'],['Upitne i odnosne','c3 43 44 45 46']];
  bonus(S5,[26,27,43,44,45,46]);
  (function(){
   function up(w,d){return 'Pita li „'+w+'” nešto i očekuje li rečenica odgovor (upitna), ili „'+w+'” '+d+'?'}
   function rb(n,p){return 'Zamjenica se slaže s imenicom „'+n+'”. Odredi joj rod i broj, a padež pitanjem: '+p}
   function odn(w){return 'Pita li „'+w+'” nešto i očekuje li rečenica odgovor, ili „'+w+'” samo spaja dvije rečenice u jednu?'}
   tips(S5,{1:'Traži se onaj tko se može pouzdati u imenicu. Kojom zamjenicom pitamo za onoga tko nešto čini?',
    2:'Prilog nešto misli. Kojom zamjenicom pitamo za stvar ili misao?',
    3:'Odgovor kaže komu veznik pripada kao sin: rečenici. Kojom zamjenicom pitamo za pripadanje?',
    4:'Strahova ima više, a traži se jedan određeni, najveći. Kojom zamjenicom biramo jedan od više njih?',
    5:'Odgovor je osobina: nerazdvojiv. Kojom zamjenicom pitamo za osobinu?',
    6:'Odgovor je količina: beskonačno. Kojom riječi pitamo za količinu?',
    7:'Uz glagol bojati se pitamo padežnim pitanjem za genitiv. Odgovor je stvar (odgovora), pa treba oblik zamjenice što.',
    29:'Ispred crte je prijedlog u. Uskličnik je ovdje kao osoba: zaljubljen u … Koje je padežno pitanje za akuzativ, za osobu?',
    8:up('tko','zamjenjuje osobu'),9:up('on','zamjenjuje osobu'),10:up('čiji','kaže čije je nešto'),11:up('moj','kaže čije je nešto'),12:up('kim','zamjenjuje osobu'),13:up('njim','zamjenjuje osobu'),
    16:'Iza prijedloga o ide lokativ. Koje je padežno pitanje za lokativ, za osobu?',
    17:'Iza prijedloga s ide instrumental. Koje je padežno pitanje za instrumental, za osobu?',
    18:'Bojati se traži genitiv. Koje je padežno pitanje za genitiv, za stvar?',
    19:'Radovati se traži dativ. Koje je padežno pitanje za dativ, za stvar?',
    20:'Iza prijedloga bez ide genitiv. Koje je padežno pitanje za genitiv, za osobu?',
    21:'Čime putuješ? Autobusom: muški rod, jednina, instrumental. Sjeti se tablice koji: zadnji redak.',
    22:rb('autobusom','čime putuješ?'),23:rb('kući','u čemu živiš?'),24:rb('knjige','što su ovo? Je li knjiga jedna ili ih je više?'),25:rb('haljinu','želiš što?'),
    26:'Koji je oblik u hrvatskom standardnom jeziku, a koji se samo čuje u razgovoru?',27:'Koji je oblik u hrvatskom standardnom jeziku, a koji se samo čuje u razgovoru?',
    30:'Sjeti se rečenica: Bez … ne ide. Vidi … Od koje je zamjenice oblik „nas”? Zamjenjuje li osobe ili kaže čije je nešto?',
    31:'Sjeti se rečenice: Vidi … Od koje je zamjenice kraći oblik „te”?',
    32:'„Mi” može biti nominativ (mi idemo) ili kraći oblik od meni (daje mi). Vrsta je u oba slučaja ista. Koja?',
    33:'Sjeti se rečenice: Bez … ne ide. Zamjenjuje li „njih” osobe ili kaže čije je nešto?',
    34:'Može li „njihov” stajati uz imenicu i reći čije je nešto: … pas? Pazi, nije isto što i njih!',
    35:'Sjeti se rečenice: Ide prema … Od koje je zamjenice oblik „meni”?',
    36:'Stavi riječ uz imenicu: … pas. Na koje pitanje odgovara: tko ili čiji?',
    37:'Od koje je zamjenice oblik „svojim”? Sjeti se: Mi ćemo sa … prijateljima ići na izlet.',
    38:'Od koje je zamjenice oblik „svojoj”? Sjeti se: … baki poklonit ću cvijeće.',
    39:'Sjeti se tablice: sebi, si. Koja je to zamjenica?',40:'Sjeti se tablice: sebe, se. Koja je to zamjenica?',
    41:'To je padežno pitanje. Od koje je zamjenice oblik „koga”?',
    42:'U … razredu si? Pita li ta riječ nešto?',
    43:odn('tko'),44:odn('što'),45:odn('koji'),46:odn('koji')});
  })();

  /* ====================== 6. POKAZNE ====================== */
  txt(S6,8,'[Takav] televizor ima baka.');
  add(S6,ch(4,'[Ti] dječaci su baš pristojni.',['m. r., mn., N','m. r., jd., N','m. r., mn., A','ž. r., mn., N'],'m. r., mn., N','Dječaci (više njih): muški rod, množina, nominativ (tko su pristojni?).')); /* 47 */
  [['[ovoliko] problema',0,'Ovoliko počinje s ov-: blizu govorne osobe.'],['na [ovakvom] turniru',0,'Ovakvom počinje s ov-: blizu govorne osobe.'],['[ta] žena',1,'Ta počinje s t-: blizu sugovorne osobe.'],['[takvo] dijete',1,'Takvo počinje s t-: blizu sugovorne osobe.'],['[ona] djeca',2,'Ona počinje s on-: blizu negovorne osobe, daleko od obiju osoba koje razgovaraju.'],['[onoliko] znanja',2,'Onoliko počinje s on-: blizu negovorne osobe.'],['[ona] računala',2,'Ona počinje s on-: blizu negovorne osobe.'],['[onaj] stol',2,'Onaj počinje s on-: blizu negovorne osobe.'],['[onakve] tenisice',2,'Onakve počinje s on-: blizu negovorne osobe.'],['[onolikom] srećom',2,'Onolikom počinje s on-: blizu negovorne osobe.']]
   .forEach(function(x){add(S6,ch(1,x[0],BLIZ,BLIZ[x[1]],x[2]))}); /* 48–57 */
  S6.cards=[
   {h:'Ovaj, taj, onaj',b:'<p><b>Pokazne zamjenice</b> pokazuju na nešto i određuju kojoj je osobi što blisko.</p><p class="ex">Tata: Želim <b>ovaj</b> televizor! → blizu govornika (tate, koji govori)<br>Prodavač: <b>Taj</b> televizor nije za vas. → blizu sugovornika (tate, s kojim prodavač govori)<br>Prodavač: Bolje da uzmete <b>onaj</b> tamo. → dalje od govornika i sugovornika</p>'},
   {h:'Koji? Kakav? Kolik?',b:'<table class="rt"><tr><th></th><th>Koji?</th><th>Kakav?</th><th>Kolik?</th></tr><tr><td>blizu govorne osobe</td><td>ovaj</td><td>ovakav</td><td>ovolik</td></tr><tr><td>blizu sugovorne osobe</td><td>taj</td><td>takav</td><td>tolik</td></tr><tr><td>blizu negovorne osobe</td><td>onaj</td><td>onakav</td><td>onolik</td></tr></table><p class="ex"><b>Ovaj</b> televizor mi se sviđa. Koji?</p>'},
   {h:'Razvrstaj po blizini',b:'<p>Po početku zamjenice znaš komu je nešto blizu:</p><table class="rt"><tr><td><b>ov-</b> (ovaj, ovakav, ovolik)</td><td>blizu govorne osobe</td></tr><tr><td><b>t-</b> (taj, takav, tolik)</td><td>blizu sugovorne osobe</td></tr><tr><td><b>on-</b> (onaj, onakav, onolik)</td><td>blizu negovorne osobe (daleko od obiju)</td></tr></table><p class="ex"><b>ova</b> klupa · <b>te</b> žene · <b>onaj</b> čovjek</p>'},
   {h:'Rod, broj i padež',b:'<p>I pokaznim zamjenicama određujemo rod, broj i padež prema imenici uz koju stoje.</p><p class="ex">Na <b>onom</b> stolu je lijepo cvijeće. → m. r., jd., L<br><b>Tolikog</b> čovjeka lako je zapamtiti. → m. r., jd., A</p>'},
   {h:'Osobna ili pokazna?',b:'<p><b>Razlikuj osobne od pokaznih zamjenica!</b> Oblici im se katkad jednako pišu. Pokazna stoji uz imenicu na koju pokazuje.</p><table class="rt"><tr><th>osobna</th><th>pokazna</th></tr><tr><td><b>Ti</b> si mi najdraža osoba na svijetu.</td><td><b>Ti</b> dječaci su baš pristojni.</td></tr></table>'},
   {h:'Svih šest vrsta',b:'<p>Kad ne znaš koja je vrsta, pitaj se redom:</p><table class="rt"><tr><td><b>osobna</b></td><td>zamjenjuje osobu: ja, ti, on, mi, vi, oni (me, mu, ga, njih…)</td></tr><tr><td><b>povratna</b></td><td>radnja se vraća na onoga tko je obavlja: sebe, se, si, sobom</td></tr><tr><td><b>posvojna</b></td><td>čije je? moj, tvoj, njegov, njezin, naš, vaš, njihov</td></tr><tr><td><b>povratno-posvojna</b></td><td>pripada onome tko obavlja radnju: svoj</td></tr><tr><td><b>upitna</b></td><td>pita: tko, što, koji, čiji, kakav, kolik</td></tr><tr><td><b>pokazna</b></td><td>pokazuje: ovaj, taj, onaj (ovakav, takav, onakav…)</td></tr></table><p>Pazi na parove koji se lako pobrkaju: <i>njih</i> (osobna) i <i>njihov</i> (posvojna), <i>njegov</i> i <i>svoj</i>, <i>ti</i> (osobna) i <i>ti dječaci</i> (pokazna).</p>'}
  ];
  S6.les=[
   ['Ovaj, taj, onaj','c0 1 2 3 5 29 6'],
   ['Koji? Kakav? Kolik?','c1 7 8 9'],
   ['Razvrstaj po blizini','c2 28 50 30 48 52 51 49 53 31 56'],
   ['Rod, broj i padež','c3 19 47 21 20 17 18'],
   ['Osobna ili pokazna?','c4 24 25 26 27 22 23'],
   ['Svih šest vrsta','c5 33 34 35 36 37 38 45 46']
  ];
  S6.bon=[['Sklonidba: ovaj','i10 10:sen 10:hint 15 14'],['Sklonidba: ova','i11 11:sen 11:hint 12 16 13 10:mid']];
  bonus(S6,[10,11,12,13,14,15,16]);
  (function(){
   function bl(w){return 'Pogledaj početak zamjenice „'+w+'”: ov- znači blizu onoga tko govori, t- blizu onoga s kim se govori, on- daleko od obiju osoba.'}
   function tv(){return 'Tko govori i gdje je televizor: uz onoga tko govori, uz onoga s kim se govori ili daleko od obojice?'}
   function kk(w){return 'Zamijeni zamjenicu „'+w+'” pitanjem: koji televizor, kakav televizor ili kolik televizor? Sjeti se: ovaj – koji, ovakav – kakav, ovolik – kolik.'}
   function rb(n,p){return 'Zamjenica se slaže s imenicom „'+n+'”. Odredi joj rod i broj, a padež pitanjem: '+p}
   function pok(w){return 'Pogledaj riječ iza „'+w+'”. Stoji li ondje imenica na koju „'+w+'” pokazuje (pokazna) ili „'+w+'” zamjenjuje osobu i stoji bez imenice (osobna)?'}
   function v6(w){return 'Pitaj se redom. Zamjenjuje li „'+w+'” osobu (osobna)? Vraća li se radnja na onoga tko je obavlja (povratna)? Kaže li čije je nešto (posvojna, a povratno-posvojna ako pripada onome tko obavlja radnju)? Pita li nešto (upitna)? Pokazuje li na imenicu uz sebe (pokazna)?'}
   tips(S6,{1:tv(),2:tv(),3:tv(),4:bl('tu'),5:bl('ova'),6:bl('onog'),7:kk('ovaj'),8:kk('takav'),9:kk('onolik'),
    12:'Želim što? Haljinu: ženski rod, jednina, akuzativ. Ovaj u ženskom rodu glasi ova, a sklanja se kao moja: moju → …',
    13:'Na što? Na stolicu: ženski rod, jednina, akuzativ. Taj u ženskom rodu glasi ta, a sklanja se kao moja: moju → …',
    14:'O čemu? O filmu: muški rod, jednina, lokativ. Onaj se sklanja kao moj: o mom(u) → o …',
    15:'Vidiš koga? Psa: muški rod, jednina, akuzativ za živo (kao genitiv). Onaj se sklanja kao moj: mog(a) → …',
    16:'Čega nema? Olovke: ženski rod, jednina, genitiv. Ova se sklanja kao moja: moje → …',
    17:rb('stolu','na čemu je cvijeće?'),18:rb('čovjeka','zapamtiti koga?'),19:rb('dan','što je za pamćenje?'),
    20:rb('prijatelje','pozovi koga? Je li prijatelj jedan ili ih je više?'),21:rb('djevojčica','tko se raduje dolasku?'),47:rb('dječaci','tko su pristojni? Je li dječak jedan ili ih je više?'),
    22:pok('ti'),23:pok('ti'),24:pok('ona'),25:pok('ona'),26:pok('te'),27:pok('te'),
    28:bl('ove'),29:bl('te'),30:bl('onakve'),31:bl('tolika'),32:bl('onih'),
    33:v6('mi'),34:v6('se'),35:v6('njihov'),36:v6('svoju'),37:v6('čiju'),38:v6('onu'),39:v6('mu'),40:v6('sobom'),41:v6('kakvu'),42:v6('naš'),43:v6('svoje'),44:v6('taj'),45:v6('njih'),46:v6('te'),
    48:bl('ovoliko'),49:bl('ovakvom'),50:bl('ta'),51:bl('takvo'),52:bl('ona'),53:bl('onoliko'),54:bl('ona'),55:bl('onaj'),56:bl('onakve'),57:bl('onolikom')});
  })();

  /* ---------- zajedničko: jezgra i bonus ---------- */
  ST.forEach(function(S){
    S.tbsB=S.k.filter(function(k){return k.t==='tb'&&k.bn});
    S.tbs=S.k.filter(function(k){return k.t==='tb'&&!k.bn});
    S.core=S.k.filter(function(k){return !k.bn});
    S.sc={};S.k.forEach(function(k){delete k.c});
  });
})();
var CORE=ALL.filter(function(k){return !k.bn});
