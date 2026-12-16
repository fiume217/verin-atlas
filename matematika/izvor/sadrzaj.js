/* 6/7 razlomci (verzija 2): sadržaj (kartice).
   Zapis matematike u tekstu:
     {2/5}          razlomak              {2 1/4}       mješoviti broj
     {4 · 3/1 · 4}  račun gore i dolje    {5>1/6}       kraćenje: 5 je prekrižen, novi broj je 1
     ({2/3})²       kvadrat               <<A//B>>      dvojni razlomak (A iznad, B ispod duže crte)
     [[ ... ]]      označeno markerom     {6/7}!        skriveni 6/7 koji se skuplja
   Polja m, objm, mini i rac su računi: provjera.py izračuna svaku stranu znaka = i traži da budu jednake.
   Polje mt je zapis sa slovima (ne računa se), chk je dodatna tvrdnja (Python, F = Fraction).
   Polje pom je pomoć iza gumba „ne kužim” (pom2 za drugi par zadataka u „Sad ti”). */
var SADRZAJ={
verzija:'Verzija 2.2, 16. 12. 2026.',
cjeline:[

/* ================= 1. ZBRAJANJE I ODUZIMANJE ================= */
{id:'c1',nm:'Zbrajanje i oduzimanje',str:'84–99',boja:'nar',
 listic:{dat:'listici/zbrajanje-i-oduzimanje.pdf',nm:'Listić za ispis'},
 video:{yt:'j9pSJwMcdqg',nm:'Toni Milun: Zbrajanje razlomaka',traje:'11 min'},
 lekcije:[

 {id:'Lz1',nm:'Jednaki nazivnici',kartice:[
  {v:'tekst',n:'Kako ovo ide',b:[
    {t:'Na karticama skužiš zašto. Račun pišeš u bilježnicu.'},
    {t:'Ništa ne upisuješ. Samo dodiruješ.'}]},
  {v:'tekst',n:'Dva gumba',b:[
    {t:'Dolje lijevo je bočica tinte. Kad nešto ne kužiš, dodirni je: izleti Mrlja i objasni drugim riječima.'},
    {t:'Gore desno je gumb cringe. Stisni ga kad ti nešto zvuči usiljeno ili bez veze. Tako se tekst popravlja.'}],
   pom:[{t:'Evo me. Ovako izgleda pomoć: kratko objašnjenje drugim riječima ili trag.'},
        {t:'Ako i dalje ne ide, dodirni „Još ne kužim” i kartica se označi.'}]},
  {v:'kuka',n:'Osam kriški',b:[
    {t:'Pizza je izrezana na 8 kriški. Pojedeš 3 kriške, pa još 2.'},
    {crt:{vrsta:'pizze',cijele:0,n:3,d:8,rez:1}},
    {t:'Koliki je dio pizze pojeden?'}],
   gumb:'Pokaži',o:[
    {crt:{vrsta:'pizze',cijele:0,n:3,jos:2,d:8,rez:1}},
    {m:'{3/8} + {2/8} = [[{5/8}]]'},
    {t:'Kriške su iste veličine, pa ih samo prebrojiš. Nazivnik ostaje 8: on kaže kakve su kriške.'}],
   pom:[{t:'Nazivnik je ime komada: osmine. Brojnik kaže koliko ih ima.'},
        {t:'3 osmine i 2 osmine je 5 osmina. Kao 3 jabuke i 2 jabuke.'}]},
  {v:'primjer',n:'Zbroji pa skrati',zad:'{1/6} + {3/6}',k:[
    {m:'{1/6} + {3/6} = {1 + 3/6} = {4/6}',z:'Brojnike zbrojiš, nazivnik prepišeš.'},
    {m:'{4/6} = {4>2/6>3} = [[{2/3}]]',z:'4 i 6 dijele se s 2. Rezultat uvijek skrati do kraja.'}],
   pom:[{t:'Jedna šestina i tri šestine su četiri šestine.'},
        {t:'{4/6} i {2/3} isti su dio, samo zapisan manjim brojevima.'}]},
  {v:'primjer',n:'Oduzmi od cijelog',zad:'1 − {3/8}',k:[
    {m:'1 = {8/8}',z:'Cijelo zapiši kao razlomak s istim nazivnikom: 8 osmina.'},
    {m:'{8/8} − {3/8} = {8 − 3/8} = [[{5/8}]]',z:'Brojnike oduzmeš, nazivnik prepišeš.'}],
   pom:[{t:'Cijela pizza izrezana na osmine ima 8 kriški. Pojedeš 3, ostane 5.'},
        {t:'Zato 1 pišeš kao {8/8}.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{2/7} + {4/7}',k:[{m:'{2/7} + {4/7} = {2 + 4/7} = {6/7}!'}]},
    {oz:'b',z:'{7/9} − {4/9}',k:[{m:'{7/9} − {4/9} = {7 − 4/9} = {3/9}'},{m:'{3/9} = {3>1/9>3} = {1/3}'}]}],
   drugi:[
    {oz:'a',z:'{3/10} + {5/10}',k:[{m:'{3/10} + {5/10} = {3 + 5/10} = {8/10}'},{m:'{8/10} = {8>4/10>5} = {4/5}'}]},
    {oz:'b',z:'1 − {2/5}',k:[{m:'1 = {5/5}'},{m:'{5/5} − {2/5} = {3/5}'}]}],
   pom:[{t:'a) Sedmine i sedmine: zbroji samo brojnike.'},{t:'b) Oduzmi brojnike. Pogledaj može li se rezultat skratiti.'}],
   pom2:[{t:'a) Zbroji brojnike, pa skrati s 2.'},{t:'b) Zapiši 1 kao {5/5}.'}]},
  {v:'pravilo',n:'Jednaki nazivnici',
   p:'Brojnike zbroji ili oduzmi, nazivnik prepiši. Rezultat skrati do kraja.',
   mini:'{1/6} + {3/6} = {4/6} = {2/3}',
   zamka:'Nazivnici se ne zbrajaju. {2/5} + {1/5} je {3/5}, a ne {3/10}.',
   chk:['F(2,5)+F(1,5)==F(3,5)','F(2,5)+F(1,5)!=F(3,10)'],
   pom:[{t:'Nazivnik kaže na koliko je dijelova cijelo izrezano. Zbrajanjem se veličina dijelova ne mijenja.'},{t:'Zato dolje ostaje isti broj.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{2/5} + {1/5} = {3/10}',op:[
    {t:'Nazivnici se ne zbrajaju. Točno je {3/5}.',ok:1},
    {t:'Nema greške.'},
    {t:'Rezultat treba skratiti na {1/3}.'}],
   obj:'Jednaki nazivnici: zbrojiš brojnike, nazivnik prepišeš.',objm:'{2/5} + {1/5} = {3/5}',
   chk:['F(2,5)+F(1,5)!=F(3,10)','F(3,5)!=F(1,3)'],
   pom:[{t:'Dvije petine pizze i još jedna petina. Koliko je to petina?'},{t:'Komadi su i dalje petine. Jesu li odjednom postali desetine?'}]},
  {v:'pitanje',tip:'Gotovo ili nije?',q:'Rezultat je {6/8}. Je li to kraj?',op:[
    {t:'Nije. Skratim s 2: {3/4}',ok:1},
    {t:'Da, gotovo.'},
    {t:'Nije. Skratim s 2: {3/8}'}],
   obj:'Rezultat se uvijek krati do kraja. 6 i 8 dijele se s 2.',objm:'{6/8} = {6>3/8>4} = {3/4}',
   chk:['F(6,8)!=F(3,8)'],
   pom:[{t:'Mogu li se 6 i 8 podijeliti istim brojem?'},{t:'Ako mogu, razlomak još nije skraćen do kraja.'}]},
  {v:'pitanje',tip:'Bez računanja',q:'Je li {5/8} + {5/8} veće ili manje od 1?',op:[
    {t:'Veće. Već je {4/8} + {4/8} cijelo.',ok:1},
    {t:'Manje. Oba su manja od 1.'},
    {t:'Točno 1.'}],
   obj:'{5/8} je više od pola. Dvaput više od pola daje više od cijelog.',objm:'{5/8} + {5/8} = {10/8} = {1 2/8} = {1 1/4}',
   chk:['F(5,8)+F(5,8)>1','F(4,8)+F(4,8)==1','F(5,8)>F(1,2)'],
   pom:[{t:'Koliko je pola od 8 osmina?'},{t:'Je li {5/8} više ili manje od pola?'}]}
 ]},

 {id:'Lz2',nm:'Različiti nazivnici',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'{3/7} + {2/7}',op:[
    {t:'{5/7}',ok:1},
    {t:'{5/14}'},
    {t:'{6/14}'}],
   obj:'Jednaki nazivnici: zbrojiš brojnike, nazivnik prepišeš.',objm:'{3/7} + {2/7} = {5/7}',
   pom:[{t:'Tri sedmine i dvije sedmine. Koliko je to sedmina?'}]},
  {v:'kuka',n:'Igra se preuzima',b:[
    {t:'Prvi dan preuzme se {1/2} igre, drugi dan još {1/3}.'},
    {crt:{vrsta:'trake',r:[[1,2],[1,3]],natpis:'dan'}},
    {t:'Koliki je dio igre preuzet? Dijelovi nisu iste veličine.'}],
   gumb:'Pokaži',o:[
    {t:'Podijeli obje trake na šestine. Tada su dijelovi jednaki.'},
    {crt:{vrsta:'trake',r:[[3,6],[2,6]],natpis:'dan'}},
    {m:'{1/2} + {1/3} = {3/6} + {2/6} = [[{5/6}]]'},
    {t:'To je svođenje na zajednički nazivnik.'}],
   chk:['F(1,2)==F(3,6)','F(1,3)==F(2,6)'],
   pom:[{t:'Polovine i trećine ne možeš prebrojiti zajedno, kao ni jabuke i kruške.'},
        {t:'Šestine stanu i u polovinu (3 dijela) i u trećinu (2 dijela). Zato dijelimo na šestine.'}]},
  {v:'primjer',n:'Zajednički nazivnik',zad:'{3/4} + {1/6}',k:[
    {m:'{3/4} + {1/6}',z:'Traži najmanji broj koji se dijeli i s 4 i sa 6. To je 12.'},
    {m:'{3/4} = {3 · 3/4 · 3} = {9/12}',z:'4 · 3 = 12, pa i brojnik množiš s 3. To se zove proširivanje.'},
    {m:'{1/6} = {1 · 2/6 · 2} = {2/12}',z:'6 · 2 = 12, pa i brojnik množiš s 2.'},
    {m:'{9/12} + {2/12} = [[{11/12}]]',z:'Sad su nazivnici jednaki. Zbrojiš brojnike.'}],
   pom:[{t:'Proširiti znači gornji i donji broj pomnožiti istim brojem. Dio ostaje isti, samo su komadi sitniji.'},
        {m:'{3/4} = {6/8} = {9/12}'}]},
  {v:'primjer',n:'Oduzmi, pa skrati',zad:'{5/6} − {1/2}',k:[
    {m:'{1/2} = {1 · 3/2 · 3} = {3/6}',z:'Zajednički nazivnik je 6. Prvi razlomak ga već ima.'},
    {m:'{5/6} − {3/6} = {2/6}',z:'Brojnike oduzmeš.'},
    {m:'{2/6} = {2>1/6>3} = [[{1/3}]]',z:'2 i 6 dijele se s 2.'}],
   pom:[{t:'Ako se jedan nazivnik dijeli drugim, zajednički je onaj veći. Ovdje 6.'},{t:'Tada proširuješ samo jedan razlomak.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{1/2} + {5/14}',k:[{m:'{1/2} = {1 · 7/2 · 7} = {7/14}'},{m:'{7/14} + {5/14} = {12/14}'},{m:'{12/14} = {12>6/14>7} = {6/7}!'}]},
    {oz:'b',z:'{3/4} − {2/3}',k:[{m:'{3/4} = {9/12}'},{m:'{2/3} = {8/12}'},{m:'{9/12} − {8/12} = {1/12}'}]}],
   drugi:[
    {oz:'a',z:'{2/5} + {1/3}',k:[{m:'{2/5} = {6/15}'},{m:'{1/3} = {5/15}'},{m:'{6/15} + {5/15} = {11/15}'}]},
    {oz:'b',z:'{7/8} − {1/4}',k:[{m:'{1/4} = {2/8}'},{m:'{7/8} − {2/8} = {5/8}'}]}],
   pom:[{t:'a) 14 se dijeli s 2, pa je zajednički nazivnik 14. Na kraju skrati.'},{t:'b) Najmanji broj koji se dijeli i s 4 i s 3 je 12.'}],
   pom2:[{t:'a) Zajednički nazivnik je 15.'},{t:'b) 8 se dijeli s 4, pa proširuješ samo {1/4}.'}]},
  {v:'pravilo',n:'Različiti nazivnici',
   p:'Prvo svedi na zajednički nazivnik: proširi razlomke. Onda računaj kao s jednakim nazivnicima.',
   mini:'{3/4} + {1/6} = {9/12} + {2/12} = {11/12}',
   zamka:'Kad proširuješ, množi i gore i dolje istim brojem. Pomnožiš li samo nazivnik, to više nije isti razlomak.',
   pom:[{t:'Zajednički nazivnik je broj koji se dijeli s oba nazivnika. Najbolji je najmanji takav.'},
        {t:'Za 4 i 6: redaj višekratnike od 6. To su 6, 12. A 12 se dijeli s 4.'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'{3/4} + {1/6}',op:[
    {t:'Zajednički nazivnik: 12',ok:1},
    {t:'Zbrojim gore i dolje: {4/10}'},
    {t:'Pomnožim brojnike: 3 · 1'}],
   obj:'Različiti nazivnici? Prvo zajednički.',objm:'{3/4} + {1/6} = {9/12} + {2/12} = {11/12}',
   chk:['F(3,4)+F(1,6)!=F(4,10)'],
   pom:[{t:'Pogledaj nazivnike: 4 i 6. Nisu isti.'},{t:'Četvrtine i šestine nisu komadi iste veličine. Zbrajati ih možeš tek kad komadi budu jednaki.'}]},
  {v:'pitanje',tip:'Zajednički nazivnik',q:'Koji je najmanji zajednički nazivnik za {2/3} i {1/4}?',op:[
    {t:'12',ok:1},
    {t:'7'},
    {t:'24'}],
   obj:'Najmanji broj koji se dijeli i s 3 i s 4 je 12. Nazivnici se ne zbrajaju.',objm:'{2/3} + {1/4} = {8/12} + {3/12} = {11/12}',
   chk:['12%3==0 and 12%4==0','all(n%3 or n%4 for n in range(1,12))'],
   pom:[{t:'Redaj višekratnike od 4: to su 4, 8, 12, 16.'},{t:'Koji je prvi koji se dijeli i s 3?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{1/2} = {1/6}, jer je 2 · 3 = 6.',op:[
    {t:'Proširen je samo nazivnik. Točno je {3/6}.',ok:1},
    {t:'Nema greške.'},
    {t:'Trebalo je dijeliti, a ne množiti.'}],
   obj:'Proširiti znači pomnožiti i brojnik i nazivnik istim brojem.',objm:'{1/2} = {1 · 3/2 · 3} = {3/6}',
   chk:['F(1,2)!=F(1,6)'],
   pom:[{t:'Je li pola pizze isto što i jedna šestina?'},{t:'Što se dogodilo s gornjim brojem?'}]}
 ]},

 {id:'Lz3',nm:'Mješoviti brojevi',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Koji je prvi korak u {2/3} + {1/5}?',op:[
    {t:'Zajednički nazivnik: 15',ok:1},
    {t:'Zbrojim gore i dolje: {3/8}'},
    {t:'Skratim {2/3}'}],
   obj:'Različiti nazivnici: prvo zajednički nazivnik.',objm:'{2/3} + {1/5} = {10/15} + {3/15} = {13/15}',
   pom:[{t:'Jesu li trećine i petine komadi iste veličine?'}]},
  {v:'kuka',n:'Dva filma zaredom',b:[
    {t:'Prvi film traje {1 1/2} sata, drugi {1 3/4} sata.'},
    {t:'Koliko traju zajedno?'}],
   gumb:'Pokaži',o:[
    {t:'Posebno zbroji cijele sate, posebno dijelove.'},
    {m:'1 + 1 = 2'},
    {m:'{1/2} + {3/4} = {2/4} + {3/4} = {5/4} = {1 1/4}'},
    {m:'2 + {1 1/4} = [[{3 1/4}]]'},
    {t:'Tri sata i četvrt.'}],
   chk:['(1+F(1,2))+(1+F(3,4))==3+F(1,4)','30+45==75','75==60+15'],
   pom:[{t:'Pola sata je 30 minuta, tri četvrt sata 45 minuta. Zajedno 75 minuta.'},
        {t:'75 minuta je 1 sat i 15 minuta. S dva cijela sata: 3 sata i 15 minuta.'}]},
  {v:'primjer',n:'Preko nepravih razlomaka',zad:'{5 3/4} − {2 1/6}',k:[
    {m:'{5 3/4} = {23/4}',z:'5 · 4 + 3 = 23 četvrtine.'},
    {m:'{2 1/6} = {13/6}',z:'2 · 6 + 1 = 13 šestina.'},
    {m:'{23/4} − {13/6} = {69/12} − {26/12} = {43/12}',z:'Zajednički nazivnik je 12.'},
    {m:'{43/12} = [[{3 7/12}]]',z:'43 : 12 = 3 i ostatak 7.'}],
   pom:[{t:'Ovaj način uvijek radi: oba broja pretvori u neprave razlomke, pa računaj kao i prije.'},
        {t:'U {5 3/4} pet cijelih je 20 četvrtina, i još 3. Ukupno 23.'}]},
  {v:'primjer',n:'Kad nema od čega oduzeti',zad:'10 − {1 1/4}',k:[
    {m:'10 = {9 4/4}',z:'Jedno cijelo razmijeniš u 4 četvrtine. Ostane 9 cijelih.'},
    {m:'{9 4/4} − {1 1/4} = [[{8 3/4}]]',z:'9 − 1 = 8 cijelih, a 4 − 1 = 3 četvrtine.'}],
   pom:[{t:'Kao kad novčanicu od 10 eura razmijeniš da možeš platiti sitno.'},
        {t:'Jedno cijelo postane {4/4}. Vrijednost je ista: {9 4/4} je i dalje 10.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{2 1/2} + {3 3/4}',k:[{m:'2 + 3 = 5'},{m:'{1/2} + {3/4} = {2/4} + {3/4} = {5/4} = {1 1/4}'},{m:'5 + {1 1/4} = {6 1/4}'}]},
    {oz:'b',z:'{2 3/7} − {1 4/7}',k:[{m:'{2 3/7} = {17/7}'},{m:'{1 4/7} = {11/7}'},{m:'{17/7} − {11/7} = {6/7}!'}]}],
   drugi:[
    {oz:'a',z:'{1 2/3} + {2 1/6}',k:[{m:'1 + 2 = 3'},{m:'{2/3} + {1/6} = {4/6} + {1/6} = {5/6}'},{m:'3 + {5/6} = {3 5/6}'}]},
    {oz:'b',z:'5 − {2 1/3}',k:[{m:'5 = {4 3/3}'},{m:'{4 3/3} − {2 1/3} = {2 2/3}'}]}],
   pom:[{t:'a) Zbroji cijele, pa dijelove. Dijelovi daju više od 1: to cijelo pribroji.'},
        {t:'b) Od 3 sedmine ne možeš oduzeti 4. Pretvori oba u neprave razlomke.'}],
   pom2:[{t:'a) Cijele zbroji posebno. Za dijelove je zajednički nazivnik 6.'},{t:'b) Jedno cijelo razmijeni u {3/3}: 5 je isto što i {4 3/3}.'}]},
  {v:'pravilo',n:'Mješoviti brojevi',
   p:'Zbrajaj posebno cijele, posebno razlomke. Ako zapne, pretvori sve u neprave razlomke.',
   mini:'{2 1/2} + {3 3/4} = 5 + {5/4} = {6 1/4}',
   zamka:'Kod oduzimanja pazi: ako je prvi razlomak manji, razmijeni jedno cijelo ili pretvori u neprave razlomke.',
   pom:[{t:'Mješoviti broj je zbroj cijelog i razlomka. Zato ih smiješ zbrajati odvojeno.'},
        {t:'Ako razlomci zajedno daju više od 1, to cijelo pribrojiš cijelima.'}]},
  {v:'pitanje',tip:'Pretvori',q:'{17/5} kao mješoviti broj',op:[
    {t:'{3 2/5}',ok:1},
    {t:'{3 1/5}'},
    {t:'{5 2/3}'}],
   obj:'17 : 5 = 3 i ostatak 2. Cijelih je 3, a ostatak ide u brojnik.',objm:'{17/5} = {3 2/5}',
   chk:['17//5==3 and 17%5==2'],
   pom:[{t:'Koliko puta 5 stane u 17? Koliko ostane?'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'7 − {2 3/5}',op:[
    {t:'Zapišem 7 kao {6 5/5}',ok:1},
    {t:'Oduzmem 7 − 2, a {3/5} prepišem'},
    {t:'Zajednički nazivnik: 35'}],
   obj:'Jedno cijelo razmijeniš u petine. Onda 6 − 2 = 4 i 5 − 3 = 2 petine.',objm:'{6 5/5} − {2 3/5} = {4 2/5}',
   chk:['7-(2+F(3,5))==4+F(2,5)','7-(2+F(3,5))!=5+F(3,5)'],
   pom:[{t:'Od čega ćeš oduzeti {3/5} ako 7 nema razlomak?'},{t:'Razmijeni jedno cijelo u petine.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{1 1/2} + {1 3/4} = {2 4/6}',op:[
    {t:'Zbrojeni su brojnici i nazivnici. Točno je {3 1/4}.',ok:1},
    {t:'Nema greške.'},
    {t:'Treba samo skratiti na {2 2/3}.'}],
   obj:'Razlomke prvo svedi na zajednički nazivnik: {2/4} + {3/4} = {5/4}.',objm:'{1 1/2} + {1 3/4} = 2 + {5/4} = {3 1/4}',
   chk:['F(2,4)+F(3,4)==F(5,4)'],
   pom:[{t:'Kako je netko dobio 4 gore i 6 dolje?'},{t:'Smiju li se polovine i četvrtine zbrajati bez zajedničkog nazivnika?'}]}
 ]}
]},

/* ================= 2. MNOŽENJE ================= */
{id:'c2',nm:'Množenje',str:'100–106',boja:'roz',
 listic:{dat:'listici/mnozenje.pdf',nm:'Listić za ispis'},
 video:{yt:'js4hlypLtFc',nm:'Toni Milun: Množenje razlomaka',traje:'12 min'},
 lekcije:[

 {id:'Lm1',nm:'Puta razlomak',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'{1/2} + {1/4}',op:[
    {t:'{3/4}',ok:1},
    {t:'{2/6}'},
    {t:'{1/8}'}],
   obj:'Zajednički nazivnik je 4.',objm:'{1/2} + {1/4} = {2/4} + {1/4} = {3/4}',
   pom:[{t:'Pola je isto što i dvije četvrtine.'}]},
  {v:'kuka',n:'Tri dana, ista serija',b:[
    {t:'Svaki dan pogledaš {2/5} epizode.'},
    {crt:{vrsta:'epizode',n:2,d:5,k:3}},
    {t:'Koliko je to nakon 3 dana?'}],
   gumb:'Pokaži',o:[
    {m:'{2/5} + {2/5} + {2/5} = {6/5}'},
    {m:'3 · {2/5} = {6/5} = [[{1 1/5}]]'},
    {crt:{vrsta:'zbroj',n:6,d:5}},
    {t:'Cijela epizoda i još petina. Množenje je kraće zbrajanje.'}],
   chk:['F(2,5)*5==2','3*2==5+1'],
   pom:[{t:'Zamisli da epizoda traje 5 minuta. Onda su {2/5} epizode 2 minute.'},
        {t:'Tri dana po 2 minute: 6 minuta. To je cijela epizoda (5 minuta) i još 1 minuta.'},
        {m:'{6/5} = {5/5} + {1/5} = {1 1/5}'}]},
  {v:'primjer',n:'Broj puta razlomak',zad:'4 · {3/4}',k:[
    {m:'4 = {4/1}',z:'Svaki prirodni broj možeš zapisati s nazivnikom 1.'},
    {m:'{4/1} · {3/4} = {4 · 3/1 · 4} = {12/4}',z:'Brojnik puta brojnik, nazivnik puta nazivnik.'},
    {m:'{12/4} = [[3]]',z:'Skrati do kraja: 12 : 4 = 3.'}],
   pom:[{t:'4 · {3/4} znači četiri puta po {3/4}.'},
        {m:'{3/4} + {3/4} + {3/4} + {3/4} = {12/4}'},
        {t:'12 četvrtina su 3 cijela, jer 4 četvrtine čine jedno cijelo.'}]},
  {v:'kuka',n:'Dio od dijela',b:[
    {t:'Ostalo je {4/5} čokolade. Pojedeš {2/3} od toga.'},
    {crt:{vrsta:'cokolada',r:3,s:5,stupci:4,redovi:0}},
    {t:'Koliki je to dio cijele čokolade?'}],
   gumb:'Pokaži',o:[
    {crt:{vrsta:'cokolada',r:3,s:5,stupci:4,redovi:2}},
    {t:'8 kockica od 15.'},
    {m:'{2/3} · {4/5} = {2 · 4/3 · 5} = [[{8/15}]]'},
    {t:'Riječ <b>od</b> znači <b>puta</b>. Gore 2 · 4 kockice, dolje 3 · 5.'}],
   chk:['F(4,5)*15==12','F(2,3)*12==8'],
   pom:[{t:'Čokolada ima 15 kockica. {4/5} čokolade su 4 stupca, dakle 12 kockica.'},
        {t:'Od tih 12 pojedeš {2/3}: to je 8 kockica. A 8 od 15 je {8/15}.'}]},
  {v:'primjer',n:'Razlomak puta razlomak',zad:'{2/3} · {5/7}',k:[
    {m:'{2/3} · {5/7} = {2 · 5/3 · 7}',z:'Brojnik puta brojnik, nazivnik puta nazivnik.'},
    {m:'{2 · 5/3 · 7} = [[{10/21}]]',z:'10 i 21 ne mogu se skratiti. Gotovo.'}],
   pom:[{t:'Gore pišeš umnožak gornjih brojeva, dolje umnožak donjih.'},
        {t:'Zajednički nazivnik ne treba. On je samo za zbrajanje i oduzimanje.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'3 · {2/7}',k:[{m:'3 = {3/1}'},{m:'{3/1} · {2/7} = {6/7}!'}]},
    {oz:'b',z:'{3/4} · {5/8}',k:[{m:'{3/4} · {5/8} = {3 · 5/4 · 8} = {15/32}'}]}],
   drugi:[
    {oz:'a',z:'5 · {2/9}',k:[{m:'5 = {5/1}'},{m:'{5/1} · {2/9} = {10/9} = {1 1/9}'}]},
    {oz:'b',z:'{2/5} · {3/7}',k:[{m:'{2/5} · {3/7} = {2 · 3/5 · 7} = {6/35}'}]}],
   pom:[{t:'a) Prvo zapiši 3 kao {3/1}. Onda gore 3 · 2, dolje 1 · 7.'},{t:'b) Gore 3 · 5, dolje 4 · 8. Ništa se ne zbraja.'}],
   pom2:[{t:'a) Zapiši 5 kao {5/1}. Gore 5 · 2, dolje 1 · 9. Rezultat je veći od 1.'},{t:'b) Gore 2 · 3, dolje 5 · 7.'}]},
  {v:'pravilo',n:'Množenje razlomaka',
   p:'Brojnik puta brojnik, nazivnik puta nazivnik. Prirodni broj prvo zapiši s nazivnikom 1.',
   mini:'{2/3} · {5/7} = {10/21}',
   zamka:'3 · {1/2} nije {3 1/2}. Prvo su tri polovine, {3/2}. Drugo su tri cijela i pol.',
   chk:['3*F(1,2)==F(3,2)','3*F(1,2)!=3+F(1,2)'],
   pom:[{t:'Gornji s gornjim, donji s donjim.'},{m:'{1/2} · {1/3} = {1 · 1/2 · 3} = {1/6}'},{t:'Pola od trećine je šestina.'}]},
  {v:'pitanje',tip:'Što to znači?',q:'4 · {2/9}',op:[
    {t:'{2/9} + {2/9} + {2/9} + {2/9}',ok:1},
    {t:'4 + {2/9}'},
    {t:'{8/36}'}],
   obj:'Četiri puta po {2/9}. Nazivnik se ne množi s 4, jer je 4 = {4/1}.',objm:'4 · {2/9} = {4/1} · {2/9} = {8/9}',
   chk:['4*F(2,9)==F(2,9)+F(2,9)+F(2,9)+F(2,9)','4*F(2,9)!=4+F(2,9)','4*F(2,9)!=F(8,36)'],
   pom:[{t:'Što znači 4 · 5? Četiri petice: 5 + 5 + 5 + 5.'},{t:'S razlomkom je isto. Koji se broj ponavlja četiri puta?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{2/3} · {4/5} = {6/8}',op:[
    {t:'Zbrojeno je umjesto pomnoženo. Točno je {8/15}.',ok:1},
    {t:'Nema greške.'},
    {t:'Prvo treba zajednički nazivnik.'}],
   obj:'Kod množenja ne treba zajednički nazivnik. Gore 2 · 4, dolje 3 · 5.',objm:'{2/3} · {4/5} = {8/15}',
   chk:['F(2,3)*F(4,5)!=F(6,8)','F(2+4,3+5)==F(6,8)'],
   pom:[{t:'Kako je netko dobio 6? A kako 8?'},{t:'Usporedi 2 + 4 i 2 · 4. Koja se računska radnja ovdje traži?'}]},
  {v:'pitanje',tip:'Bez računanja',q:'Je li {1/2} · {3/4} veće ili manje od {3/4}?',op:[
    {t:'Manje. Uzimaš samo pola od {3/4}.',ok:1},
    {t:'Veće. Množenje uvijek povećava.'},
    {t:'Jednako.'}],
   obj:'Puta broj manji od 1 znači uzeti dio. A {3/8} je manje od {3/4}.',objm:'{1/2} · {3/4} = {3/8}',
   chk:['F(3,8)<F(3,4)'],
   pom:[{t:'{1/2} · {3/4} znači pola od {3/4}.'},{t:'Imaš {3/4} pizze i uzmeš pola toga. Je li to više ili manje nego prije?'}]}
 ]},

 {id:'Lm2',nm:'Krati prije množenja',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'3 · {2/5}',op:[
    {t:'{6/5}',ok:1},
    {t:'{6/15}'},
    {t:'{3 2/5}'}],
   obj:'3 = {3/1}. Gore 3 · 2 = 6, dolje 1 · 5 = 5.',objm:'3 · {2/5} = {6/5} = {1 1/5}',
   chk:['F(6,5)!=F(6,15)','F(6,5)!=3+F(2,5)'],
   pom:[{t:'Tri puta po {2/5}: {2/5} + {2/5} + {2/5}.'},{t:'Nazivnik ostaje 5, jer su komadi i dalje petine.'}]},
  {v:'kuka',n:'Duži i kraći put',b:[
    {t:'Koliko je {14/15} · {25/21}? Možeš odmah množiti:'},
    {m:'{14/15} · {25/21} = {14 · 25/15 · 21} = {350/315}'},
    {t:'I sad to još treba skratiti. Može li lakše?'}],
   gumb:'Pokaži kraći put',o:[
    {t:'Skrati prije množenja: 14 i 21 sa 7, 25 i 15 s 5.'},
    {m:'{14>2/15>3} · {25>5/21>3} = {2/3} · {5/3} = {10/9} = [[{1 1/9}]]'},
    {t:'Isti rezultat, a brojevi cijelo vrijeme mali.'}],
   chk:['F(350,315)==F(10,9)'],
   pom:[{t:'I duži i kraći put daju isti rezultat. Razlika je samo u tome kada kratiš.'},
        {t:'Duži put: prvo množiš velike brojeve, pa kratiš. Kraći put: prvo kratiš, pa množiš male.'},
        {m:'{350/315} = {10/9}'}]},
  {v:'primjer',n:'Krati unakrsno',zad:'{5/6} · {7/10}',k:[
    {m:'{5/6} · {7/10}',z:'Traži par: jedan broj gore, jedan dolje, a oba se dijele istim brojem. Ovdje su to 5 i 10.'},
    {m:'{5>1/6} · {7/10>2}',z:'5 : 5 = 1 i 10 : 5 = 2. Stari broj prekriži, novi napiši pokraj.'},
    {m:'{1/6} · {7/2} = [[{7/12}]]',z:'Brojevi su mali, a rezultat je odmah skraćen.'}],
   pom:[{t:'Kratiti znači jedan gornji i jedan donji broj podijeliti istim brojem.'},
        {t:'5 je gore, 10 je dolje. Oba dijeliš s 5: od 5 ostane 1, od 10 ostane 2.'}]},
  {v:'primjer',n:'Vrijedi i za tri razlomka',zad:'{2/3} · {3/4} · {4/5}',k:[
    {m:'{2/3>1} · {3>1/4>1} · {4>1/5}',z:'Svaki brojnik smiješ kratiti s bilo kojim nazivnikom: 3 s 3, 4 s 4.'},
    {m:'{2/1} · {1/1} · {1/5} = [[{2/5}]]',z:'Što se pokrati, postane 1.'}],
   pom:[{t:'Gornji broj 3 i donji broj 3 dijeliš s 3. Od oba ostane 1.'},{t:'Isto s četvorkama. Gore tada ostane samo 2, a dolje samo 5.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{9/14} · {4/3}',k:[{m:'{9>3/14>7} · {4>2/3>1}'},{m:'{3/7} · {2/1} = {6/7}!'}]},
    {oz:'b',z:'{8/9} · {3/4}',k:[{m:'{8>2/9>3} · {3>1/4>1}'},{m:'{2/3} · {1/1} = {2/3}'}]}],
   drugi:[
    {oz:'a',z:'{4/15} · {5/8}',k:[{m:'{4>1/15>3} · {5>1/8>2}'},{m:'{1/3} · {1/2} = {1/6}'}]},
    {oz:'b',z:'{7/12} · {9/14}',k:[{m:'{7>1/12>4} · {9>3/14>2}'},{m:'{1/4} · {3/2} = {3/8}'}]}],
   pom:[{t:'a) Traži parove gore–dolje: 9 i 3 dijele se s 3, 4 i 14 s 2.'},{t:'b) 8 i 4 dijele se s 4, 3 i 9 s 3. Tek onda množi.'}],
   pom2:[{t:'a) 4 i 8 dijele se s 4, 5 i 15 s 5.'},{t:'b) 7 i 14 dijele se sa 7, 9 i 12 s 3.'}]},
  {v:'pravilo',n:'Krati prije množenja',
   p:'Prije množenja krati: bilo koji brojnik s bilo kojim nazivnikom. Tek onda množi.',
   mini:'{5>1/6} · {7/10>2} = {7/12}',
   zamka:'Krati se samo gore s dolje. Dva brojnika međusobno nikad. I samo kod množenja, ne kod zbrajanja.',
   pom:[{t:'Kratiti znači gornji i donji broj podijeliti istim brojem. Vrijednost ostaje ista.'},
        {m:'{4/6} = {4>2/6>3} = {2/3}'},
        {t:'Kod množenja par smije biti i iz dva različita razlomka.'}]},
  {v:'pitanje',tip:'Što se krati?',q:'{3/8} · {4/9}',op:[
    {t:'3 s 9 i 4 s 8',ok:1},
    {t:'3 s 4 i 8 s 9'},
    {t:'Ništa'}],
   obj:'Brojnik s nazivnikom: 3 i 9 dijele se s 3, 4 i 8 s 4.',objm:'{3>1/8>2} · {4>1/9>3} = {1/2} · {1/3} = {1/6}',
   pom:[{t:'Par čine jedan gornji i jedan donji broj.'},{t:'Gornji su 3 i 4, donji 8 i 9. Koji se gornji i koji donji dijele istim brojem?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'U {4/9} · {2/3} netko je skratio 4 i 2 i dobio {2/9} · {1/3}.',op:[
    {t:'4 i 2 su oba brojnici. To se ne krati.',ok:1},
    {t:'Nema greške.'},
    {t:'Trebalo je skratiti 9 i 3.'}],
   obj:'Krati se samo brojnik s nazivnikom. Ovdje nema para, pa odmah množiš.',objm:'{4/9} · {2/3} = {8/27}',
   chk:['F(4,9)*F(2,3)!=F(2,9)*F(1,3)'],
   pom:[{t:'Gdje stoje 4 i 2: gore ili dolje?'},{t:'Sjeti se zamke: što se s čim smije kratiti?'}]},
  {v:'pitanje',tip:'Zašto?',q:'Zašto kratiti prije množenja?',op:[
    {t:'Brojevi ostanu mali i rezultat je odmah skraćen.',ok:1},
    {t:'Jer se inače dobije drugi rezultat.'},
    {t:'Da nazivnici postanu jednaki.'}],
   obj:'Rezultat je isti i jednim i drugim putem. S malim brojevima manje griješiš i ne zaboraviš skratiti na kraju.',
   chk:['F(5,6)*F(7,10)==F(1,6)*F(7,2)'],
   pom:[{t:'Sjeti se dužeg i kraćeg puta: {350/315} ili {10/9}.'},{t:'Rezultat je bio isti. Što je bilo drukčije?'}]}
 ]},

 {id:'Lm3',nm:'Množenje mješovitih brojeva',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Što kratiš u {5/6} · {3/10}?',op:[
    {t:'5 s 10 i 3 sa 6',ok:1},
    {t:'5 s 3 i 6 s 10'},
    {t:'Ništa'}],
   obj:'Brojnik s nazivnikom: 5 i 10 dijele se s 5, 3 i 6 s 3.',objm:'{5>1/6>2} · {3>1/10>2} = {1/2} · {1/2} = {1/4}',
   pom:[{t:'Gornji su 5 i 3, donji 6 i 10.'},{t:'Traži parove gore–dolje koji se dijele istim brojem.'}]},
  {v:'kuka',n:'Dvije ekipe, ista narudžba',b:[
    {t:'Jednoj ekipi treba {2 1/4} pizze. Stižu dvije ekipe.'},
    {crt:{vrsta:'pizze',cijele:2,n:1,d:4,grupe:1,natpis:'ekipa'}},
    {t:'Netko kaže: 2 · 2 = 4, četvrtina ostane, dakle {4 1/4}. Je li to točno?'}],
   gumb:'Pokaži',o:[
    {crt:{vrsta:'pizze',cijele:2,n:1,d:4,grupe:2,natpis:'ekipa'}},
    {t:'Nije. Udvostruči se i četvrtina: 4 cijele i {2/4}.'},
    {m:'{2 1/4} · 2 = {9/4} · 2 = {18/4} = [[{4 1/2}]]'},
    {t:'Zato mješoviti broj prvo pretvori u jedan razlomak.'}],
   chk:['(2+F(1,4))*2!=4+F(1,4)','4+F(2,4)==4+F(1,2)'],
   pom:[{t:'Prebroji četvrtine. Jedna ekipa: 2 cijele pizze su 8 četvrtina, i još 1. To je 9.'},
        {t:'Dvije ekipe: 18 četvrtina. To su 4 cijele pizze i još 2 četvrtine.'},
        {m:'{18/4} = {4 2/4} = {4 1/2}'}]},
  {v:'primjer',n:'Prvo pretvori',zad:'{2 1/4} · {2 1/3}',k:[
    {m:'{2 1/4} = {9/4}',z:'2 · 4 + 1 = 9 četvrtina.'},
    {m:'{2 1/3} = {7/3}',z:'2 · 3 + 1 = 7 trećina.'},
    {m:'{9>3/4} · {7/3>1}',z:'9 i 3 dijele se s 3.'},
    {m:'{3/4} · {7/1} = {21/4} = [[{5 1/4}]]',z:'21 : 4 = 5 i ostatak 1.'}],
   pom:[{t:'Pretvaranje: cijele izreži na iste komade kao i ostatak.'},
        {t:'U {2 1/4} svaka cijela ima 4 četvrtine. Dvije cijele: 8, i još 1. Ukupno 9.'},
        {m:'{2 1/4} = {8/4} + {1/4} = {9/4}'}]},
  {v:'primjer',n:'Mješoviti puta prirodni',zad:'{3 2/3} · 12',k:[
    {m:'{3 2/3} = {11/3}',z:'3 · 3 + 2 = 11 trećina. A 12 je {12/1}.'},
    {m:'{11/3>1} · {12>4/1}',z:'12 i 3 dijele se s 3.'},
    {m:'{11/1} · {4/1} = [[44]]',z:'Nazivnik je 1, pa je rezultat prirodni broj.'}],
   pom:[{t:'U {3 2/3} tri cijela su 9 trećina, i još 2. Ukupno 11 trećina.'},
        {t:'12 je isto što i {12/1}. Zato 12 i 3 skratiš s 3, pa množiš 11 · 4.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{1 1/5} · {5/7}',k:[{m:'{1 1/5} = {6/5}'},{m:'{6/5>1} · {5>1/7} = {6/7}!'}]},
    {oz:'b',z:'{1 1/2} · {2 2/3}',k:[{m:'{1 1/2} = {3/2}'},{m:'{2 2/3} = {8/3}'},{m:'{3>1/2>1} · {8>4/3>1}'},{m:'{1/1} · {4/1} = 4'}]}],
   drugi:[
    {oz:'a',z:'{2 1/2} · {1 1/5}',k:[{m:'{2 1/2} = {5/2}'},{m:'{1 1/5} = {6/5}'},{m:'{5>1/2>1} · {6>3/5>1}'},{m:'{1/1} · {3/1} = 3'}]},
    {oz:'b',z:'{1 3/4} · 2',k:[{m:'{1 3/4} = {7/4}'},{m:'{7/4>2} · {2>1/1}'},{m:'{7/2} · {1/1} = {7/2} = {3 1/2}'}]}],
   pom:[{t:'a) Prvo pretvori {1 1/5}: 1 · 5 + 1 = 6 petina. Onda traži što se krati.'},{t:'b) Pretvori oba broja. Onda krati gore–dolje i množi.'}],
   pom2:[{t:'a) Pretvori oba: 2 · 2 + 1 = 5 polovina i 1 · 5 + 1 = 6 petina.'},{t:'b) U {1 3/4} ima 1 · 4 + 3 = 7 četvrtina. Broj 2 zapiši kao {2/1}.'}]},
  {v:'pravilo',n:'Množenje mješovitih brojeva',
   p:'Mješoviti broj prvo pretvori u nepravi razlomak. Tek onda krati i množi.',
   mini:'{2 1/4} · {2 1/3} = {9/4} · {7/3} = {21/4} = {5 1/4}',
   zamka:'Ne množi samo cijeli dio. {2 1/4} · 2 nije {4 1/4}, nego {4 1/2}. Zato prvo pretvori.',
   chk:['(2+F(1,4))*2==4+F(1,2)','(2+F(1,4))*2!=4+F(1,4)'],
   pom:[{t:'Mješoviti broj je zbroj: {2 1/4} znači 2 + {1/4}.'},
        {t:'Dok je zbroj, nema jedan gornji i jedan donji broj. Zato ga prvo zapiši kao jedan razlomak.'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'{3 1/2} · {1 1/7}',op:[
    {t:'Pretvorim oba: {7/2} · {8/7}',ok:1},
    {t:'Pomnožim cijele: 3 · 1'},
    {t:'Zajednički nazivnik: 14'}],
   obj:'Prvo u neprave razlomke. Onda kratiš 7 sa 7, pa 8 s 2.',objm:'{7>1/2>1} · {8>4/7>1} = 4',
   chk:['(3+F(1,2))*(1+F(1,7))==4'],
   pom:[{t:'Oba su broja mješovita.'},{t:'Sjeti se pravila: što radiš s mješovitim brojem prije množenja?'}]},
  {v:'pitanje',tip:'Pretvori',q:'{2 3/4} kao nepravi razlomak',op:[
    {t:'{11/4}',ok:1},
    {t:'{5/4}'},
    {t:'{10/4}'},
    {t:'{23/4}'}],
   obj:'Cijeli puta nazivnik plus brojnik: 2 · 4 + 3 = 11. Nazivnik ostaje 4.',objm:'{2 3/4} = {11/4}',
   chk:['2*4+3==11'],
   pom:[{t:'Dvije cijele pizze izreži na četvrtine. Koliko je to četvrtina?'},{t:'Dodaj još 3 četvrtine koje već imaš.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{1 1/2} · 4 = {4 1/2}',op:[
    {t:'Pomnožen je samo cijeli dio. Točno je {3/2} · 4 = 6.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {5 1/2}.'}],
   obj:'Prvo pretvori: {1 1/2} = {3/2}.',objm:'{3/2} · 4 = {12/2} = 6',
   chk:['(1+F(1,2))*4==6','(1+F(1,2))*4!=4+F(1,2)'],
   pom:[{t:'Četiri puta po jedan i pol: {1 1/2} + {1 1/2} + {1 1/2} + {1 1/2}.'},{t:'Može li to biti samo {4 1/2}?'}]}
 ]}
]},

/* ================= 3. KVADRATI ================= */
{id:'c3',nm:'Kvadrati',str:'107–108',boja:'lil',
 listic:{dat:'listici/kvadrati.pdf',nm:'Listić za ispis'},
 lekcije:[
 {id:'Lk1',nm:'Kvadrat razlomka',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'{2/3} · {2/3}',op:[
    {t:'{4/9}',ok:1},
    {t:'{4/6}'},
    {t:'{4/3}'}],
   obj:'Brojnik puta brojnik, nazivnik puta nazivnik.',objm:'{2/3} · {2/3} = {2 · 2/3 · 3} = {4/9}',
   pom:[{t:'Gore 2 · 2, dolje 3 · 3.'}]},
  {v:'kuka',n:'Kvadrat na kockicama',b:[
    {t:'Kvadrat ima stranicu dugu {2/3} metra.'},
    {crt:{vrsta:'cokolada',r:3,s:3,stupci:2,redovi:0,ime:'Kvadratni metar'}},
    {t:'Koliki dio kvadratnog metra zauzima?'}],
   gumb:'Pokaži',o:[
    {crt:{vrsta:'cokolada',r:3,s:3,stupci:2,redovi:2,ime:'Kvadratni metar'}},
    {t:'4 kockice od 9.'},
    {m:'({2/3})² = {2/3} · {2/3} = [[{4/9}]]'},
    {t:'Kvadrirati znači pomnožiti broj samim sobom.'}],
   pom:[{t:'Površina kvadrata je stranica puta stranica.'},
        {t:'{2/3} od {2/3}: gore 2 · 2 = 4 kockice, dolje 3 · 3 = 9 kockica.'}]},
  {v:'primjer',n:'Sa zagradom',zad:'({3/4})²',k:[
    {m:'({3/4})² = {3/4} · {3/4}',z:'Zagrada kaže: kvadrira se cijeli razlomak.'},
    {m:'{3/4} · {3/4} = {3 · 3/4 · 4} = [[{9/16}]]',z:'Brojnik puta brojnik, nazivnik puta nazivnik.'}],
   pom:[{t:'Mala dvojka gore znači: napiši taj broj dvaput i pomnoži.'},{t:'5² je 5 · 5. Isto vrijedi za razlomak u zagradi.'}]},
  {v:'tekst',n:'Bez zagrade',b:[
    {t:'Bez zagrade se kvadrira samo ono na čemu dvojka stoji.'},
    {m:'{2²/3} = {2 · 2/3} = {4/3}'},
    {m:'{2/3²} = {2/3 · 3} = {2/9}'},
    {m:'({2/3})² = {4/9}'},
    {t:'Tri zapisa, tri različita rezultata.'}],
   pom:[{t:'Pogledaj gdje stoji mala dvojka: na brojniku, na nazivniku ili izvan zagrade.'},{t:'Kvadrira se samo ono uz što dvojka stoji.'}]},
  {v:'primjer',n:'Mješoviti broj na kvadrat',zad:'({3 1/2})²',k:[
    {m:'{3 1/2} = {7/2}',z:'Prvo pretvori u nepravi razlomak.'},
    {m:'({7/2})² = {7 · 7/2 · 2} = {49/4}',z:'Sad kvadriraj brojnik i nazivnik.'},
    {m:'{49/4} = [[{12 1/4}]]',z:'49 : 4 = 12 i ostatak 1.'}],
   chk:['(3+F(1,2))**2!=9+F(1,4)'],
   pom:[{t:'Mješoviti broj uvijek prvo pretvoriš, kao kod množenja.'},{t:'Ne kvadriraj posebno 3, posebno {1/2}. Dobije se krivi rezultat.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'({6/7})²',k:[{m:'({6/7})² = {6/7}! · {6/7}'},{m:'{6 · 6/7 · 7} = {36/49}'}]},
    {oz:'b',z:'({1 1/3})²',k:[{m:'{1 1/3} = {4/3}'},{m:'({4/3})² = {16/9} = {1 7/9}'}]}],
   drugi:[
    {oz:'a',z:'({2/5})²',k:[{m:'({2/5})² = {2 · 2/5 · 5} = {4/25}'}]},
    {oz:'b',z:'{3²/4}',k:[{m:'{3²/4} = {3 · 3/4} = {9/4} = {2 1/4}'}]}],
   pom:[{t:'a) Zagrada: kvadriraj i 6 i 7.'},{t:'b) Prvo pretvori: 1 · 3 + 1 = 4 trećine.'}],
   pom2:[{t:'a) Gore 2 · 2, dolje 5 · 5.'},{t:'b) Nema zagrade. Dvojka stoji samo na trojci.'}]},
  {v:'pravilo',n:'Kvadrat razlomka',
   p:'Razlomak u zagradi kvadriraš tako da kvadriraš i brojnik i nazivnik.',
   mini:'({2/3})² = {2²/3²} = {4/9}',
   zamka:'Kvadrat nije puta 2: ({3/4})² je {9/16}, a ne {6/8}. Bez zagrade se kvadrira samo ono na čemu dvojka stoji.',
   chk:['F(3,4)**2==F(9,16)','F(3,4)**2!=F(6,8)'],
   pom:[{t:'Na kvadrat znači: taj broj puta taj isti broj.'},{m:'({2/3})² = {2/3} · {2/3} = {4/9}'}]},
  {v:'pitanje',tip:'Što je točno?',q:'({2/5})²',op:[
    {t:'{4/25}',ok:1},
    {t:'{4/10}'},
    {t:'{4/5}'}],
   obj:'Kvadriraš i brojnik i nazivnik: 2 · 2 = 4, 5 · 5 = 25.',objm:'({2/5})² = {4/25}',
   pom:[{t:'Zapiši ga dvaput i pomnoži: {2/5} · {2/5}.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{3²/5} = {9/25}',op:[
    {t:'Dvojka je samo na brojniku. Točno je {9/5}.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {6/5}.'}],
   obj:'Bez zagrade se kvadrira samo brojnik: 3 · 3 = 9, a 5 ostaje.',objm:'{3²/5} = {9/5} = {1 4/5}',
   pom:[{t:'Ima li zagrade oko razlomka?'},{t:'Na čemu stoji mala dvojka?'}]},
  {v:'pitanje',tip:'Bez računanja',q:'Je li ({1/2})² veće ili manje od {1/2}?',op:[
    {t:'Manje. To je pola od pola.',ok:1},
    {t:'Veće. Kvadriranjem broj raste.'},
    {t:'Jednako.'}],
   obj:'Kvadrat broja manjeg od 1 manji je od tog broja.',objm:'({1/2})² = {1/2} · {1/2} = {1/4}',
   chk:['F(1,2)**2<F(1,2)'],
   pom:[{t:'({1/2})² znači {1/2} · {1/2}, dakle pola od pola.'}]}
 ]}
]},

/* ================= 4. RECIPROČNI BROJEVI ================= */
{id:'c4',nm:'Recipročni brojevi',str:'109–110',boja:'neb',
 listic:{dat:'listici/reciprocni-brojevi.pdf',nm:'Listić za ispis'},
 lekcije:[
 {id:'Lr1',nm:'Recipročni broj',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'({1/3})²',op:[
    {t:'{1/9}',ok:1},
    {t:'{2/6}'},
    {t:'{1/6}'}],
   obj:'Kvadriraš i brojnik i nazivnik.',objm:'({1/3})² = {1/3} · {1/3} = {1/9}',
   pom:[{t:'Trećina od trećine.'}]},
  {v:'kuka',n:'Par koji daje 1',b:[
    {t:'Pomnoži {3/4} i {4/3}.'},
    {m:'{3/4} · {4/3}'},
    {t:'Što će se dogoditi kad skratiš?'}],
   gumb:'Pokaži',o:[
    {m:'{3>1/4>1} · {4>1/3>1} = [[1]]'},
    {t:'Sve se pokrati. Brojevi koji pomnoženi daju 1 zovu se recipročni.'},
    {t:'Recipročni broj dobiješ kad brojniku i nazivniku zamijeniš mjesta.'}],
   pom:[{t:'Okreni razlomak naopako: ono što je bilo gore ide dolje.'},
        {t:'{3/4} i {4/3} su par. Jedan poništi drugoga, pa ostane 1.'}]},
  {v:'tekst',n:'Prvo zapiši kao razlomak',b:[
    {t:'Prirodni broj prvo zapiši s nazivnikom 1:'},
    {m:'5 = {5/1}'},
    {t:'Recipročni broj od 5 je {1/5}.'},
    {t:'Mješoviti broj prvo pretvori u nepravi razlomak:'},
    {m:'{2 1/3} = {7/3}'},
    {t:'Recipročni broj od {2 1/3} je {3/7}.'}],
   chk:['5*F(1,5)==1','(2+F(1,3))*F(3,7)==1'],
   pom:[{t:'Svaki broj možeš zapisati kao razlomak. Tek tada ga okrećeš.'},{t:'5 je {5/1}, okrenuto {1/5}. Pet petina je jedno cijelo.'}]},
  {v:'primjer',n:'Provjeri množenjem',zad:'{2 1/3} · {3/7}',k:[
    {m:'{2 1/3} = {7/3}',z:'Recipročni broj od {2 1/3} trebao bi biti {3/7}. Provjeri.'},
    {m:'{7>1/3>1} · {3>1/7>1} = [[1]]',z:'Umnožak je 1, dakle jesu recipročni.'}],
   pom:[{t:'Dva su broja recipročna ako pomnožena daju 1.'},{t:'To je i provjera: pomnoži ih i pogledaj je li rezultat 1.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',tz:1,z:'Koji je recipročni broj od {7/6}? Provjeri množenjem.',rac:'{7/6} · {6/7}',k:[{mt:'Okrenuto: {6/7}!'},{m:'{7>1/6>1} · {6>1/7>1} = 1'}]},
    {oz:'b',tz:1,z:'Koji je recipročni broj od {1 1/2}? Provjeri množenjem.',rac:'{1 1/2} · {2/3}',k:[{m:'{1 1/2} = {3/2}'},{mt:'Okrenuto: {2/3}'},{m:'{3>1/2>1} · {2>1/3>1} = 1'}]}],
   drugi:[
    {oz:'a',tz:1,z:'Koji je recipročni broj od 8? Provjeri množenjem.',rac:'8 · {1/8}',k:[{m:'8 = {8/1}'},{mt:'Okrenuto: {1/8}'},{m:'{8>1/1} · {1/8>1} = 1'}]},
    {oz:'b',tz:1,z:'Koji je recipročni broj od {2/9}? Provjeri množenjem.',rac:'{2/9} · {9/2}',k:[{mt:'Okrenuto: {9/2}'},{m:'{2>1/9>1} · {9>1/2>1} = 1'}]}],
   pom:[{t:'a) Zamijeni mjesta brojniku i nazivniku.'},{t:'b) Prvo pretvori {1 1/2} u nepravi razlomak, pa okreni.'}],
   pom2:[{t:'a) 8 je isto što i {8/1}.'},{t:'b) Samo okreni. Provjeri množenjem.'}]},
  {v:'pravilo',n:'Recipročni broj',
   p:'Recipročni broj dobiješ kad brojniku i nazivniku zamijeniš mjesta. Broj i njegov recipročni broj pomnoženi daju 1.',
   mini:'{3/4} · {4/3} = 1',
   zamka:'Mješoviti broj ne okreći napamet. {2 1/3} prvo postaje {7/3}, pa tek onda {3/7}.',
   pom:[{t:'Recipročni znači okrenut naopako.'},{t:'Trebat će ti odmah: dijeljenje razlomaka radi baš s recipročnim brojem.'}]},
  {v:'pitanje',tip:'Recipročni broj',q:'Koji je recipročni broj od {5/8}?',op:[
    {t:'{8/5}',ok:1},
    {t:'{5/8}'},
    {t:'{3/8}'}],
   obj:'Brojnik i nazivnik zamijene mjesta.',objm:'{5/8} · {8/5} = 1',
   pom:[{t:'Okreni razlomak naopako.'}]},
  {v:'pitanje',tip:'Recipročni broj',q:'Koji je recipročni broj od 4?',op:[
    {t:'{1/4}',ok:1},
    {t:'{4/1}'},
    {t:'{4/4}'}],
   obj:'4 je {4/1}. Okrenuto: {1/4}.',objm:'4 · {1/4} = 1',
   pom:[{t:'Zapiši 4 kao razlomak s nazivnikom 1, pa okreni.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'Recipročni broj od {1 2/3} je {1 3/2}.',op:[
    {t:'Prvo treba pretvoriti u {5/3}, pa okrenuti u {3/5}.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {2/3}.'}],
   obj:'Mješoviti broj prvo pretvoriš u nepravi razlomak.',objm:'{1 2/3} · {3/5} = {5/3} · {3/5} = 1',
   chk:['(1+F(2,3))*(1+F(3,2))!=1'],
   pom:[{t:'Pomnoži ih za provjeru. Je li umnožak 1?'},{t:'Što se radi s mješovitim brojem prije okretanja?'}]}
 ]}
]},

/* ================= 5. DIJELJENJE ================= */
{id:'c5',nm:'Dijeljenje',str:'111–117',boja:'men',
 listic:{dat:'listici/dijeljenje.pdf',nm:'Listić za ispis'},
 video:{yt:'iM7dED89rN4',nm:'Toni Milun: Dijeljenje razlomaka',traje:'11 min'},
 lekcije:[

 {id:'Ld1',nm:'Dijeljenje razlomaka',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Koji je recipročni broj od {3/4}?',op:[
    {t:'{4/3}',ok:1},
    {t:'{3/4}'},
    {t:'{1/4}'}],
   obj:'Brojnik i nazivnik zamijene mjesta.',objm:'{3/4} · {4/3} = 1',
   pom:[{t:'Okreni razlomak naopako.'}]},
  {v:'kuka',n:'Koliko polovina?',b:[
    {t:'Tri pizze. Svatko dobije pola pizze.'},
    {crt:{vrsta:'pizze',cijele:3,n:0,d:2}},
    {t:'Koliko ljudi može jesti?'}],
   gumb:'Pokaži',o:[
    {t:'Šest. U svaku pizzu stanu dvije polovine.'},
    {m:'3 : {1/2} = 3 · 2 = [[6]]'},
    {t:'Dijeliti s polovinom isto je što i množiti s 2. A 2 je recipročni broj od {1/2}.'}],
   pom:[{t:'Dijeliti znači pitati: koliko puta stane?'},
        {t:'Koliko puta {1/2} stane u 3? U jedno cijelo stane 2 puta, u tri cijela 6 puta.'}]},
  {v:'primjer',n:'Okreni i množi',zad:'{2/3} : {3/4}',k:[
    {m:'{2/3} : {3/4} = {2/3} · {4/3}',z:'Prvi prepiši. Znak dijeljenja zamijeni znakom množenja. Drugi okreni.'},
    {m:'{2/3} · {4/3} = {2 · 4/3 · 3} = [[{8/9}]]',z:'Dalje je obično množenje. Ovdje nema što kratiti.'}],
   pom:[{t:'Podijeliti razlomkom znači pomnožiti njegovim recipročnim brojem.'},{t:'Okreće se samo drugi razlomak, onaj kojim dijeliš.'}]},
  {v:'primjer',n:'S kraćenjem',zad:'{5/6} : {10/9}',k:[
    {m:'{5/6} : {10/9} = {5/6} · {9/10}',z:'Prvi prepiši, drugi okreni.'},
    {m:'{5>1/6>2} · {9>3/10>2}',z:'5 i 10 dijele se s 5, 9 i 6 s 3.'},
    {m:'{1/2} · {3/2} = [[{3/4}]]',z:'Krati se tek nakon okretanja.'}],
   pom:[{t:'Redoslijed je važan: prvo okreni drugi razlomak, tek onda traži što se krati.'},{t:'Ako kratiš prije okretanja, kratiš krive brojeve.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{3/4} : {7/8}',k:[{m:'{3/4} : {7/8} = {3/4} · {8/7}'},{m:'{3/4>1} · {8>2/7} = {6/7}!'}]},
    {oz:'b',z:'{4/9} : {2/3}',k:[{m:'{4/9} : {2/3} = {4/9} · {3/2}'},{m:'{4>2/9>3} · {3>1/2>1} = {2/3}'}]}],
   drugi:[
    {oz:'a',z:'{2/5} : {3/7}',k:[{m:'{2/5} : {3/7} = {2/5} · {7/3} = {14/15}'}]},
    {oz:'b',z:'{5/8} : {15/4}',k:[{m:'{5/8} : {15/4} = {5/8} · {4/15}'},{m:'{5>1/8>2} · {4>1/15>3} = {1/6}'}]}],
   pom:[{t:'a) Prepiši {3/4}, okreni {7/8}. Onda kratiš 4 i 8.'},{t:'b) Prepiši {4/9}, okreni {2/3}. Onda traži parove za kraćenje.'}],
   pom2:[{t:'a) Okreni drugi razlomak. Ovdje nema što kratiti.'},{t:'b) Okreni drugi razlomak. Kratiš 5 i 15, pa 4 i 8.'}]},
  {v:'pravilo',n:'Dijeljenje razlomaka',
   p:'Razlomkom dijeliš tako da množiš njegovim recipročnim brojem: prvi prepiši, drugi okreni.',
   mini:'{2/3} : {3/4} = {2/3} · {4/3} = {8/9}',
   zamka:'Okreće se samo drugi razlomak. I krati se tek nakon okretanja.',
   pom:[{t:'Tri koraka: prepiši prvi, promijeni znak, okreni drugi.'},{m:'{1/2} : {1/4} = {1/2} · {4/1} = 2'},{t:'U polovinu stanu dvije četvrtine.'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'{5/6} : {2/3}',op:[
    {t:'Prepišem {5/6} i množim s {3/2}',ok:1},
    {t:'Okrenem oba razlomka'},
    {t:'Okrenem prvi: {6/5} · {2/3}'}],
   obj:'Prvi ostaje, drugi se okreće.',objm:'{5/6} : {2/3} = {5/6} · {3/2} = {5/4} = {1 1/4}',
   chk:['F(5,6)/F(2,3)!=F(6,5)*F(2,3)','F(5,6)/F(2,3)!=F(6,5)*F(3,2)'],
   pom:[{t:'Koji se razlomak okreće: onaj koji dijeliš ili onaj kojim dijeliš?'}]},
  {v:'pitanje',tip:'Bez računanja',q:'Je li 4 : {1/2} veće ili manje od 4?',op:[
    {t:'Veće. Polovina u 4 stane 8 puta.',ok:1},
    {t:'Manje. Dijeljenjem se broj smanjuje.'},
    {t:'Jednako.'}],
   obj:'Dijeljenje brojem manjim od 1 daje veći rezultat.',objm:'4 : {1/2} = 4 · 2 = 8',
   pom:[{t:'Koliko polovina pizze ima u 4 pizze?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{3/5} : {2/7} = {5/3} · {2/7}',op:[
    {t:'Okrenut je prvi razlomak, a treba drugi.',ok:1},
    {t:'Nema greške.'},
    {t:'Trebalo je okrenuti oba.'}],
   obj:'Prvi prepiši, drugi okreni.',objm:'{3/5} : {2/7} = {3/5} · {7/2} = {21/10} = {2 1/10}',
   chk:['F(3,5)/F(2,7)!=F(5,3)*F(2,7)'],
   pom:[{t:'Usporedi s pravilom: koji razlomak ostaje kakav je bio?'}]}
 ]},

 {id:'Ld2',nm:'Prirodni i mješoviti brojevi',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'{1/2} : {3/4}',op:[
    {t:'{2/3}',ok:1},
    {t:'{3/8}'},
    {t:'{3/2}'}],
   obj:'Prvi prepiši, drugi okreni.',objm:'{1/2} : {3/4} = {1/2} · {4/3} = {4/6} = {2/3}',
   pom:[{t:'Okreni {3/4}, pa množi.'}]},
  {v:'kuka',n:'Podijeli tortu',b:[
    {t:'Ostale su {3/4} torte. Dijele je 3 prijatelja.'},
    {crt:{vrsta:'pizze',cijele:0,n:3,d:4,rez:1}},
    {t:'Koliki dio cijele torte dobije svatko?'}],
   gumb:'Pokaži',o:[
    {m:'{3/4} : 3 = {3/4} · {1/3} = [[{1/4}]]'},
    {t:'Broj 3 je {3/1}, a okrenut {1/3}. Dijeliti s 3 isto je što i uzeti trećinu.'}],
   pom:[{t:'Tri četvrtine, troje ljudi: svatko dobije jednu četvrtinu.'},
        {t:'Dijeliti s 3 znači uzeti {1/3}. Zato se 3 pretvara u {1/3}.'}]},
  {v:'primjer',n:'Prirodni broj kroz razlomak',zad:'6 : {4/5}',k:[
    {m:'6 = {6/1}',z:'Prirodni broj zapiši s nazivnikom 1.'},
    {m:'{6/1} : {4/5} = {6/1} · {5/4}',z:'Prvi prepiši, drugi okreni.'},
    {m:'{6>3/1} · {5/4>2} = {15/2} = [[{7 1/2}]]',z:'6 i 4 dijele se s 2.'}],
   pom:[{t:'Koliko puta {4/5} stane u 6? Više od 6 puta, jer je {4/5} manje od 1.'},{t:'Zato rezultat {7 1/2} ima smisla.'}]},
  {v:'primjer',n:'Mješoviti brojevi',zad:'{4 3/5} : {2 3/10}',k:[
    {m:'{4 3/5} = {23/5}',z:'4 · 5 + 3 = 23.'},
    {m:'{2 3/10} = {23/10}',z:'2 · 10 + 3 = 23.'},
    {m:'{23/5} : {23/10} = {23/5} · {10/23}',z:'Prvi prepiši, drugi okreni.'},
    {m:'{23>1/5>1} · {10>2/23>1} = [[2]]',z:'23 s 23, 10 s 5.'}],
   pom:[{t:'Isto kao kod množenja: mješovite brojeve prvo pretvori.'},{t:'Tek onda okreni drugi i krati.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{2 4/7} : 3',k:[{m:'{2 4/7} = {18/7}'},{m:'{18/7} : 3 = {18/7} · {1/3}'},{m:'{18>6/7} · {1/3>1} = {6/7}!'}]},
    {oz:'b',z:'4 : {2/3}',k:[{m:'{4/1} : {2/3} = {4/1} · {3/2}'},{m:'{4>2/1} · {3/2>1} = 6'}]}],
   drugi:[
    {oz:'a',z:'{1 1/2} : {3/4}',k:[{m:'{1 1/2} = {3/2}'},{m:'{3/2} : {3/4} = {3/2} · {4/3}'},{m:'{3>1/2>1} · {4>2/3>1} = 2'}]},
    {oz:'b',z:'{5/6} : 5',k:[{m:'{5/6} : 5 = {5/6} · {1/5}'},{m:'{5>1/6} · {1/5>1} = {1/6}'}]}],
   pom:[{t:'a) Pretvori {2 4/7}: 2 · 7 + 4 = 18 sedmina. Broj 3 okrenut je {1/3}.'},{t:'b) 4 je {4/1}. Okreni {2/3}.'}],
   pom2:[{t:'a) Pretvori {1 1/2}, pa okreni {3/4}.'},{t:'b) 5 je {5/1}, okrenuto {1/5}.'}]},
  {v:'pravilo',n:'Dijeljenje prirodnih i mješovitih brojeva',
   p:'Prirodni broj zapiši s nazivnikom 1, mješoviti pretvori u nepravi razlomak. Onda prvi prepiši, drugi okreni.',
   mini:'6 : {4/5} = {6/1} · {5/4} = {15/2} = {7 1/2}',
   zamka:'{3/4} : 3 nije {3/4} · 3. Trojka se okreće u {1/3}.',
   chk:['F(3,4)/3==F(3,4)*F(1,3)','F(3,4)/3!=F(3,4)*3'],
   pom:[{t:'Sve prvo dovedi u oblik razlomka. Onda vrijedi isto pravilo kao prije.'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'{2 1/2} : {1 1/4}',op:[
    {t:'Pretvorim oba: {5/2} : {5/4}',ok:1},
    {t:'Okrenem {1 1/4} u {1 4/1}'},
    {t:'Podijelim cijele: 2 : 1'}],
   obj:'Mješovite brojeve prvo pretvoriš, tek onda okrećeš drugi.',objm:'{5/2} : {5/4} = {5/2} · {4/5} = 2',
   chk:['(2+F(1,2))/(1+F(1,4))==2'],
   pom:[{t:'Može li se mješoviti broj okrenuti dok je mješovit?'}]},
  {v:'pitanje',tip:'Što je isto?',q:'{5/6} : 2',op:[
    {t:'{5/6} · {1/2}',ok:1},
    {t:'{5/6} · 2'},
    {t:'{6/5} · 2'}],
   obj:'2 je {2/1}, a okrenuto {1/2}. Dijeliti s 2 znači uzeti pola.',objm:'{5/6} : 2 = {5/6} · {1/2} = {5/12}',
   pom:[{t:'Dijeliti s 2 znači uzeti pola. Kako se pola piše kao razlomak?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'8 : {1/4} = 2',op:[
    {t:'Trebalo je množiti s 4. Točno je 32.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {1/2}.'}],
   obj:'Četvrtina u 8 stane 32 puta.',objm:'8 : {1/4} = 8 · 4 = 32',
   pom:[{t:'Koliko četvrtina ima u jednom cijelom? A u 8 cijelih?'}]}
 ]}
]},

/* ================= 6. DVOJNI RAZLOMCI ================= */
{id:'c6',nm:'Dvojni razlomci',str:'118–119',boja:'nar',
 listic:{dat:'listici/dvojni-razlomci.pdf',nm:'Listić za ispis'},
 lekcije:[
 {id:'Ld3',nm:'Dvojni razlomak',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'6 : {3/4}',op:[
    {t:'8',ok:1},
    {t:'{9/2}'},
    {t:'{1/8}'}],
   obj:'6 je {6/1}. Prvi prepiši, drugi okreni.',objm:'6 : {3/4} = {6/1} · {4/3} = 8',
   pom:[{t:'Okreni {3/4} i množi sa 6.'}]},
  {v:'kuka',n:'Razlomak na kat',b:[
    {t:'Razlomačka crta znači dijeljenje:'},
    {m:'{3/4} = 3 : 4'},
    {t:'A što ako su i gore i dolje razlomci?'},
    {m:'<<{2/3}//{5/8}>>'}],
   gumb:'Pokaži',o:[
    {t:'Glavna, duža crta dijeli gornji razlomak donjim.'},
    {m:'<<{2/3}//{5/8}>> = {2/3} : {5/8} = {2/3} · {8/5} = {16/15} = [[{1 1/15}]]'}],
   pom:[{t:'Dvojni razlomak je samo drukčije zapisano dijeljenje.'},{t:'Ono iznad duže crte podijeli onim ispod nje.'}]},
  {v:'primjer',n:'Prirodni broj gore',zad:'<<6//{4/5}>>',k:[
    {m:'<<6//{4/5}>> = 6 : {4/5}',z:'Duža crta je znak dijeljenja.'},
    {m:'{6/1} · {5/4} = {30/4}',z:'6 je {6/1}. Drugi okreni.'},
    {m:'{30/4} = {15/2} = [[{7 1/2}]]',z:'Skrati s 2, pa zapiši kao mješoviti broj.'}],
   pom:[{t:'Prepiši ga kao dijeljenje u jednom retku. Onda je to zadatak koji već znaš.'}]},
  {v:'primjer',n:'Račun iznad crte',zad:'<<{1/2} + {1/4}//{3/8}>>',k:[
    {m:'{1/2} + {1/4} = {2/4} + {1/4} = {3/4}',z:'Prvo izračunaj ono iznad duže crte.'},
    {m:'<<{3/4}//{3/8}>> = {3/4} : {3/8} = {3/4} · {8/3}',z:'Sad je to običan dvojni razlomak.'},
    {m:'{3>1/4>1} · {8>2/3>1} = [[2]]',z:'3 s 3, 8 s 4.'}],
   pom:[{t:'Duža crta radi kao zagrada: prvo riješi sve iznad nje i sve ispod nje.'}]},
  {v:'tekst',n:'Prečac',b:[
    {t:'Vanjski puta vanjski ide gore, unutarnji puta unutarnji dolje.'},
    {m:'<<{2/3}//{5/8}>> = {2 · 8/3 · 5} = {16/15}'},
    {t:'To je isto dijeljenje, samo zapisano u jednom koraku.'}],
   pom:[{t:'Vanjski su najgornji i najdonji broj: 2 i 8. Unutarnji su oni uz dužu crtu: 3 i 5.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'<<{3/7}//{1/2}>>',k:[{m:'<<{3/7}//{1/2}>> = {3/7} : {1/2} = {3/7} · {2/1} = {6/7}!'}]},
    {oz:'b',z:'<<4//{2/3}>>',k:[{m:'<<4//{2/3}>> = 4 : {2/3} = {4/1} · {3/2}'},{m:'{4>2/1} · {3/2>1} = 6'}]}],
   drugi:[
    {oz:'a',z:'<<{5/6}//{2/3}>>',k:[{m:'<<{5/6}//{2/3}>> = {5/6} : {2/3} = {5/6} · {3/2}'},{m:'{5/6>2} · {3>1/2} = {5/4} = {1 1/4}'}]},
    {oz:'b',z:'<<{3/4}//6>>',k:[{m:'<<{3/4}//6>> = {3/4} : 6 = {3/4} · {1/6}'},{m:'{3>1/4} · {1/6>2} = {1/8}'}]}],
   pom:[{t:'a) Gornji podijeli donjim: {3/7} : {1/2}. Okreni drugi.'},{t:'b) 4 zapiši kao {4/1}, pa dijeli s {2/3}.'}],
   pom2:[{t:'a) Prepiši kao dijeljenje, okreni {2/3}, krati 3 i 6.'},{t:'b) 6 je {6/1}, okrenuto {1/6}.'}]},
  {v:'pravilo',n:'Dvojni razlomak',
   p:'Glavna crta znači dijeljenje: ono iznad nje podijeli onim ispod nje.',
   mini:'<<{2/3}//{5/8}>> = {2/3} : {5/8} = {2/3} · {8/5} = {16/15}',
   zamka:'Ako je gore ili dolje račun, prvo izračunaj njega. Tek onda dijeli.',
   pom:[{t:'Svaki razlomak je dijeljenje. Dvojni razlomak je dijeljenje dvaju razlomaka.'}]},
  {v:'pitanje',tip:'Što to znači?',q:'<<{1/2}//{3/5}>>',op:[
    {t:'{1/2} : {3/5}',ok:1},
    {t:'{1/2} · {3/5}'},
    {t:'{3/5} : {1/2}'}],
   obj:'Gornji razlomak dijeliš donjim.',objm:'<<{1/2}//{3/5}>> = {1/2} · {5/3} = {5/6}',
   pom:[{t:'Koji je iznad duže crte? Njega dijeliš.'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'<<{1/3} + {1/6}//{3/4}>>',op:[
    {t:'Izračunam {1/3} + {1/6}',ok:1},
    {t:'Okrenem {3/4}'},
    {t:'Podijelim {1/3} s {3/4}'}],
   obj:'Račun iznad crte ide prvi: {1/3} + {1/6} = {1/2}.',objm:'<<{1/2}//{3/4}>> = {1/2} · {4/3} = {2/3}',
   chk:['F(1,3)+F(1,6)==F(1,2)'],
   pom:[{t:'Duža crta radi kao zagrada. Što je u „zagradi” iznad nje?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'<<5//{1/2}>> = {5/2}',op:[
    {t:'Trebalo je dijeliti s {1/2}. Točno je 10.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {2/5}.'}],
   obj:'5 : {1/2} znači 5 · 2.',objm:'<<5//{1/2}>> = 5 : {1/2} = 5 · 2 = 10',
   pom:[{t:'Koliko polovina stane u 5?'}]}
 ]}
]},

/* ================= 7. ALGEBARSKI IZRAZI ================= */
{id:'c7',nm:'Algebarski izrazi',str:'120–122',boja:'roz',
 listic:{dat:'listici/algebarski-izrazi.pdf',nm:'Listić za ispis'},
 lekcije:[

 {id:'La1',nm:'Vrijednost izraza',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'5 · {1/3}',op:[
    {t:'{5/3}',ok:1},
    {t:'{5/15}'},
    {t:'{1/15}'}],
   obj:'5 je {5/1}. Gore 5 · 1, dolje 1 · 3.',objm:'5 · {1/3} = {5/3} = {1 2/3}',
   pom:[{t:'Pet puta po jedna trećina.'}]},
  {v:'kuka',n:'Slovo je prazno mjesto',b:[
    {t:'U igri piše: bodovi = 5 · a. Slovo a je broj pogodaka.'},
    {t:'Za 3 pogotka: 5 · 3 = 15. Za 10 pogodaka: 5 · 10 = 50.'},
    {t:'A što ako je a razlomak, recimo {1/3}?'}],
   gumb:'Pokaži',o:[
    {t:'Isto. Umjesto slova upišeš broj.'},
    {mt:'5a = 5 · a'},
    {m:'5 · {1/3} = [[{5/3}]]'},
    {t:'Između broja i slova ne piše se točka, ali ondje je množenje.'}],
   chk:['5*3==15','5*10==50'],
   pom:[{t:'Slovo je kao prazno polje u obrascu: tek kad upišeš broj, možeš računati.'},{t:'5a znači 5 puta ono što upišeš umjesto a.'}]},
  {v:'primjer',n:'Uvrsti pa izračunaj',zad:'5a − 2c',uz:'za a = {1/3} i c = {1/6}',rac:'5 · {1/3} − 2 · {1/6}',k:[
    {m:'5 · {1/3} − 2 · {1/6}',z:'Umjesto a upiši {1/3}, umjesto c upiši {1/6}.'},
    {m:'{5/3} − {2/6}',z:'Prvo množenja.'},
    {m:'{5/3} − {1/3} = {4/3} = [[{1 1/3}]]',z:'{2/6} skraćeno je {1/3}. Sad oduzmi.'}],
   pom:[{t:'Prepiši izraz, ali svako slovo zamijeni njegovim brojem.'},
        {t:'5a postaje 5 · {1/3}. Onda računaš kao i uvijek: prvo množenje, zatim oduzimanje.'}]},
  {v:'primjer',n:'Isto slovo, isti broj',zad:'5x + 4x − 3x',uz:'za x = {1/2}',rac:'5 · {1/2} + 4 · {1/2} − 3 · {1/2}',k:[
    {m:'5 · {1/2} + 4 · {1/2} − 3 · {1/2}',z:'Umjesto svakog x upiši isti broj.'},
    {m:'{5/2} + {4/2} − {3/2} = {6/2} = [[3]]',z:'Nazivnici su jednaki. Računaš brojnike: 5 + 4 − 3 = 6.'}],
   pom:[{t:'Jedno slovo u jednom zadatku uvijek znači isti broj.'},{t:'Tri x-a, tri puta upišeš {1/2}.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'2a',uz:'za a = {3/7}',rac:'2 · {3/7}',k:[{m:'2 · {3/7} = {6/7}!'}]},
    {oz:'b',z:'x² + 2',uz:'za x = {2/3}',rac:'({2/3})² + 2',k:[{m:'({2/3})² + 2 = {4/9} + 2'},{m:'{4/9} + 2 = {2 4/9}'}]}],
   drugi:[
    {oz:'a',z:'3a − 1',uz:'za a = {1/2}',rac:'3 · {1/2} − 1',k:[{m:'3 · {1/2} − 1 = {3/2} − 1'},{m:'{3/2} − {2/2} = {1/2}'}]},
    {oz:'b',z:'4x + x',uz:'za x = {1/5}',rac:'4 · {1/5} + {1/5}',k:[{m:'4 · {1/5} + {1/5} = {4/5} + {1/5}'},{m:'{4/5} + {1/5} = {5/5} = 1'}]}],
   pom:[{t:'a) 2a znači 2 · a. Upiši {3/7} umjesto a.'},{t:'b) x² znači x · x. Prvo kvadriraj {2/3}, onda dodaj 2.'}],
   pom2:[{t:'a) Prvo 3 · {1/2}, onda oduzmi 1. Jedno cijelo je {2/2}.'},{t:'b) x bez broja znači jedan x.'}]},
  {v:'pravilo',n:'Vrijednost izraza',
   p:'Umjesto slova upiši zadani broj, pa izračunaj. Između broja i slova je množenje.',
   mini:'5 · {1/3} = {5/3}',
   zamka:'Za a = {1/3} izraz 5a nije 5 + {1/3}. To je 5 · {1/3}.',
   chk:['5*F(1,3)!=5+F(1,3)'],
   pom:[{t:'Izraz je recept. Vrijednost dobiješ tek kad u recept uvrstiš brojeve.'}]},
  {v:'pitanje',tip:'Što to znači?',q:'3x za x = {2/5}',op:[
    {t:'3 · {2/5}',ok:1},
    {t:'3 + {2/5}'},
    {t:'{32/5}'}],
   obj:'Između broja i slova je množenje.',objm:'3 · {2/5} = {6/5} = {1 1/5}',
   pom:[{t:'Koji se znak ne piše između broja i slova?'}]},
  {v:'pitanje',tip:'Napamet',q:'Kolika je vrijednost izraza 2a + 1 za a = {1/2}?',op:[
    {t:'2',ok:1},
    {t:'{2 1/2}'},
    {t:'{3/2}'}],
   obj:'2 · {1/2} = 1, i još 1.',objm:'2 · {1/2} + 1 = 1 + 1 = 2',
   pom:[{t:'Prvo 2 · {1/2}. Koliko su dvije polovine?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'Za x = {1/3}: 6x + 3x = 9 + {1/3}',op:[
    {t:'Treba 9 · {1/3}, a to je 3.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {9/3} + {1/3}.'}],
   obj:'6x + 3x je 9x, a 9x znači 9 · x.',objm:'6 · {1/3} + 3 · {1/3} = 2 + 1 = 3',
   chk:['9*F(1,3)==3'],
   pom:[{t:'Što znači 9x: 9 plus x ili 9 puta x?'}]}
 ]},

 {id:'La2',nm:'Pojednostavljivanje',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'4a za a = {1/2}',op:[
    {t:'2',ok:1},
    {t:'{4 1/2}'},
    {t:'{1/8}'}],
   obj:'4a znači 4 · a.',objm:'4 · {1/2} = 2',
   pom:[{t:'Četiri polovine.'}]},
  {v:'kuka',n:'Brojevi zajedno, slova zajedno',b:[
    {t:'U ladici su pomiješane čarape i rukavice. Prvo ih razvrstaš.'},
    {mt:'2 · a · 5 · b'},
    {t:'I ovdje: brojevi na jednu stranu, slova na drugu.'}],
   gumb:'Pokaži',o:[
    {mt:'2 · a · 5 · b = 2 · 5 · a · b = [[10ab]]'},
    {t:'Brojeve pomnožiš. Slova samo prepišeš jedno do drugog, po abecedi.'}],
   chk:['2*5==10'],
   pom:[{t:'Kod množenja smiješ mijenjati redoslijed: 2 · 5 isto je što i 5 · 2.'},{t:'Zato brojeve skupiš i pomnožiš, a slova prepišeš.'}]},
  {v:'primjer',n:'Izraz puta izraz',zad:'3bc · 4d',sim:1,k:[
    {mt:'3 · 4 · bc · d',z:'Brojevi naprijed, slova iza.'},
    {mt:'[[12bcd]]',z:'3 · 4 = 12. Slova prepišeš po abecedi.'}],
   chk:['3*4==12'],
   pom:[{t:'Broj ispred slova zove se koeficijent. Množiš koeficijent s koeficijentom.'},{t:'Slova ne nestaju: sva se prepišu.'}]},
  {v:'primjer',n:'S decimalnim brojem',zad:'0,1abc · 10x',sim:1,k:[
    {mt:'{1/10} · 10 · abc · x',z:'Decimalni broj zapiši kao razlomak: 0,1 je {1/10}.'},
    {mt:'1 · abcx = [[abcx]]',z:'{1/10} · 10 = 1. Koeficijent 1 se ne piše.'}],
   chk:['F(1,10)*10==1'],
   pom:[{t:'0,1 je jedna desetina. Deset desetina je jedno cijelo.'},{t:'1 · abcx piše se samo abcx, kao što 1 · 7 pišeš 7.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',sim:1,z:'{3/7}m · 2n',k:[{mt:'{3/7} · 2 · m · n'},{mt:'{6/7}!mn'}]},
    {oz:'b',sim:1,z:'0,5a · 8b',k:[{mt:'{1/2} · 8 · a · b'},{mt:'4ab'}]}],
   drugi:[
    {oz:'a',sim:1,z:'5x · 3y',k:[{mt:'5 · 3 · x · y = 15xy'}]},
    {oz:'b',sim:1,z:'{3/4}a · 8b',k:[{mt:'{3/4} · 8 · a · b'},{mt:'6ab'}]}],
   chk:['F(3,7)*2==F(6,7)','F(1,2)*8==4','5*3==15','F(3,4)*8==6'],
   pom:[{t:'a) Pomnoži {3/7} i 2. Slova m i n samo prepiši.'},{t:'b) 0,5 je {1/2}. Pola od 8 je 4.'}],
   pom2:[{t:'a) 5 · 3, pa slova x i y.'},{t:'b) {3/4} od 8: prvo 8 : 4, pa puta 3.'}]},
  {v:'pravilo',n:'Pojednostavljivanje',sim:1,
   p:'Brojeve pomnoži s brojevima, a slova prepiši jedno do drugog, po abecedi.',
   mini:'3bc · 4d = 12bcd',
   zamka:'Slova se ne zbrajaju i ne nestaju. 2a · 5b nije 10 ni 7ab, nego 10ab.',
   chk:['2*5==10'],
   pom:[{t:'Pojednostaviti znači zapisati isto, ali kraće.'},{t:'10ab je kraći zapis za 2 · a · 5 · b.'}]},
  {v:'pitanje',tip:'Pojednostavi',qm:1,q:'2x · 7y',op:[
    {t:'14xy',ok:1},
    {t:'9xy'},
    {t:'14x'}],
   obj:'2 · 7 = 14, a slova prepišeš.',
   chk:['2*7==14'],
   pom:[{t:'Brojeve množiš, ne zbrajaš.'}]},
  {v:'pitanje',tip:'Pojednostavi',qm:1,q:'{1/2}a · 6b',op:[
    {t:'3ab',ok:1},
    {t:'{6 1/2}ab'},
    {t:'12ab'}],
   obj:'Pola od 6 je 3.',objm:'{1/2} · 6 = 3',
   pom:[{t:'Koliko je pola od 6?'}]},
  {v:'pitanje',tip:'Nađi grešku',qm:1,q:'0,1m · 10n = 10mn',op:[
    {t:'Koeficijent je {1/10} · 10 = 1. Točno je mn.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je 0,1mn.'}],
   obj:'0,1 je {1/10}, a deset desetina je 1. Jedinicu ne pišemo.',objm:'{1/10} · 10 = 1',
   pom:[{t:'Što je s brojem 0,1? Je li i on pomnožen?'}]}
 ]}
]},

/* ================= 8. POSTOTAK ================= */
{id:'c8',nm:'Postotak',str:'123–125',boja:'lil',
 listic:{dat:'listici/postotak.pdf',nm:'Listić za ispis'},
 lekcije:[

 {id:'Lp1',nm:'Postotak i postotni iznos',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Koliko je {1/4} od 20?',op:[
    {t:'5',ok:1},
    {t:'80'},
    {t:'16'}],
   obj:'Riječ od znači puta.',objm:'{1/4} · 20 = 5',
   pom:[{t:'Četvrtina od 20: podijeli 20 na 4 jednaka dijela.'}]},
  {v:'kuka',n:'Baterija na 25 %',b:[
    {t:'Mobitel pokazuje 25 %. Znak % znači: od sto.'},
    {crt:{vrsta:'sto',p:25,blok:[5,5]}},
    {t:'Koliki je to dio pune baterije?'}],
   gumb:'Pokaži',o:[
    {m:'25 % = {25/100} = [[{1/4}]]'},
    {t:'25 kockica od 100. Skraćeno: četvrtina.'},
    {t:'Postotak je razlomak s nazivnikom 100.'}],
   chk:['F(50,100)==F(1,2)'],
   pom:[{t:'Posto znači „na sto”. 25 % je 25 od 100.'},{t:'Puna baterija je 100 %. Pola je 50 %, četvrtina 25 %.'}]},
  {v:'primjer',n:'Postotak kao razlomak',zad:'40 %',k:[
    {m:'40 % = {40/100}',z:'Posto znači „od sto”, pa je nazivnik 100.'},
    {m:'{40/100} = {40>2/100>5} = [[{2/5}]]',z:'40 i 100 dijele se s 20.'}],
   pom:[{t:'Broj ispred znaka % ide u brojnik, a 100 u nazivnik.'},{t:'Onda skratiš kao svaki drugi razlomak.'}]},
  {v:'primjer',n:'Postotni iznos',zad:'5 % od 300',rac:'{5/100} · 300',k:[
    {m:'5 % = {5/100}',z:'Postotak zapiši kao razlomak.'},
    {m:'{5/100} · 300',z:'Riječ od znači puta.'},
    {m:'{5/100>1} · {300>3/1} = [[15]]',z:'300 i 100 dijele se sa 100. Ostane 5 · 3.'}],
   chk:['300//100==3','5*3==15'],
   pom:[{t:'1 % od 300 je 3, jer 300 : 100 = 3.'},{t:'5 % je pet puta toliko: 5 · 3 = 15.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'20 % od 25',rac:'{20/100} · 25',k:[{m:'20 % = {20/100} = {1/5}'},{m:'{1/5} · 25 = 5'}]},
    {oz:'b',z:'30 % od 150',rac:'{30/100} · 150',k:[{m:'30 % = {30/100} = {3/10}'},{m:'{3/10} · 150 = 45'}]}],
   drugi:[
    {oz:'a',z:'50 % od 64',rac:'{50/100} · 64',k:[{m:'50 % = {50/100} = {1/2}'},{m:'{1/2} · 64 = 32'}]},
    {oz:'b',z:'10 % od 250',rac:'{10/100} · 250',k:[{m:'10 % = {10/100} = {1/10}'},{m:'{1/10} · 250 = 25'}]}],
   pom:[{t:'a) 20 % je {20/100}, skraćeno {1/5}. Petina od 25.'},{t:'b) 10 % od 150 je 15. Tri puta toliko je 30 %.'}],
   pom2:[{t:'a) 50 % je pola.'},{t:'b) 10 % je desetina: podijeli s 10.'}]},
  {v:'pravilo',n:'Postotak i postotni iznos',
   p:'Postotak je razlomak s nazivnikom 100. Postotni iznos dobiješ kad postotak pomnožiš osnovnom vrijednošću.',
   mini:'{5/100} · 300 = 15',
   zamka:'5 % nije 5. To je {5/100}. Bez nazivnika 100 rezultat je sto puta prevelik.',
   chk:['5*300==100*15'],
   pom:[{t:'Osnovna vrijednost je cijelo od kojeg računaš (300). Postotni iznos je dio koji dobiješ (15).'}]},
  {v:'pitanje',tip:'Zapiši kao razlomak',q:'75 %',op:[
    {t:'{3/4}',ok:1},
    {t:'{7/5}'},
    {t:'{1/75}'}],
   obj:'75 % je 75 od 100. Skraćeno s 25.',objm:'75 % = {75/100} = {3/4}',
   pom:[{t:'Posto znači od sto. Zapiši 75 od 100, pa skrati.'}]},
  {v:'pitanje',tip:'Napamet',q:'Koliko je 10 % od 80?',op:[
    {t:'8',ok:1},
    {t:'10'},
    {t:'70'}],
   obj:'10 % je desetina.',objm:'{10/100} · 80 = 8',
   pom:[{t:'Desetina od 80: podijeli s 10.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'20 % od 50 = 20 · 50 = 1000',op:[
    {t:'Zaboravljen je nazivnik 100. Točno je 10.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je 30.'}],
   obj:'20 % je {20/100}, a ne 20.',objm:'{20/100} · 50 = 10',
   pom:[{t:'Može li dio biti veći od cijelog? 20 % od 50 mora biti manje od 50.'}]}
 ]},

 {id:'Lp2',nm:'Popust i zadaci riječima',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Koliko je 50 % od 90?',op:[
    {t:'45',ok:1},
    {t:'50'},
    {t:'40'}],
   obj:'50 % je pola.',objm:'{50/100} · 90 = 45',
   pom:[{t:'Pola od 90.'}]},
  {v:'kuka',n:'Jakna na sniženju',b:[
    {t:'Jakna košta 250 €. Na njoj piše: sniženo 10 %.'},
    {t:'Koliko ćeš platiti?'}],
   gumb:'Pokaži',o:[
    {t:'Prvo popust u eurima:'},
    {m:'{10/100} · 250 = 25'},
    {t:'Onda ga oduzmi od cijene:'},
    {m:'250 − 25 = [[225]]'},
    {t:'Platiš 225 €. Popust je postotni iznos.'}],
   pom:[{t:'10 % je desetina. Desetina od 250 € je 25 €.'},{t:'Toliko se skida s cijene. Ostatak platiš.'}]},
  {v:'primjer',n:'Dva koraka',tz:1,zad:'Bicikl košta 320 €, a snižen je 15 %. Koliko košta nakon sniženja?',rac:'320 − {15/100} · 320',k:[
    {m:'{15/100} · 320 = {4800/100} = 48',z:'Popust: 15 % od 320.'},
    {m:'320 − 48 = [[272]]',z:'Nova cijena je stara cijena minus popust. Bicikl košta 272 €.'}],
   chk:['32+16==48','F(10,100)*320==32'],
   pom:[{t:'Zadatak s popustom ima dva pitanja: koliki je popust i koliko onda platiš.'},{t:'10 % od 320 je 32, a 5 % je pola toga: 16. Zajedno 48.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',tz:1,z:'Tenisice koštaju 85 €. Sniženje je 20 %. Koliko koštaju nakon sniženja?',rac:'85 − {20/100} · 85',k:[{m:'{20/100} · 85 = {1/5} · 85 = 17'},{m:'85 − 17 = 68'}]},
    {oz:'b',tz:1,z:'U razredu je 25 učenika. 20 % nosi naočale. Koliko učenika nosi naočale?',rac:'{20/100} · 25',k:[{m:'{20/100} · 25 = {1/5} · 25 = 5'}]}],
   drugi:[
    {oz:'a',tz:1,z:'Knjiga košta 30 €. Popust je 10 %. Koliko košta s popustom?',rac:'30 − {10/100} · 30',k:[{m:'{10/100} · 30 = 3'},{m:'30 − 3 = 27'}]},
    {oz:'b',tz:1,z:'Od 40 € džeparca 15 % ide u kasicu. Koliko je to eura?',rac:'{15/100} · 40',k:[{m:'{15/100} · 40 = {600/100} = 6'}]}],
   pom:[{t:'a) Dva koraka: popust (20 % od 85), pa cijena minus popust.'},{t:'b) Ovdje je samo jedan korak: 20 % od 25.'}],
   pom2:[{t:'a) 10 % od 30 je 3. Oduzmi od cijene.'},{t:'b) 10 % od 40 je 4, 5 % je 2. Zajedno 6.'}]},
  {v:'pravilo',n:'Zadaci s postotkom',
   p:'Nađi osnovnu vrijednost i postotak, pa izračunaj postotni iznos. Kod sniženja ga na kraju oduzmi od cijene.',
   mini:'250 − {10/100} · 250 = 250 − 25 = 225',
   zamka:'Popust nije nova cijena. 25 € je ono što se skida, a ne ono što platiš. Odgovor napiši rečenicom.',
   pom:[{t:'Pročitaj pitanje do kraja: traži li popust ili novu cijenu?'}]},
  {v:'pitanje',tip:'Što se traži?',q:'Majica košta 20 €, popust je 25 %. Koliko platiš?',op:[
    {t:'15 €',ok:1},
    {t:'5 €'},
    {t:'25 €'}],
   obj:'Popust je 5 €. Platiš 20 − 5.',objm:'20 − {25/100} · 20 = 20 − 5 = 15',
   pom:[{t:'25 % je četvrtina. Kolika je četvrtina od 20? To je popust, a ne cijena.'}]},
  {v:'pitanje',tip:'Napamet',q:'U razredu je 30 učenika, 50 % su djevojčice. Koliko je djevojčica?',op:[
    {t:'15',ok:1},
    {t:'50'},
    {t:'20'}],
   obj:'50 % je pola.',objm:'{50/100} · 30 = 15',
   pom:[{t:'Pola od 30.'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'Cijena je 200 €, popust 10 %. Netko kaže: nova cijena je 20 €.',op:[
    {t:'To je popust. Nova cijena je 180 €.',ok:1},
    {t:'Nema greške.'},
    {t:'Nova cijena je 190 €.'}],
   obj:'20 € se skida. Platiš 200 − 20.',objm:'200 − {10/100} · 200 = 200 − 20 = 180',
   pom:[{t:'Može li stvar od 200 € nakon popusta od 10 % koštati samo 20 €?'}]}
 ]}
]},

/* ================= 9. STUPČASTI DIJAGRAM ================= */
{id:'c9',nm:'Stupčasti dijagram',str:'126–131',boja:'neb',
 listic:{dat:'listici/dijagram.pdf',nm:'Listić za ispis'},
 lekcije:[

 {id:'Ls1',nm:'Frekvencija',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Skrati {6/24}',op:[
    {t:'{1/4}',ok:1},
    {t:'{1/6}'},
    {t:'{3/8}'}],
   obj:'6 i 24 dijele se sa 6.',objm:'{6/24} = {6>1/24>4} = {1/4}',
   pom:[{t:'Koliko puta 6 stane u 24?'}]},
  {v:'kuka',n:'Anketa u razredu',b:[
    {t:'24 učenika odgovorilo je koji im je ljubimac najdraži.'},
    {tab:{h:['Ljubimac','Broj glasova'],r:[['pas',10],['mačka',6],['ribica',5],['papiga',3]]}},
    {t:'Koliki dio razreda bira mačku?'}],
   gumb:'Pokaži',o:[
    {t:'Broj glasova zove se frekvencija. Mačka ima frekvenciju 6.'},
    {m:'{6/24} = [[{1/4}]]'},
    {t:'Dio od ukupnog zove se relativna frekvencija. Četvrtina razreda bira mačku.'}],
   chk:['10+6+5+3==24'],
   pom:[{t:'Frekvencija: koliko se puta nešto pojavilo. Samo prebrojiš.'},{t:'Relativna frekvencija: taj broj podijeljen ukupnim brojem. To je razlomak.'}]},
  {v:'primjer',n:'Relativna frekvencija',tz:1,zad:'Kolika je relativna frekvencija odgovora „pas” (10 glasova od 24)?',rac:'{10/24}',k:[
    {m:'{10/24}',z:'Frekvencija gore, ukupan broj dolje.'},
    {m:'{10/24} = {10>5/24>12} = [[{5/12}]]',z:'10 i 24 dijele se s 2.'}],
   pom:[{t:'Gore ide ono što brojiš (pas: 10), dolje svi (24).'},{t:'Razlomak kaže koliki je to dio svih odgovora.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',tz:1,z:'Od 7 učenika njih 6 voli sladoled. Kolika je relativna frekvencija?',rac:'{6/7}',k:[{m:'{6/7}!'}]},
    {oz:'b',tz:1,z:'Od 30 učenika 12 dolazi autobusom. Kolika je relativna frekvencija?',rac:'{12/30}',k:[{m:'{12/30} = {12>2/30>5} = {2/5}'}]}],
   drugi:[
    {oz:'a',tz:1,z:'Od 20 glasova 5 je za plavu boju. Kolika je relativna frekvencija?',rac:'{5/20}',k:[{m:'{5/20} = {5>1/20>4} = {1/4}'}]},
    {oz:'b',tz:1,z:'Frekvencije su 8, 5 i 3. Kolika je relativna frekvencija prvog podatka?',rac:'{8/16}',k:[{m:'8 + 5 + 3 = 16'},{m:'{8/16} = {8>1/16>2} = {1/2}'}]}],
   pom:[{t:'a) 6 od 7: frekvencija gore, ukupno dolje. Može li se skratiti?'},{t:'b) 12 od 30. Skrati sa 6.'}],
   pom2:[{t:'a) 5 od 20, pa skrati.'},{t:'b) Prvo zbroji sve frekvencije: to je ukupan broj.'}]},
  {v:'pravilo',n:'Frekvencija i relativna frekvencija',
   p:'Frekvencija je broj pojavljivanja podatka. Relativna frekvencija je frekvencija podijeljena ukupnim brojem podataka.',
   mini:'{6/24} = {1/4}',
   zamka:'Dolje ne ide frekvencija drugog podatka, nego zbroj svih frekvencija.',
   chk:['F(10,24)+F(6,24)+F(5,24)+F(3,24)==1'],
   pom:[{t:'Relativna frekvencija uvijek je između 0 i 1. Sve zajedno daju točno 1.'}]},
  {v:'pitanje',tip:'Očitaj',pr:[{tab:{h:['Ljubimac','Broj glasova'],r:[['pas',10],['mačka',6],['ribica',5],['papiga',3]]}}],q:'Kolika je frekvencija odgovora „ribica”?',op:[
    {t:'5',ok:1},
    {t:'24'},
    {t:'{5/24}'}],
   obj:'Frekvencija je broj glasova. Samo ga pročitaš iz tablice.',
   pom:[{t:'Nađi redak „ribica” i pročitaj broj pokraj.'}]},
  {v:'pitanje',tip:'Izračunaj',q:'Frekvencije su 4, 6 i 10. Kolika je relativna frekvencija podatka s frekvencijom 4?',op:[
    {t:'{1/5}',ok:1},
    {t:'{4/6}'},
    {t:'{4/10}'}],
   obj:'Ukupno je 4 + 6 + 10 = 20 podataka.',objm:'{4/20} = {1/5}',
   chk:['4+6+10==20'],
   pom:[{t:'Što ide u nazivnik: jedan od brojeva ili njihov zbroj?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'Od 12 učenika troje ima psa. Relativna frekvencija je {3/9}.',op:[
    {t:'Dolje ide ukupan broj: {3/12}, a to je {1/4}.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {12/3}.'}],
   obj:'U nazivniku su svi učenici, a ne samo oni ostali.',objm:'{3/12} = {1/4}',
   pom:[{t:'Koliko je učenika ukupno? Taj broj ide dolje.'}]}
 ]},

 {id:'Ls2',nm:'Stupčasti dijagram',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Od 10 glasova 4 su za nogomet. Kolika je relativna frekvencija?',op:[
    {t:'{2/5}',ok:1},
    {t:'{4/6}'},
    {t:'{1/4}'}],
   obj:'4 od 10, skraćeno s 2.',objm:'{4/10} = {2/5}',
   pom:[{t:'Frekvencija gore, ukupno dolje. Pa skrati.'}]},
  {v:'kuka',n:'Tablica u stupcima',b:[
    {t:'Ista anketa o ljubimcima, ali nacrtana.'},
    {crt:{vrsta:'stupci',c:['pas','mačka','ribica','papiga'],f:[10,6,5,3]}},
    {t:'Što govori visina stupca?'}],
   gumb:'Pokaži',o:[
    {t:'Visina stupca je frekvencija. Stupac „pas” seže do 10.'},
    {t:'Svi su stupci jednako široki. Razlikuju se samo po visini.'},
    {t:'Najviši stupac je najčešći odgovor.'}],
   pom:[{t:'S vrha stupca pogledaj ulijevo, na brojeve uz os. Taj broj je frekvencija.'}]},
  {v:'primjer',n:'Od dijagrama do razlomka',tz:1,pr:[{crt:{vrsta:'stupci',c:['pas','mačka','ribica','papiga'],f:[10,6,5,3]}}],zad:'Kolika je relativna frekvencija odgovora „ribica”?',rac:'{5/24}',k:[
    {m:'10 + 6 + 5 + 3 = 24',z:'Ukupan broj je zbroj visina svih stupaca.'},
    {m:'[[{5/24}]]',z:'Stupac „ribica” visok je 5. To je frekvencija, a 24 je ukupan broj.'}],
   pom:[{t:'Dijagram i tablica govore isto. Visine stupaca su brojevi iz tablice.'},{t:'Prvo pročitaj sve visine i zapiši ih. Onda računaj kao s tablicom.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',tz:1,crtaj:1,z:'Nacrtaj stupčasti dijagram: nogomet 8, košarka 5, rukomet 3, plivanje 6.',k:[{crt:{vrsta:'stupci',c:['nogomet','košarka','rukomet','plivanje'],f:[8,5,3,6]},z:'Stupci su jednako široki, a visoki 8, 5, 3 i 6.'}]},
    {oz:'b',tz:1,z:'Koliko je više glasova za nogomet nego za rukomet?',rac:'8 − 3',k:[{m:'8 − 3 = 5'}]}],
   drugi:[
    {oz:'a',tz:1,crtaj:1,z:'Nacrtaj stupčasti dijagram: čokolada 9, vanilija 6, jagoda 7, limun 3.',k:[{crt:{vrsta:'stupci',c:['čokolada','vanilija','jagoda','limun'],f:[9,6,7,3]},z:'Visine su 9, 6, 7 i 3.'}]},
    {oz:'b',tz:1,z:'Kolika je relativna frekvencija okusa vanilija?',rac:'{6/25}',k:[{m:'9 + 6 + 7 + 3 = 25'},{m:'{6/25}'}]}],
   pom:[{t:'a) Dolje napiši sportove, lijevo brojeve od 0 do 8. Svaki stupac nacrtaj do svog broja.'},{t:'b) Razlika je oduzimanje dviju visina.'}],
   pom2:[{t:'a) Najviši stupac je 9, pa brojevi lijevo moraju ići barem do 9.'},{t:'b) Vanilija ima 6 glasova. Ukupno ih je 25.'}]},
  {v:'pravilo',n:'Stupčasti dijagram',
   p:'Stupčasti dijagram čine pravokutnici jednakih širina. Visina stupca jednaka je frekvenciji podatka.',
   mini:'10 + 6 + 5 + 3 = 24',
   zamka:'Ne gledaj širinu ni redoslijed stupaca. Važna je samo visina, očitana na brojevima s lijeve strane.',
   pom:[{t:'Dijagram je slika tablice. Što je stupac viši, to se podatak češće pojavio.'}]},
  {v:'pitanje',tip:'Očitaj',pr:[{crt:{vrsta:'stupci',c:['nogomet','košarka','rukomet','plivanje'],f:[8,5,3,6]}}],q:'Koji je sport najčešći odgovor?',op:[
    {t:'nogomet',ok:1},
    {t:'plivanje'},
    {t:'košarka'}],
   obj:'Najviši stupac ima najveću frekvenciju: nogomet, 8.',
   chk:['max(8,5,3,6)==8'],
   pom:[{t:'Koji stupac seže najviše?'}]},
  {v:'pitanje',tip:'Izračunaj',pr:[{crt:{vrsta:'stupci',c:['nogomet','košarka','rukomet','plivanje'],f:[8,5,3,6]}}],q:'Koliko je ukupno odgovora?',op:[
    {t:'22',ok:1},
    {t:'8'},
    {t:'4'}],
   obj:'Zbroji visine svih stupaca.',objm:'8 + 5 + 3 + 6 = 22',
   pom:[{t:'Pročitaj visinu svakog stupca, pa zbroji.'}]},
  {v:'pitanje',tip:'Poveži',pr:[{crt:{vrsta:'stupci',c:['nogomet','košarka','rukomet','plivanje'],f:[8,5,3,6]}}],q:'Kolika je relativna frekvencija odgovora „rukomet”?',op:[
    {t:'{3/22}',ok:1},
    {t:'{3/8}'},
    {t:'{3/19}'}],
   obj:'Rukomet ima 3 glasa od ukupno 22.',objm:'8 + 5 + 3 + 6 = 22',
   pom:[{t:'Gore visina stupca „rukomet”, dolje zbroj svih visina.'}]}
 ]}
]},

/* ================= 10. PRIPREMA ZA ISPIT ================= */
{id:'c10',nm:'Priprema za ispit',str:'132–147',boja:'men',
 listic:{dat:'listici/redoslijed-racunanja.pdf',nm:'Listić za ispis'},
 ispiti:[{dat:'listici/probni-ispit-a.pdf',nm:'Probni ispit A'},{dat:'listici/probni-ispit-b.pdf',nm:'Probni ispit B'}],
 video:{yt:'nNM0HAdZt4I',nm:'Toni Milun: Više računskih operacija',traje:'15 min'},
 lekcije:[
 {id:'Lq1',nm:'Redoslijed računanja',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'{1/8} : {3/4}',op:[
    {t:'{1/6}',ok:1},
    {t:'{3/32}'},
    {t:'6'}],
   obj:'Prvi prepiši, drugi okreni.',objm:'{1/8} : {3/4} = {1/8} · {4/3} = {4/24} = {1/6}',
   pom:[{t:'Okreni {3/4}, pa krati 4 i 8.'}]},
  {v:'kuka',n:'Tko ide prvi?',b:[
    {t:'Prvo čarape, pa tenisice. Obrnuto ne ide. I račun ima svoj red.'},
    {m:'{2/3} − {1/8} : {3/4}'},
    {t:'Što se ovdje računa prvo: oduzimanje ili dijeljenje?'}],
   gumb:'Pokaži',o:[
    {t:'Dijeljenje. Množenje i dijeljenje imaju prednost pred zbrajanjem i oduzimanjem.'},
    {m:'{2/3} − {1/8} : {3/4} = {2/3} − {1/8} · {4/3} = {2/3} − {1/6} = {3/6} = [[{1/2}]]'}],
   pom:[{t:'Redoslijed: zagrade, kvadriranje, množenje i dijeljenje, pa tek zbrajanje i oduzimanje.'},{t:'Zato ovdje prvo računaš {1/8} : {3/4}.'}]},
  {v:'primjer',n:'Sa zagradom',zad:'({1/2} + {1/4}) · {2/3}',k:[
    {m:'{1/2} + {1/4} = {2/4} + {1/4} = {3/4}',z:'Zagrada ide prva.'},
    {m:'{3/4} · {2/3} = {3>1/4>2} · {2>1/3>1} = [[{1/2}]]',z:'Tek sad množenje. 3 s 3, 2 s 4.'}],
   chk:['F(1,2)+F(1,4)*F(2,3)!=(F(1,2)+F(1,4))*F(2,3)'],
   pom:[{t:'Zagrada kaže: ovo izračunaj prije svega ostalog.'},{t:'Bez zagrade bi prvo išlo {1/4} · {2/3}, i rezultat bi bio drukčiji.'}]},
  {v:'primjer',n:'S kvadratom',zad:'({1/2})² + {3/4}',k:[
    {m:'({1/2})² = {1/4}',z:'Kvadriranje ide prije zbrajanja.'},
    {m:'{1/4} + {3/4} = {4/4} = [[1]]',z:'Sad zbroji.'}],
   pom:[{t:'Kvadrat je odmah iza zagrada, prije množenja i dijeljenja.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{2/7} + {2/3} : {7/6}',k:[{m:'{2/3} : {7/6} = {2/3} · {6/7} = {12/21} = {4/7}'},{m:'{2/7} + {4/7} = {6/7}!'}]},
    {oz:'b',z:'({3/4} − {1/2}) · 8',k:[{m:'{3/4} − {1/2} = {3/4} − {2/4} = {1/4}'},{m:'{1/4} · 8 = 2'}]}],
   drugi:[
    {oz:'a',z:'{1/2} + {1/3} · {3/4}',k:[{m:'{1/3} · {3/4} = {3/12} = {1/4}'},{m:'{1/2} + {1/4} = {2/4} + {1/4} = {3/4}'}]},
    {oz:'b',z:'({2/3})² : {4/9}',k:[{m:'({2/3})² = {4/9}'},{m:'{4/9} : {4/9} = 1'}]}],
   pom:[{t:'a) Prvo dijeljenje {2/3} : {7/6}. Tek onda pribroji {2/7}.'},{t:'b) Prvo zagrada, onda puta 8.'}],
   pom2:[{t:'a) Prvo množenje {1/3} · {3/4}.'},{t:'b) Prvo kvadrat, onda dijeljenje.'}]},
  {v:'pravilo',n:'Redoslijed računanja',
   p:'Prvo zagrade, zatim kvadriranje, onda množenje i dijeljenje, na kraju zbrajanje i oduzimanje. Radnje iste razine računaj slijeva nadesno.',
   mini:'{2/3} − {1/8} : {3/4} = {2/3} − {1/6} = {1/2}',
   zamka:'Množenje i dijeljenje idu prije zbrajanja i oduzimanja. U {1/2} + {1/2} · 4 prvo ide množenje: rezultat je {2 1/2}, a ne 4.',
   chk:['F(1,2)+F(1,2)*4==2+F(1,2)','(F(1,2)+F(1,2))*4==4'],
   pom:[{t:'Jače radnje idu prve: kvadrat je jači od množenja, množenje od zbrajanja.'},{t:'Zagrada je najjača: ona mijenja red.'}]},
  {v:'pitanje',tip:'Što je prvo?',q:'{3/4} + {1/2} · {2/5}',op:[
    {t:'Množenje {1/2} · {2/5}',ok:1},
    {t:'Zbrajanje {3/4} + {1/2}'},
    {t:'Svejedno je'}],
   obj:'Množenje ima prednost pred zbrajanjem.',objm:'{3/4} + {1/2} · {2/5} = {3/4} + {1/5} = {19/20}',
   chk:['(F(3,4)+F(1,2))*F(2,5)!=F(19,20)'],
   pom:[{t:'Koja je radnja jača: zbrajanje ili množenje?'}]},
  {v:'pitanje',tip:'Što je prvo?',q:'({5/6} − {1/3}) : {1/2}',op:[
    {t:'Oduzimanje u zagradi',ok:1},
    {t:'Dijeljenje {1/3} : {1/2}'},
    {t:'Okretanje {1/2}'}],
   obj:'Zagrada ide prije svega.',objm:'({5/6} − {1/3}) : {1/2} = {1/2} : {1/2} = 1',
   pom:[{t:'Što uvijek ide prvo, bez obzira na radnju?'}]},
  {v:'pitanje',tip:'Nađi grešku',q:'{1/2} + {1/2} · 6 = 1 · 6 = 6',op:[
    {t:'Prvo ide množenje. Točno je {3 1/2}.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je 3.'}],
   obj:'{1/2} · 6 = 3, pa tek onda {1/2} + 3.',objm:'{1/2} + {1/2} · 6 = {1/2} + 3 = {3 1/2}',
   pom:[{t:'Netko je prvo zbrojio, pa množio. Smije li se tako?'}]}
 ]}
]}
]};
