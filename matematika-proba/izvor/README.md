# Tajna razlomaka, proba 2.0 – izvor

Pilot novog oblika učilice: teorija kroz kratke kartice (dodir, bez upisa), račun na papiru (listić).
Zasad ulazna provjera iz zbrajanja i cjelina **Množenje** (udžbenik *Matematički izazovi 6*, str. 100–106).
Adresa: `…/verin-atlas/matematika-proba/`. S početne stranice nema poveznice. Verzija 1.0 (`matematika/`) nije dirana.
Specifikacija s prihvatnim provjerama: `spec.json`. ADDIE bilješka: projekt Nova karijera, `claude/addie-ucilica-matematika.md`.

## Datoteke

- `sadrzaj.js` – sve kartice (tekstovi, računi, pitanja); ovdje se ispravlja sadržaj
- `crtezi.js` – crteži (epizode, čokolada, pizze)
- `app.js` – sadržaj (put), tijek lekcije, šalabahter, zagrijavanje, roditeljski način
- `stil.css` – izgled: bilježnica na kockice, pismo Shantell Sans (OFL, `../fonts/`)
- `build.py` – slaže sve u `../index.html`
- `provjera.py` – građa lekcija i neovisna provjera svakog računa na karticama
- `listic.py` – slaže `../listici/mnozenje.pdf` iz generatora verzije 1.0 (`../../matematika/izvor/math.js`), uz neovisnu provjeru rezultata; popis zadataka ostaje u `listic-mnozenje.json`
- `test_proba.py` – prihvatni test prema `spec.json` (Playwright)

## Objava

    python3 provjera.py
    python3 build.py
    python3 listic.py           # samo kad se mijenja listić
    python3 test_proba.py

## Kako se piše sadržaj

    {2/5}          razlomak                {2 1/4}       mješoviti broj
    {4 · 3/1 · 4}  račun u brojniku        {5>1/6}       kraćenje: 5 prekrižen, novi broj 1
    [[ ... ]]      označeno markerom       {6/7}!        skriveni 6/7

- Polja `m` i `objm` su redovi računa: `provjera.py` izračuna svaku stranu znaka `=` i traži da budu jednake, i prije i poslije kraćenja.
- Tvrdnje u tekstu (pitanja, objašnjenja, zamke) pokriva polje `chk`.
- Lekcija ide ovim redom: (sjećaš se), kuka, riješeni primjeri, sad ti, pravilo i zamka, tri pitanja. U „Sad ti” jedan rezultat mora biti `{6/7}!`.
- Tekst je bez obraćanja u ženskom ili muškom rodu i bez prepisivanja iz udžbenika.
- Napredak se pamti po rednom broju kartice u lekciji. Dok Vera radi lekciju, kartice se ne premještaju; nove idu na kraj ili se mijenja ključ `KLJUC` u `app.js`.

## Što je što

- **Iz prve**: koliko je pitanja u lekciji točno odgovoreno bez ponavljanja. Pogrešno pitanje vraća se na kraju lekcije.
- **Roditeljski način**: dugi pritisak (oko 1 s) na redak s verzijom na dnu sadržaja ili adresa s `?roditelj=1`. Otključa sve, pokaže pregled i oznake „cringe”. Isključuje se u pregledu ili s `?roditelj=0`.
- **Service worker** (`../sw.js`) ne sprema ništa; služi samo da stranice ove mape ne hvata service worker početne stranice.
  Poznato: ako je na uređaju već otvarana početna stranica, prvi dolazak na ovu mapu još prolazi kroz njezin service worker,
  koji tada ovu stranicu spremi kao svoju kopiju početne za rad bez mreže. Ispravi se samo pri sljedećem otvaranju početne s mrežom.
