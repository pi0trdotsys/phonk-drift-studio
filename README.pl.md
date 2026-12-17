# Phonk Drift Studio

**Polski** · [English](README.md)

[![CI/CD](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml)

Studio do tworzenia **phonk driftu** w przeglądarce: ciężki bas 808, melodia z cowbella i dźwięki przyspieszającego samochodu sportowego. Całość działa na **Web Audio API**, bez serwera, bez bibliotek i bez gotowych sampli. Każdy dźwięk jest syntezowany w locie. Aplikacja jest PWA, więc po pierwszym otwarciu działa **offline**, także po zainstalowaniu na telefonie.

Interfejs jest **po polsku i po angielsku** (przełącznik w *Widok → Język*; przy pierwszej wizycie obowiązuje język przeglądarki), ma **motyw ciemny i jasny** i działa z myszą, klawiaturą oraz dotykiem.

**Uruchom online: https://pi0trdotsys.github.io/phonk-drift-studio/**

![Widok główny: oś czasu ze ścieżką automatyki, zakresem pętli, sekwencerem i mikserem podczas odtwarzania](docs/screenshots/pl/01-overview.png)

## Co potrafi

- **Aranżacja na osi czasu.** Dziewięć ścieżek (bębny, 808, cowbell, lead, klawisze, wokal, przejścia, auto, klimat) i sekcje: intro, build-up, drop, przerwa, outro. Klip włączasz klikiem. Sekcję przeciągasz, żeby zmienić kolejność (na dotyku najpierw przytrzymaj), a jej brzeg, żeby zmienić długość. Można kopiować, wklejać i duplikować sekcje oraz przybliżać oś kółkiem z Ctrl/⌘ albo gestem dwóch palców.
- **Znaczniki pętli.** Przeciągnij po linijce, żeby ustawić zakres pętli, uchwytami go dopasujesz, a klik w linijkę zaczyna odtwarzanie od tego taktu.
- **Wzory.** Kilka wzorów (A, B, …) po 1, 2, 4 lub 8 taktów, przypisywanych do sekcji, więc drop może mieć własny wariant. Głośność każdego kroku, swing i humanizacja.
- **Edytory.** Sekwencer z ośmioma rzędami perkusji (kick, snare, clap, hi-haty, rimshot, shaker, perkusjonalia), siatka efektów auta oraz piano rolle dla basu 808, cowbella, leadu, klawiszy i wokalu z wyborem skali (frygijska, moll, harmoniczna, dominantowa, pentatonika). Zmiana skali przyciąga istniejące nuty. **Biblioteka wzorów perkusji** (22 groove'y: phonk i drift, trap i hip-hop, house, techno, drum & bass, garage, reggaeton, breakbeat i inne, każdy z typowym tempem) jednym kliknięciem zastępuje rzędy perkusji bieżącego wzoru i można ją cofnąć; 808 i cowbell zostają. Zakładka 808 ma odpowiadającą jej **bibliotekę wzorów basu** (22 linie w tych samych trzech rodzinach), przyciąganych do bieżącej skali, a zakładki cowbella, leadu, klawiszy i wokalu mają własne biblioteki (14, 10, 8 i 8 linii). Kroki hi-hata można zamienić w **rolle** (×2, ×3, ×4, ×6) przyciskiem „Rolle hi-hatów" albo klawiszem `R`. **Styl** w pasku transportu (14 stylów od drifta i memphis po drill, house i drum & bass) jednym wyborem ustawia tempo, skalę, silnik, brzmienia, wzory wszystkich ścieżek i scenę auta w dropach; Cofnij przywraca poprzedni projekt.
- **Ścieżki automatyki.** Rysujesz przejazdy filtra i zmiany głośności na całym utworze: dolno- i górnoprzepustowy filtr mastera, głośność mastera oraz głośność i filtr każdej ścieżki.
- **Biblioteka brzmień.** Wszystko jest syntezowane, bez próbek: 5 kicków, 4 snare'y, 4 clapy, 4 hi-haty, 4 perkusjonalia, **8 rodzajów 808** (klasyczny, sub, punch, growl, przester, boom, reese, FM), **6 cowbelli** (klasyczny, ciemny, jasny, dzwonek, drewno, dzwoniący), 6 leadów, 5 brzmień klawiszy z trybami akordów oraz syntezator głosu z formantami (aah, ooh, eeh, chop). Do tego korektor na każdej ścieżce i 9 presetów (3 z nich to pełne utwory).
- **Prawdziwe silniki.** 32 silniki do wyboru z nazwy w czterech grupach (japońskie, amerykańskie, europejskie, ogólne): od Toyoty AE86 4A-GE i Nissana SR20DET po Hondę K20 i S2000 z VTEC (dźwięk jaśnieje po przełączeniu krzywek), RB26DETT, 2JZ-GTE, Mazdę 13B i czterowirnikowego R26B, boksera Subaru EJ20, Mitsubishi Evo 4G63, Chevroleta LS3, Dodge'a Hemi, Hellcata z kompresorem (z wyciem kompresora), Vipera V10, płaskowałowe V8 i V12 Ferrari, pięciocylindrowe Audi, BMW S54, biturbo V8 z Mercedesa-AMG, Bugatti W16, trzycylindrowego GR Yarisa i inne.
- **Efekty auta.** Obrotomierz, turbo, blow-off, strzały z wydechu, bulgot, zmiany biegów, krótki i długi pisk opon, palenie gumy, ręczny, rozruch, przejazd z efektem Dopplera, ogranicznik obrotów, launch control z antylagiem, redukcje z międzygazem, bączek, nitro, klakson, syrenę, trzaśnięcie drzwi i wycie skrzyni. W sumie 24 pady, każdy na własnym klawiszu. Każda sekcja może mieć własną **scenę auta** (rozruch, przyspieszanie, spokojna jazda, drift, przejazd obok, ogranicznik, launch, redukcje, bączek), a pad REV pozwala rozkręcać silnik na żywo.
- **Przejścia.** Osobna ścieżka z efektem na wejściu w sekcję (uderzenie, crash, downlifter, boom) i na jej końcu (riser, odwrócony pogłos, narastający werbel), ustawiana w zakładce Sekcja.
- **Mikser.** Fadery w dB, panorama, mute/solo, mierniki poziomu i master z saturacją oraz sidechainem.
- **Udostępnianie i eksport.** *Plik → Kopiuj link do projektu* zapisuje cały projekt w adresie URL (bez żadnego serwera). *Eksport WAV* (16-bit stereo, normalizacja do -1 dBFS) pokazuje pasek postępu i można go anulować. Projekty zapisujesz też do pliku `.phonk.json`. Cofanie i ponawianie działa wszędzie.
- **Samouczek.** 13 interaktywnych lekcji, które podświetlają element interfejsu i potrafią wykonać krok za Ciebie, oraz **kontrola jakości** (16 reguł gatunku) na Twoim projekcie.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/pl/02-piano-roll.png" alt="Piano roll leadu"><br><sub><b>Piano roll</b> – lead w skali frygijskiej</sub></td>
    <td width="50%"><img src="docs/screenshots/pl/03-eq.png" alt="Korektor na ścieżkach"><br><sub><b>EQ</b> – pięć regulatorów na każdej ścieżce</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/pl/04-engine.png" alt="Obrotomierz i pady efektów silnika"><br><sub><b>Silnik</b> – obrotomierz i pady (REV wciśnięty)</sub></td>
    <td width="50%"><img src="docs/screenshots/pl/05-tutorial.png" alt="Samouczek z podświetleniem sekwencera"><br><sub><b>Samouczek</b> – lekcja z podświetleniem elementu</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/pl/09-sound-library.png" alt="Biblioteka brzmień: zestaw, 808, cowbell, lead, klawisze i wokal"><br><sub><b>Brzmienie</b> – wybór rodzaju każdego instrumentu, z odsłuchem po kliknięciu</sub></td>
    <td width="50%"><img src="docs/screenshots/pl/10-transitions.png" alt="Panel sekcji ze sceną auta i przejściami"><br><sub><b>Sekcja</b> – scena auta i efekty przejść</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/pl/11-car-fx.png" alt="Siatka efektów auta"><br><sub><b>Efekty auta</b> – blow-off, bulgot, pisk opony i zmiana biegu w rytm</sub></td>
    <td width="50%"></td>
  </tr>
</table>

### Kontrola jakości

Ostatnia lekcja samouczka sprawdza projekt pod kątem zasad gatunku (tempo 130–150 BPM, klaps na 2 i 4, bas zaczynający się od prymy, liczba nut, sidechain, zapas głośności i inne) i podpowiada, co poprawić.

![Kontrola jakości z jedną niespełnioną regułą](docs/screenshots/pl/06-quality-check.png)

### Motyw jasny i telefon

*Widok → Motyw* daje ciemny, jasny albo „jak w systemie". Na ekranie dotykowym kontrolki rosną do co najmniej 44 px, malowanie kroków przyciąga do najbliższej komórki pod palcem, a oś czasu przewija się i powiększa gestem.

<img src="docs/screenshots/pl/07-light-theme.png" alt="Motyw jasny" width="560"> <img src="docs/screenshots/pl/08-phone.png" alt="Widok na telefonie" width="200">

*Wszystkie zrzuty powstają automatycznie ze skryptu `npm run screenshots` (prawdziwa przeglądarka, odtwarzanie w toku), po polsku i po angielsku.*

## Dostępność

- **Klawiatura:** sekwencer kroków to siatka, po której poruszasz się strzałkami (`Spacja`/`Enter` przełącza krok, `V` włącza tryb głośności). Piano roll ma kursor klawiaturowy, sekcje i punkty automatyki da się przesuwać klawiaturą (`Alt+←/→`, strzałki), a region „na żywo" czyta zmiany czytnikom ekranu.
- **Kontrast:** kolory są tokenami, a test jednostkowy sprawdza je względem WCAG AA w obu motywach. Strony skanuje też axe w testach przeglądarkowych (ciemny i jasny, polski i angielski).
- **Fokus** jest zawsze widoczny, a `Spacja` nie uruchamia odtwarzania, gdy fokus jest na przycisku.

## Instalacja jako aplikacja (offline)

Otwórz link z demem i poczekaj, aż strona załaduje się raz. Potem:

- **iPhone/iPad (Safari):** Udostępnij → „Dodaj do ekranu początkowego".
- **Android (Chrome):** menu ⋮ → „Zainstaluj aplikację".
- **Komputer (Chrome/Edge):** ikona instalacji w pasku adresu.

Uwagi: na iPhonie przełącznik wyciszenia może wyciszać dźwięk z przeglądarki, a dźwięk startuje dopiero po pierwszym dotknięciu ekranu (wymóg przeglądarek).

## Uruchomienie lokalne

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
| `npm run test:unit` | 97 testów jednostkowych (`node:test`): stan projektu i migracja v2/v3 → v4, tabele biblioteki brzmień, akordy, sceny auta, walidacja, wzory i skale, automatyka, cofanie, kodowanie linku, słowniki i18n (oba języki kompletne, liczby mnogie), kontrast kolorów obu motywów, kontrola jakości, kodowanie WAV, spójność PWA i paczki |
| `npm run test:e2e` | 122 testy w przeglądarce (Playwright): edytory, obsługa klawiaturą, mikser, **każdy wariant brzmienia renderowany offline (słyszalny, skończony, bez przesteru, różny od pozostałych)**, presety pełnych utworów, VTEC, samouczek, przełączanie języka i motywu, skany dostępności axe, dotyk i pinch, kopiuj/wklej i przeciąganie sekcji, zakres pętli, zoom, automatyka (także zmierzona w renderze offline), EQ, linki, postęp i anulowanie eksportu, zapis i odczyt projektów, odtwarzanie, eksport WAV, instalacja service workera i **działanie po odcięciu sieci** |
| `npm run build` | Buduje paczkę do publikacji w `_site/` |
| `npm run screenshots` | Odświeża zrzuty ekranu w `docs/screenshots/{en,pl}/` |

Lokalnie testy e2e można uruchomić na zainstalowanym Chrome: `PW_CHANNEL=chrome npm run test:e2e`.

## CI/CD

Workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) działa przy każdym pushu na `main` i w każdym pull requeście:

1. **Składnia i testy jednostkowe** (Node 22).
2. **Testy w przeglądarce** (Playwright, Chromium). Przy błędzie raport i ślady trafiają jako artefakt.
3. **Wdrożenie na GitHub Pages**, tylko z `main` i tylko gdy oba poprzednie kroki przejdą. Skrypt `scripts/build.js` kopiuje do paczki wyłącznie pliki aplikacji i wpisuje do `sw.js` unikalną wersję cache (skrót commita), więc każde wdrożenie samo odświeża aplikację na urządzeniach, bez ręcznego podbijania numeru.

## Struktura

| Plik | Zawartość |
|---|---|
| `index.html`, `style.css` | Szkielet, wygląd i dwa motywy interfejsu |
| `i18n.js`, `lang-en.js`, `lang-pl.js` | Warstwa tłumaczeń i dwa słowniki |
| `audio.js` | Silnik audio: graf sygnału, silniki i sceny auta, harmonogram, render offline z postępem, WAV |
| `voices.js` | Biblioteka brzmień: zestawy perkusji, 808, cowbelle, lead, klawisze, wokal, przejścia i efekty auta |
| `state.js` | Model projektu (wzory, automatyka, skale), walidacja, migracja, presety, cofanie, generator wzorów |
| `share.js` | Kodowanie projektu do linku (deflate + base64url) i z powrotem |
| `ui.js` | Szkielet: transport, menu, mikser, eksport, skróty, motywy |
| `arrange.js` | Oś czasu: sekcje, przeciąganie, zakres pętli, zoom, ścieżki automatyki |
| `editor.js` | Sekwencer, piano rolle, biblioteka brzmień, EQ, silnik i sekcja |
| `tutorial.js` | Lekcje i kontrola jakości |
| `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-*.png` | PWA: praca offline i instalacja. Ikonę generuje z `icon.svg` skrypt `scripts/make-icons.mjs` |
| `tests/`, `scripts/`, `docs/` | Testy, narzędzia i zrzuty ekranu |

## Skróty klawiszowe

`Spacja` odtwarzaj/stop · `Ctrl/⌘+Z` cofnij · `Ctrl/⌘+Shift+Z` ponów · `Ctrl/⌘+C` / `V` / `D` kopiuj, wklej, duplikuj zaznaczoną sekcję · `Delete` usuń ją · `Alt+←/→` przesuń ją · `V` tryb głośności kroków · `R` (przytrzymaj) rozkręć silnik · `B` blow-off · `S` pisk opon · `P` strzały · `W` szept · `C` crash · `H` cowbell · `G` zmiana biegu · `U` bulgot · `K` pisk opony · `F` flutter · `O` palenie gumy · `D` ręczny · `I` rozruch · `J` przejazd

## Prawa autorskie

Wszystkie dźwięki powstają w przeglądarce przez syntezę, więc w utworach nie ma cudzych sampli.

## Licencja

[MIT](LICENSE) © 2026 Piotr Rosiński
