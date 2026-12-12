# Tajna zamjenica 2.0 – izvor

Verzija 2.0 ne piše se ručno u `index.html`. Nastaje iz verzije 1.6 skriptom `patch21.py`, koja u nju ugrađuje:

- `content.js` – sadržaj: lekcije po postajama, kartice, novi zadaci (na kraju postaja), tragovi za sovu, rečenice za tablice, oznaka bonusa (`bn`)
- `engine.js` – motor lekcija: tijek lekcije, tablica kroz rečenice, sova u dva koraka, postaja s lekcijama i bonusom

Ulaz mora biti 1.6 (commit `f51a87c`), i nakon što 2.0 bude objavljena na `hrvatski/`:

    git show f51a87c:hrvatski/index.html > /tmp/zamjenice-1.6.html

Proba (ova mapa, zasebni igrači, bez oblaka):

    python3 patch21.py /tmp/zamjenice-1.6.html content.js engine.js ../index.html

Objava Veri (tek kad Enes odobri):

    python3 patch21.py /tmp/zamjenice-1.6.html content.js engine.js ../../hrvatski/index.html --live

uz to: u `patch21.py` postaviti `DATUM`, a u `hrvatski/sw.js` podići ime predmemorije (`verina-zamjenice-v10` → `v11`).

Pravila: id zadatka je redni broj u postaji i uz njega se pamti napredak. Zadaci se ne brišu i ne premještaju; novi idu na kraj postaje (`add(S, …)` u `content.js`).

Provjere (Python + Playwright; argument je mapa u kojoj su `hrvatski/` i `hrvatski-proba/`):

- `check21.py` – podaci: svaka lekcija počinje karticom, nema dviju kartica zaredom, svaki zadatak ima trag i objašnjenje, bonus samo u bonus-lekcijama; usporedba s 1.6
- `test21.py` – prihvatni test prema `spec.json` (17 provjera)
- `fuzz21.py` – nasumični prolazi kroz sve lekcije s namjernim greškama i pozivima sovi
