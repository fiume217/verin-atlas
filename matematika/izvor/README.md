# 6/7 razlomci – izvor (Tajna razlomaka, verzija 2)

Učilica za matematiku, 6. razred: računanje s razlomcima (bilježnica + udžbenik *Matematički izazovi 6*, 1. dio, str. 83–148).
Teorija ide kroz kratke kartice (dodir, bez upisa), a računa se na papiru: u bilježnicu i na listiće za ispis.
Specifikacija s prihvatnim testovima: `spec.json`. ADDIE bilješka: projekt Nova karijera, `claude/addie-ucilica-matematika.md`.

Verzija 1.0 (upis rezultata, PIN, oblak, ljestvica) zamijenjena je 16. 12. 2026.; vidi `../izvor-v1/README.md`.

## Datoteke

- `sadrzaj.js` – sve kartice: 10 cjelina, 18 lekcija (tekst, kuka, riješeni primjer, sad ti, pravilo i zamka, pitanja, pomoć „ne kužim”)
- `crtezi.js` – crteži (SVG) i lik Mrlja
- `app.js` – tijek lekcije, otključavanje, šalabahter, zagrijavanje, pomoć, pregled za roditelje
- `stil.css` – izgled (bilježnica na kockice, jedno pismo: Shantell Sans, OFL)
- `build.py` – slaže sve u `../index.html` (jedna datoteka, kao i ostale učilice)
- `provjera.py` – neovisna provjera sadržaja: građa lekcija i svaki račun (Python, `fractions`)
- `listic.py` – slaže `../listici/*.pdf` (10 listića i 2 probna ispita) i `listici.json`; svaki rezultat potvrđuje neovisnim računom
- `test_app.py` – prihvatni test prema `spec.json` (Playwright)
- `ikone.py` – crta ikone
- `../izvor-v1/math.js` – generatori zadataka iz verzije 1.0 (koristi ih `listic.py`)

## Objava

    python3 provjera.py        # sadržaj i račun
    python3 build.py           # ../index.html
    python3 listic.py          # ../listici/*.pdf (samo kad se mijenjaju listići)
    python3 test_app.py        # 23 stavke iz spec.json; traje oko dvije i pol minute

Kod svake objave: `verzija` na vrhu `sadrzaj.js`. Ime predmemorije u `../sw.js` (`verina-matematika-v2`) mijenja se samo
ako se mijenjaju pisma ili ikone; stranica se ionako uvijek prvo traži s mreže.

## Zapis u `sadrzaj.js`

    {2/5}            razlomak                 {2 1/4}        mješoviti broj
    {4 · 3/1 · 4}    račun gore i dolje       {5>1/6}        kraćenje: 5 je prekrižen, novi broj je 1
    ({2/3})²         kvadrat                  <<A//B>>       dvojni razlomak
    [[ ... ]]        označeno markerom        {6/7}!         skriveni 6/7 (najviše jedan po lekciji, u prvom paru „sad ti”)

- `m`, `objm`, `mini`, `rac` su računi: `provjera.py` izračuna svaku stranu znaka = i traži da budu jednake.
- `mt` je zapis sa slovima: ako su sve strane umnošci brojeva i slova (`3bc · 4d`), moraju biti isti umnožak.
- `chk` su dodatne tvrdnje (Python, `F` = `Fraction`) uz tekst koji se ne može izračunati iz zapisa.
- `pom` je pomoć iza bočice „ne kužim” (`pom2` za drugi par u „sad ti”); ima je svaka kartica osim prve uvodne.
- Tekst na kartici ima najviše 22 riječi po odlomku.

## Pravila

- Id lekcije (`Lz1` …) je ključ pod kojim se na uređaju pamti napredak. Ne mijenja se; nova lekcija dobiva novi id.
- Građa lekcije: (pitanje ponavljanja) → kuka → riješeni primjeri → sad ti → pravilo i zamka → 3 pitanja. `provjera.py` to traži.
- Tekstovi su vlastiti, ne prepisuju se iz udžbenika; gradivo i redoslijed prate bilježnicu i udžbenik.
- Jezik: standardni hrvatski, bez obraćanja u ženskom ili muškom rodu.
- Zadatak iz generatora smije se pojaviti samo jednom: ni na dva listića, ni na listiću i u probnom ispitu. Isto sjeme daje iste listiće.
- PDF se slaže s običnim (statičnim) inačicama pisma; s promjenjivim pismom svaka datoteka naraste sedam puta.

## Što je što

- **Iz prve**: koliko je od tri pitanja na kraju lekcije riješeno bez pogreške. Pogrešno pitanje vraća se na kraju lekcije.
- **Pogrešni odgovori**: popis u pregledu za roditelje, po lekciji i kartici, s brojem pogrešnih odgovora (i na pitanje „Sjećaš se?” i u
  zagrijavanju). Broji ih polje `pog`, koje se ne briše; polje `kriv` drži samo pogreške koje još čekaju zagrijavanje, pa uz pitanje koje je
  ondje poslije riješeno točno stoji „kasnije točno u zagrijavanju”. Napredak spremljen u 2.0 nema `pog`: iz njega se vide samo pogreške iz `kriv`.
- **Sad ti**: dva zadatka riješena na papiru pa uspoređena s koracima; „Nije isto” daje još jedan par.
- **Ne kužim**: bočica tinte otvara Mrlju s objašnjenjem drugim riječima ili tragom. U pregledu za roditelje vidi se na kojim je karticama
  pomoć tražena i je li bila dovoljna.
- **Cringe**: oznaka da tekst kartice zvuči usiljeno; služi za popravak teksta, ne govori ništa o gradivu.
- **Roditeljski način**: dugi pritisak na verziju na dnu sadržaja ili adresa s `?roditelj=1`. Sve je otključano; pregled, listići, poništavanje napretka.
  Parametar vrijedi jednom i nakon čitanja se miče iz adrese; način ostaje uključen dok se ne izađe gumbom ili dugim pritiskom, a ponovno
  učitavanje stranice nakon izlaza ga ne vraća.
- Napredak je samo na uređaju (`localStorage`, ključ `verinaMatematika2`). Oblaka, PIN-a i ljestvice u ovoj verziji nema.
- **Nastavak lekcije** (od 2.3): nedovršena lekcija ili zagrijavanje spremaju se u polje `u` nakon svake kartice (mjesto, stanje kartica,
  pogrešna pitanja koja čekaju na kraju). Otvaranje lekcije nastavlja ondje; na vrhu sadržaja je gumb „Nastavi gdje si stala”. Kraj lekcije
  briše zapis. Ako ključ kartice više ne pokazuje na karticu iste vrste (promijenjen sadržaj), zapis se zanemaruje i lekcija kreće ispočetka.

## Poznato

- Početna stranica (`../../sw.js`) sprema ikonu `matematika/icon-512.png`; na uređajima koji su je već otvarali stara ikona ostaje dok se
  ne promijeni ime predmemorije početne stranice.
- Ugradnja YouTube videa nije isprobana iz razvojnog okruženja; uz player je uvijek i poveznica koja otvara YouTube.
