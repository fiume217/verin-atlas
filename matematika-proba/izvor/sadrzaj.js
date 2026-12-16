/* Tajna razlomaka, proba 2.0: sadržaj (kartice).
   Zapis matematike u tekstu:
     {2/5}        razlomak            {2 1/4}      mješoviti broj
     {4 · 3/1 · 4} račun u brojniku i nazivniku
     {5>1/6}      kraćenje: 5 je prekrižen, novi broj je 1
     [[ ... ]]    označeno markerom   {6/7}!       skriveni 6/7 koji se skuplja
   Polja m i objm su red računa: provjera.py računa obje strane svakog znaka = i traži da budu jednake.
   Polje chk je dodatna tvrdnja za tekst (Python, F = Fraction). */
var SADRZAJ={
verzija:'Proba 2.0, 16. 12. 2026.',
cjeline:[

{id:'c1',nm:'Zbrajanje i oduzimanje',str:'84–99',boja:'nar',lekcije:[
 {id:'Pz',nm:'Ulazna provjera',vrsta:'provjera',opis:'3 pitanja',kartice:[
  {v:'tekst',n:'Zbrajanje već znaš',b:[
    {t:'Tri brza pitanja i množenje se otključava.'},
    {t:'Ništa ne upisuješ. Samo dodirni odgovor.'}]},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'{3/4} + {1/6}',op:[
    {t:'Zajednički nazivnik: 12',ok:1},
    {t:'Zbrojim gore i dolje: {4/10}'},
    {t:'Pomnožim brojnike: 3 · 1'}],
   obj:'Različiti nazivnici? Prvo zajednički.',objm:'{3/4} + {1/6} = {9/12} + {2/12} = {11/12}',
   chk:['F(3,4)+F(1,6)==F(9,12)+F(2,12)==F(11,12)','F(3,4)+F(1,6)!=F(4,10)']},
  {v:'pitanje',tip:'Nađi grešku',q:'{2/5} + {1/5} = {3/10}',op:[
    {t:'Nazivnici se ne zbrajaju. Točno je {3/5}.',ok:1},
    {t:'Nema greške.'},
    {t:'Rezultat treba skratiti na {1/3}.'}],
   obj:'Jednaki nazivnici: zbrojiš brojnike, nazivnik prepišeš.',objm:'{2/5} + {1/5} = {3/5}',
   chk:['F(2,5)+F(1,5)==F(3,5)','F(2,5)+F(1,5)!=F(3,10)','F(3,5)!=F(1,3)']},
  {v:'pitanje',tip:'Gotovo ili nije?',q:'Rezultat je {6/8}. Je li to kraj?',op:[
    {t:'Nije. Skratim s 2: {3/4}',ok:1},
    {t:'Da, gotovo.'},
    {t:'Nije. Skratim s 2: {3/8}'}],
   obj:'Rezultat se uvijek krati do kraja. 6 i 8 dijele se s 2.',objm:'{6/8} = {3/4}',
   chk:['F(6,8)==F(3,4)','F(6,8)!=F(3,8)']}
 ]}
]},

{id:'c2',nm:'Množenje',str:'100–106',boja:'roz',
 listic:{dat:'listici/mnozenje.pdf',nm:'Listić za ispis'},
 video:{yt:'js4hlypLtFc',nm:'Toni Milun: Množenje razlomaka',traje:'12 min'},
 lekcije:[

 {id:'Lm1',nm:'Puta razlomak',kartice:[
  {v:'kuka',n:'Tri dana, ista serija',b:[
    {t:'Svaki dan pogledaš {2/5} epizode.'},
    {crt:{vrsta:'epizode',n:2,d:5,k:3}},
    {t:'Koliko je to nakon 3 dana?'}],
   gumb:'Pokaži',o:[
    {m:'{2/5} + {2/5} + {2/5} = {6/5}'},
    {m:'3 · {2/5} = {6/5} = [[{1 1/5}]]'},
    {crt:{vrsta:'zbroj',n:6,d:5}},
    {t:'Cijela epizoda i još petina. Množenje je kraće zbrajanje.'}]},
  {v:'primjer',n:'Broj puta razlomak',zad:'4 · {3/4}',k:[
    {m:'4 = {4/1}',z:'Svaki prirodni broj možeš zapisati s nazivnikom 1.'},
    {m:'{4/1} · {3/4} = {4 · 3/1 · 4} = {12/4}',z:'Brojnik puta brojnik, nazivnik puta nazivnik.'},
    {m:'{12/4} = [[3]]',z:'Skrati do kraja: 12 : 4 = 3.'}]},
  {v:'kuka',n:'Dio od dijela',b:[
    {t:'Ostalo je {4/5} čokolade. Pojedeš {2/3} od toga.'},
    {crt:{vrsta:'cokolada',r:3,s:5,stupci:4,redovi:0}},
    {t:'Koliki je to dio cijele čokolade?'}],
   gumb:'Pokaži',o:[
    {crt:{vrsta:'cokolada',r:3,s:5,stupci:4,redovi:2}},
    {t:'8 kockica od 15.'},
    {m:'{2/3} · {4/5} = {2 · 4/3 · 5} = [[{8/15}]]'},
    {t:'Riječ <b>od</b> znači <b>puta</b>. Gore 2 · 4 kockice, dolje 3 · 5.'}]},
  {v:'primjer',n:'Razlomak puta razlomak',zad:'{2/3} · {5/7}',k:[
    {m:'{2/3} · {5/7} = {2 · 5/3 · 7}',z:'Brojnik puta brojnik, nazivnik puta nazivnik.'},
    {m:'{2 · 5/3 · 7} = [[{10/21}]]',z:'10 i 21 ne mogu se skratiti. Gotovo.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'3 · {2/7}',k:[{m:'3 = {3/1}'},{m:'{3/1} · {2/7} = {6/7}!'}]},
    {oz:'b',z:'{3/4} · {5/8}',k:[{m:'{3/4} · {5/8} = {3 · 5/4 · 8} = {15/32}'}]}],
   drugi:[
    {oz:'a',z:'5 · {2/9}',k:[{m:'5 = {5/1}'},{m:'{5/1} · {2/9} = {10/9} = {1 1/9}'}]},
    {oz:'b',z:'{2/5} · {3/7}',k:[{m:'{2/5} · {3/7} = {2 · 3/5 · 7} = {6/35}'}]}]},
  {v:'pravilo',n:'Množenje razlomaka',
   p:'Brojnik puta brojnik, nazivnik puta nazivnik. Prirodni broj prvo zapiši s nazivnikom 1.',
   mini:'{2/3} · {5/7} = {10/21}',
   zamka:'3 · {1/2} nije {3 1/2}. Prvo su tri polovice, {3/2}. Drugo su tri cijela i pol.',
   chk:['3*F(1,2)==F(3,2)','3*F(1,2)!=3+F(1,2)']},
  {v:'pitanje',tip:'Što to znači?',q:'4 · {2/9}',op:[
    {t:'{2/9} + {2/9} + {2/9} + {2/9}',ok:1},
    {t:'4 + {2/9}'},
    {t:'{8/36}'}],
   obj:'Četiri puta po {2/9}. Nazivnik se ne množi s 4, jer je 4 = {4/1}.',objm:'4 · {2/9} = {4/1} · {2/9} = {8/9}',
   chk:['4*F(2,9)==F(2,9)+F(2,9)+F(2,9)+F(2,9)==F(8,9)','4*F(2,9)!=4+F(2,9)','4*F(2,9)!=F(8,36)']},
  {v:'pitanje',tip:'Nađi grešku',q:'{2/3} · {4/5} = {6/8}',op:[
    {t:'Zbrojeno je umjesto pomnoženo. Točno je {8/15}.',ok:1},
    {t:'Nema greške.'},
    {t:'Prvo treba zajednički nazivnik.'}],
   obj:'Kod množenja ne treba zajednički nazivnik. Gore 2 · 4, dolje 3 · 5.',objm:'{2/3} · {4/5} = {8/15}',
   chk:['F(2,3)*F(4,5)==F(8,15)','F(2,3)*F(4,5)!=F(6,8)','F(2+4,3+5)==F(6,8)']},
  {v:'pitanje',tip:'Bez računanja',q:'Je li {1/2} · {3/4} veće ili manje od {3/4}?',op:[
    {t:'Manje. Uzimaš samo pola od {3/4}.',ok:1},
    {t:'Veće. Množenje uvijek povećava.'},
    {t:'Jednako.'}],
   obj:'Puta broj manji od 1 znači uzeti dio. A {3/8} je manje od {3/4}.',objm:'{1/2} · {3/4} = {3/8}',
   chk:['F(1,2)*F(3,4)==F(3,8)','F(3,8)<F(3,4)']}
 ]},

 {id:'Lm2',nm:'Krati prije množenja',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'3 · {2/5}',op:[
    {t:'{6/5}',ok:1},
    {t:'{6/15}'},
    {t:'{3 2/5}'}],
   obj:'3 = {3/1}. Gore 3 · 2 = 6, dolje 1 · 5 = 5.',objm:'3 · {2/5} = {6/5} = {1 1/5}',
   chk:['3*F(2,5)==F(6,5)==1+F(1,5)','F(6,5)!=F(6,15)','F(6,5)!=3+F(2,5)']},
  {v:'kuka',n:'Duži i kraći put',b:[
    {t:'Koliko je {14/15} · {25/21}? Možeš odmah množiti:'},
    {m:'{14/15} · {25/21} = {14 · 25/15 · 21} = {350/315}'},
    {t:'I sad to još treba skratiti. Može li lakše?'}],
   gumb:'Pokaži kraći put',o:[
    {t:'Skrati prije množenja: 14 i 21 sa 7, 25 i 15 s 5.'},
    {m:'{14>2/15>3} · {25>5/21>3} = {2/3} · {5/3} = {10/9} = [[{1 1/9}]]'},
    {t:'Isti rezultat, a brojevi cijelo vrijeme mali.'}],
   chk:['F(350,315)==F(10,9)','14%7==0 and 21%7==0 and 25%5==0 and 15%5==0']},
  {v:'primjer',n:'Krati unakrsno',zad:'{5/6} · {7/10}',k:[
    {m:'{5/6} · {7/10}',z:'Traži par: jedan broj gore, jedan dolje, a oba se dijele istim brojem. Ovdje su to 5 i 10.'},
    {m:'{5>1/6} · {7/10>2}',z:'5 : 5 = 1 i 10 : 5 = 2. Stari broj prekriži, novi napiši pokraj.'},
    {m:'{1/6} · {7/2} = [[{7/12}]]',z:'Brojevi su mali, a rezultat je odmah skraćen.'}]},
  {v:'primjer',n:'Vrijedi i za tri razlomka',zad:'{2/3} · {3/4} · {4/5}',k:[
    {m:'{2/3>1} · {3>1/4>1} · {4>1/5}',z:'Svaki brojnik smiješ kratiti s bilo kojim nazivnikom: 3 s 3, 4 s 4.'},
    {m:'{2/1} · {1/1} · {1/5} = [[{2/5}]]',z:'Što se pokrati, postane 1.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{9/14} · {4/3}',k:[{m:'{9>3/14>7} · {4>2/3>1}'},{m:'{3/7} · {2/1} = {6/7}!'}]},
    {oz:'b',z:'{8/9} · {3/4}',k:[{m:'{8>2/9>3} · {3>1/4>1}'},{m:'{2/3} · {1/1} = {2/3}'}]}],
   drugi:[
    {oz:'a',z:'{4/15} · {5/8}',k:[{m:'{4>1/15>3} · {5>1/8>2}'},{m:'{1/3} · {1/2} = {1/6}'}]},
    {oz:'b',z:'{7/12} · {9/14}',k:[{m:'{7>1/12>4} · {9>3/14>2}'},{m:'{1/4} · {3/2} = {3/8}'}]}]},
  {v:'pravilo',n:'Krati prije množenja',
   p:'Prije množenja krati: bilo koji brojnik s bilo kojim nazivnikom. Tek onda množi.',
   mini:'{5>1/6} · {7/10>2} = {7/12}',
   zamka:'Krati se samo gore s dolje. Dva brojnika međusobno nikad. I samo kod množenja, ne kod zbrajanja.'},
  {v:'pitanje',tip:'Što se krati?',q:'{3/8} · {4/9}',op:[
    {t:'3 s 9 i 4 s 8',ok:1},
    {t:'3 s 4 i 8 s 9'},
    {t:'Ništa'}],
   obj:'Brojnik s nazivnikom: 3 i 9 dijele se s 3, 4 i 8 s 4.',objm:'{3>1/8>2} · {4>1/9>3} = {1/2} · {1/3} = {1/6}',
   chk:['F(3,8)*F(4,9)==F(1,2)*F(1,3)==F(1,6)']},
  {v:'pitanje',tip:'Nađi grešku',q:'U {4/9} · {2/3} netko je skratio 4 i 2 i dobio {2/9} · {1/3}.',op:[
    {t:'4 i 2 su oba brojnici. To se ne krati.',ok:1},
    {t:'Nema greške.'},
    {t:'Trebalo je skratiti 9 i 3.'}],
   obj:'Krati se samo brojnik s nazivnikom. Ovdje nema para, pa odmah množiš.',objm:'{4/9} · {2/3} = {8/27}',
   chk:['F(4,9)*F(2,3)==F(8,27)','F(4,9)*F(2,3)!=F(2,9)*F(1,3)']},
  {v:'pitanje',tip:'Zašto?',q:'Zašto kratiti prije množenja?',op:[
    {t:'Brojevi ostanu mali i rezultat je odmah skraćen.',ok:1},
    {t:'Jer se inače dobije drugi rezultat.'},
    {t:'Da nazivnici postanu jednaki.'}],
   obj:'Rezultat je isti i jednim i drugim putem. S malim brojevima manje griješiš i ne zaboraviš skratiti na kraju.',
   chk:['F(5,6)*F(7,10)==F(1,6)*F(7,2)']}
 ]},

 {id:'Lm3',nm:'Mješoviti brojevi',kartice:[
  {v:'pitanje',pon:1,tip:'Sjećaš se?',q:'Što kratiš u {5/6} · {3/10}?',op:[
    {t:'5 s 10 i 3 sa 6',ok:1},
    {t:'5 s 3 i 6 s 10'},
    {t:'Ništa'}],
   obj:'Brojnik s nazivnikom: 5 i 10 dijele se s 5, 3 i 6 s 3.',objm:'{5>1/6>2} · {3>1/10>2} = {1/2} · {1/2} = {1/4}',
   chk:['F(5,6)*F(3,10)==F(1,2)*F(1,2)==F(1,4)']},
  {v:'kuka',n:'Dvije ekipe, ista narudžba',b:[
    {t:'Jednoj ekipi treba {2 1/4} pizze. Stižu dvije ekipe.'},
    {crt:{vrsta:'pizze',cijele:2,n:1,d:4,grupe:1}},
    {t:'Netko kaže: 2 · 2 = 4, četvrtina ostane, dakle {4 1/4}. Je li to točno?'}],
   gumb:'Pokaži',o:[
    {crt:{vrsta:'pizze',cijele:2,n:1,d:4,grupe:2}},
    {t:'Nije. Udvostruči se i četvrtina: 4 cijele i {2/4}.'},
    {m:'{2 1/4} · 2 = {9/4} · 2 = {18/4} = [[{4 1/2}]]'},
    {t:'Zato mješoviti broj prvo pretvori u jedan razlomak.'}],
   chk:['(2+F(1,4))*2!=4+F(1,4)','4+F(2,4)==4+F(1,2)']},
  {v:'primjer',n:'Prvo pretvori',zad:'{2 1/4} · {2 1/3}',k:[
    {m:'{2 1/4} = {9/4}',z:'2 · 4 + 1 = 9 četvrtina.'},
    {m:'{2 1/3} = {7/3}',z:'2 · 3 + 1 = 7 trećina.'},
    {m:'{9>3/4} · {7/3>1}',z:'9 i 3 dijele se s 3.'},
    {m:'{3/4} · {7/1} = {21/4} = [[{5 1/4}]]',z:'21 : 4 = 5 i ostatak 1.'}]},
  {v:'primjer',n:'Mješoviti puta prirodni',zad:'{3 2/3} · 12',k:[
    {m:'{3 2/3} = {11/3}',z:'3 · 3 + 2 = 11 trećina. A 12 je {12/1}.'},
    {m:'{11/3>1} · {12>4/1}',z:'12 i 3 dijele se s 3.'},
    {m:'{11/1} · {4/1} = [[44]]',z:'Nazivnik je 1, pa je rezultat prirodni broj.'}]},
  {v:'ti',n:'Sad ti',zad:[
    {oz:'a',z:'{1 1/5} · {5/7}',k:[{m:'{1 1/5} = {6/5}'},{m:'{6/5>1} · {5>1/7} = {6/7}!'}]},
    {oz:'b',z:'{1 1/2} · {2 2/3}',k:[{m:'{1 1/2} = {3/2}'},{m:'{2 2/3} = {8/3}'},{m:'{3>1/2>1} · {8>4/3>1}'},{m:'{1/1} · {4/1} = 4'}]}],
   drugi:[
    {oz:'a',z:'{2 1/2} · {1 1/5}',k:[{m:'{2 1/2} = {5/2}'},{m:'{1 1/5} = {6/5}'},{m:'{5>1/2>1} · {6>3/5>1}'},{m:'{1/1} · {3/1} = 3'}]},
    {oz:'b',z:'{1 3/4} · 2',k:[{m:'{1 3/4} = {7/4}'},{m:'{7/4>2} · {2>1/1}'},{m:'{7/2} · {1/1} = {7/2} = {3 1/2}'}]}]},
  {v:'pravilo',n:'Mješoviti brojevi',
   p:'Mješoviti broj prvo pretvori u nepravi razlomak. Tek onda krati i množi.',
   mini:'{2 1/4} · {2 1/3} = {9/4} · {7/3} = {21/4} = {5 1/4}',
   zamka:'Ne množi posebno cijele, posebno razlomke. {2 1/4} · 2 nije {4 1/4}, nego {4 1/2}.',
   chk:['(2+F(1,4))*2==4+F(1,2)','(2+F(1,4))*2!=4+F(1,4)']},
  {v:'pitanje',tip:'Koji je prvi korak?',q:'{3 1/2} · {1 1/7}',op:[
    {t:'Pretvorim oba: {7/2} · {8/7}',ok:1},
    {t:'Pomnožim cijele: 3 · 1'},
    {t:'Zajednički nazivnik: 14'}],
   obj:'Prvo u neprave razlomke. Onda kratiš 7 sa 7, pa 8 s 2.',objm:'{7>1/2>1} · {8>4/7>1} = 4',
   chk:['(3+F(1,2))*(1+F(1,7))==F(7,2)*F(8,7)==4']},
  {v:'pitanje',tip:'Pretvori',q:'{2 3/4} kao nepravi razlomak',op:[
    {t:'{11/4}',ok:1},
    {t:'{5/4}'},
    {t:'{10/4}'},
    {t:'{23/4}'}],
   obj:'Cijeli puta nazivnik plus brojnik: 2 · 4 + 3 = 11. Nazivnik ostaje 4.',objm:'{2 3/4} = {11/4}',
   chk:['2+F(3,4)==F(11,4)','2*4+3==11']},
  {v:'pitanje',tip:'Nađi grešku',q:'{1 1/2} · 4 = {4 1/2}',op:[
    {t:'Pomnožen je samo cijeli dio. Točno je {3/2} · 4 = 6.',ok:1},
    {t:'Nema greške.'},
    {t:'Točno je {5 1/2}.'}],
   obj:'Prvo pretvori: {1 1/2} = {3/2}.',objm:'{3/2} · 4 = {12/2} = 6',
   chk:['(1+F(1,2))*4==F(3,2)*4==F(12,2)==6','(1+F(1,2))*4!=4+F(1,2)']}
 ]}
]},

{id:'c3',nm:'Kvadrati',str:'107–108',boja:'lil',uskoro:1},
{id:'c4',nm:'Recipročni brojevi',str:'109–110',boja:'neb',uskoro:1},
{id:'c5',nm:'Dijeljenje',str:'111–117',boja:'men',uskoro:1},
{id:'c6',nm:'Dvojni razlomci',str:'118–119',boja:'nar',uskoro:1},
{id:'c7',nm:'Algebarski izrazi',str:'120–122',boja:'roz',uskoro:1},
{id:'c8',nm:'Postotak',str:'123–125',boja:'lil',uskoro:1},
{id:'c9',nm:'Stupčasti dijagram',str:'126–131',boja:'neb',uskoro:1},
{id:'c10',nm:'Priprema za ispit',str:'132–147',boja:'men',uskoro:1,finale:1}
]};
