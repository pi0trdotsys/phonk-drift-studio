# Phonk Drift Studio

**Polski** · [English](README.md)

[![CI/CD](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml)

Studio do tworzenia **phonk driftu** w przeglądarce: ciężki bas 808, melodia z cowbella i dźwięki przyspieszającego samochodu sportowego. Całość działa na **Web Audio API**, bez serwera, bez bibliotek i bez gotowych sampli. Każdy dźwięk jest syntezowany w locie. Aplikacja jest PWA, więc po pierwszym otwarciu działa **offline**, także po zainstalowaniu na telefonie.

**Uruchom online: https://pi0trdotsys.github.io/phonk-drift-studio/**

![Widok główny: oś czasu, sekwencer i mikser podczas odtwarzania](docs/screenshots/01-przeglad.png)

## Co potrafi

- **Aranżacja na osi czasu.** Pięć ścieżek (bębny, 808, cowbell, auto, klimat) i sekcje: intro, build-up, drop, przerwa, outro. Klip włączasz klikiem, a długość sekcji zmieniasz przeciągnięciem jej brzegu.
- **Edytory.** Sekwencer perkusji (2 takty po 16 kroków), piano roll dla basu 808 i cowbella w skali frygijskiej.
- **Silnik auta.** Syntezowany silnik z obrotomierzem, turbo, blow-offem, strzałami z wydechu i piskiem opon. Pad REV pozwala rozkręcać go na żywo.
- **Mikser.** Fadery w dB, panorama, mute/solo, mierniki poziomu i master z saturacją oraz sidechainem.
- **Samouczek.** 11 interaktywnych lekcji, które podświetlają element interfejsu i potrafią wykonać krok za Ciebie, oraz **kontrola jakości** (16 reguł gatunku) na Twoim projekcie.
- **Eksport WAV** 16-bit stereo, normalizowany do -1 dBFS. Zapis i odczyt projektów do pliku `.phonk.json`, cofanie i ponawianie, 4 presety.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/02-piano-roll.png" alt="Piano roll basu 808"><br><sub><b>Piano roll</b> – bas 808 w skali frygijskiej</sub></td>
    <td width="50%"><img src="docs/screenshots/03-silnik.png" alt="Obrotomierz i pady efektów silnika"><br><sub><b>Silnik</b> – obrotomierz i pady (REV wciśnięty)</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/04-brzmienie.png" alt="Knoby brzmienia"><br><sub><b>Brzmienie</b> – knoby basu, cowbella i charakteru</sub></td>
    <td width="50%"><img src="docs/screenshots/05-samouczek.png" alt="Samouczek z podświetleniem sekwencera"><br><sub><b>Samouczek</b> – lekcja z podświetleniem elementu</sub></td>
  </tr>
</table>

### Kontrola jakości

Ostatnia lekcja sprawdza projekt pod kątem zasad gatunku (tempo 130–150 BPM, clap na 2 i 4, bas od prymy, liczba nut, sidechain, headroom i inne) i mówi, co poprawić.

![Kontrola jakości z jedną niespełnioną regułą](docs/screenshots/06-kontrola-jakosci.png)

### Telefon

Na wąskich ekranach układ przechodzi w jedną kolumnę, a oś czasu i mikser przewija się poziomo.

<img src="docs/screenshots/07-telefon.png" alt="Widok na telefonie" width="320">

*Wszystkie zrzuty powstają automatycznie ze skryptu `npm run screenshots` (prawdziwa przeglądarka, odtwarzanie w toku).*

## Instalacja jako aplikacja (offline)

Otwórz adres powyżej i raz poczekaj, aż strona się wczyta. Potem:

- **iPhone/iPad (Safari):** Udostępnij → „Dodaj do ekranu początkowego".
- **Android (Chrome):** menu ⋮ → „Zainstaluj aplikację".
- **Komputer (Chrome/Edge):** ikona instalacji w pasku adresu.

Uwagi: na iPhonie przełącznik wyciszenia może zagłuszyć dźwięk z przeglądarki, a dźwięk startuje dopiero po pierwszym dotknięciu ekranu (wymóg przeglądarek).

## Uruchomienie lokalnie

Wymagany jest Node.js 20 lub nowszy. Sama aplikacja nie ma zależności, a pakiety są potrzebne tylko do testów.

```bash
node tests/serve.js        # http://localhost:4173
```

Service worker i instalacja PWA działają na `localhost` oraz przez HTTPS.

## Testy

```bash
npm ci
npx playwright install chromium   # raz, dla testów w przeglądarce
npm test                          # składnia + jednostkowe + e2e
```

| Polecenie | Co robi |
|---|---|
| `npm run check` | Sprawdza składnię skryptów i poprawność manifestu |
| `npm run test:unit` | 31 testów jednostkowych (`node:test`): stan projektu, walidacja, cofanie, miks, generator wzorów, kontrola jakości, kodowanie WAV, spójność PWA i paczki |
| `npm run test:e2e` | 29 testów w przeglądarce (Playwright): edytory, mikser, samouczek, zapis i odczyt projektów, odtwarzanie, render offline, eksport WAV, instalacja service workera i **działanie po odcięciu sieci** |
| `npm run build` | Buduje paczkę do publikacji w `_site/` |
| `npm run screenshots` | Odświeża zrzuty ekranu w `docs/screenshots/` |

Lokalnie testy e2e można uruchomić na zainstalowanym Chrome: `PW_CHANNEL=chrome npm run test:e2e`.

## CI/CD

Workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) działa przy każdym pushu na `main` i w każdym pull requeście:

1. **Składnia i testy jednostkowe** (Node 22).
2. **Testy w przeglądarce** (Playwright, Chromium). Przy błędzie raport i ślady trafiają jako artefakt.
3. **Wdrożenie na GitHub Pages**, tylko z `main` i tylko gdy oba poprzednie kroki przejdą. Skrypt `scripts/build.js` kopiuje do paczki wyłącznie pliki aplikacji i wpisuje do `sw.js` unikalną wersję cache (skrót commita), więc każde wdrożenie samo odświeża aplikację na urządzeniach, bez ręcznego podbijania numeru.

## Struktura

| Plik | Zawartość |
|---|---|
| `index.html`, `style.css` | Szkielet i wygląd interfejsu |
| `audio.js` | Silnik audio: instrumenty, silnik auta, graf miksera, harmonogram, render offline, WAV |
| `state.js` | Stan projektu, walidacja, presety, cofanie, generator wzorów |
| `ui.js` | Interfejs: oś czasu, edytory, mikser, menu, skróty |
| `tutorial.js` | Lekcje i kontrola jakości |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | PWA: praca offline i instalacja |
| `tests/`, `scripts/`, `docs/` | Testy, narzędzia i zrzuty ekranu |

## Skróty klawiszowe

`Spacja` odtwarzaj/stop · `Ctrl/⌘+Z` cofnij · `Ctrl/⌘+Shift+Z` ponów · `R` (przytrzymaj) rozkręć silnik · `B` blow-off · `S` pisk opon · `P` strzały · `W` szept · `C` crash · `H` cowbell

## Prawa autorskie

Wszystkie dźwięki powstają w przeglądarce przez syntezę, więc w utworach nie ma cudzych sampli.

## Licencja

[MIT](LICENSE) © 2026 Piotr Rosiński
