# Tajna razlomaka – izvor

Učilica za matematiku, 6. razred: računanje s razlomcima (bilježnica + udžbenik *Matematički izazovi 6*, 1. dio, str. 83–148).
Specifikacija s prihvatnim testovima: `spec.json`. ADDIE bilješka: projekt Nova karijera, `claude/addie-ucilica-matematika.md`.

## Datoteke

- `stil.css` – izgled
- `math.js` – razlomci, tipovi zadataka (generatori), lekcije, kartice s pravilima, sastav probnog ispita
- `app.js` – igrači, PIN, oblak, tijek lekcije, ponavljanje, probni ispit
- `build.py` – slaže sve u `../index.html` (jedna datoteka, kao i ostale učilice)
- `ikone.py` – crta ikone

## Objava

    python3 build.py
    python3 fuzz_mat.py 500        # podaci i generatori, neovisni račun u Pythonu
    python3 test_mat.py            # prihvatni test prema spec.json (Playwright)
    python3 test_mat.py --strict   # isto, stranica u strogom načinu

Kod svake objave: `VERZIJA` u `app.js` i ime predmemorije u `../sw.js` (`verina-matematika-v1` → `v2`).

## Pravila

- Uz id tipa zadatka (`z1`, `m3` …) i id lekcije (`Lz1` …) pamti se napredak igrača. **Ne mijenjaju se i ne brišu**; novi idu na kraj.
- Svaki generator vraća izraz `ex` kojim `fuzz_mat.py` neovisno provjerava rezultat. Stalni zadaci (riječima, dijagrami) imaju rješenja upisana u `fuzz_mat.py`.
- `math.js` i `app.js` dijele isti prostor imena. Provjera 18 u `test_mat.py` javlja ako jedno drugom pregazi ime.
- Sadržaj je samo ono što je u Verinoj bilježnici. Tekstovi zadataka su vlastiti, ne prepisuju se iz udžbenika.

## Što je što

- **Svladano**: tip zadatka riješen točno bez sove u dva različita prolaza (lekcija, ponavljanje, probni ispit). Pogreška vraća brojač na 0.
- **Bodovi**: 10 za točan zadatak bez sove (5 kad se samo bira odgovor). Ljestvica se slaže po svladanom.
- **Oblak**: ista obitelj i isti Firebase kao ostale učilice; piše se samo u polje `matematika` (i zajednički `ts`).
  Pri prvom spajanju profili (ime, PIN, lik) preuzimaju se iz polja `zamjenice`, bez napretka; iz tog se polja samo čita.
