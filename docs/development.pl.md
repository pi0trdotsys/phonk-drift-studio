# Praca nad Phonk Drift Studio

[🇬🇧 English](development.md) · 🇵🇱 Polski

Część projektu [Phonk Drift Studio](../README.pl.md).

## Serwer lokalny

Aplikacja nie ma zależności. Potrzebujesz Node.js 20 lub nowszego:

```bash
node tests/serve.js        # http://localhost:4173
```

## Testy

```bash
npm ci
npx playwright install chromium   # raz, dla testów w przeglądarce
npm test                          # składnia, testy jednostkowe i testy w przeglądarce
```

| Polecenie | Co robi |
|---|---|
| `npm run check` | Sprawdza składnię skryptów i manifest |
| `npm run test:unit` | Testy jednostkowe: stan projektu i migracja starszych projektów, tabele brzmień, akordy, sceny auta, walidacja, wzory i skale, automatyka, cofanie, linki do projektu, oba słowniki, kontrast kolorów, kontrola jakości, kodowanie WAV, pliki PWA |
| `npm run test:e2e` | Testy w przeglądarce (Playwright): edytory, klawiatura, mikser, presety z pełnymi utworami, samouczek, język i motyw, skany axe, dotyk, sekcje, pętla, automatyka, EQ, linki do projektu, eksport, zapis i odczyt, service worker i praca bez sieci |
| `npm run build` | Przygotowuje pliki do publikacji w `_site/` |
| `npm run screenshots` | Robi od nowa zrzuty w `docs/screenshots/`, w prawdziwej przeglądarce i w obu językach |

Testy w przeglądarce renderują też każde brzmienie i sprawdzają, że je słychać, nie przesterowuje się i różni się od pozostałych swojego rodzaju.

Żeby użyć zainstalowanego Chrome: `PW_CHANNEL=chrome npm run test:e2e`.

## Sprawdzanie i publikowanie

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) działa przy każdym pull requeście i każdym pushu na `main`:

1. Składnia i testy jednostkowe.
2. Testy w przeglądarce Chromium. Gdy się nie powiodą, raport jest dołączony do przebiegu.
3. Publikacja na GitHub Pages, tylko z `main` i tylko gdy oba wcześniejsze kroki przejdą.

`scripts/build.js` kopiuje wyłącznie pliki aplikacji i wpisuje do `sw.js` unikalną wersję pamięci podręcznej, czyli skrót commita. Dzięki temu każda publikacja odświeża aplikację na urządzeniach i nikt nie musi ręcznie zmieniać numeru. Nowy plik aplikacji trzeba dopisać do `scripts/files.js` i do listy w `sw.js`.

## Pliki

| Ścieżka | Co tam jest |
|---|---|
| `index.html`, `style.css` | układ strony, wygląd i dwa motywy |
| `i18n.js`, `lang-en.js`, `lang-pl.js` | tłumaczenia |
| `audio.js` | silnik audio: tor sygnału, silniki i sceny auta, harmonogram, renderowanie offline, WAV |
| `voices.js` | brzmienia: perkusja, 808, cowbelle, lead, klawisze, wokal, przejścia i efekty auta |
| `state.js` | model projektu, walidacja, migracja, presety, cofanie, generator wzorów |
| `share.js` | zamiana projektu w link i z powrotem |
| `ui.js` | pasek odtwarzania, menu, mikser, eksport, skróty, motywy |
| `arrange.js` | oś czasu: sekcje, zakres pętli, zoom, automatyka |
| `editor.js` | sekwencer, piano rolle, brzmienia, EQ, panele silnika i sekcji |
| `tutorial.js` | lekcje i kontrola jakości |
| `sw.js`, `manifest.webmanifest` | praca offline i instalacja |
| `icon.svg`, `icon-*.png` | ikona; `scripts/make-icons.mjs` robi pliki PNG z SVG |
| `tests/`, `scripts/`, `docs/` | testy, narzędzia i dokumentacja |
