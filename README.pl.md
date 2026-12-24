<div align="center">

<img src="icon-192.png" width="96" alt="">

# Phonk Drift Studio

**Studio do tworzenia phonk driftu w przeglądarce: ciężki bas 808, melodia z cowbella i dźwięk sportowego auta.**

[🇬🇧 English](README.md) · 🇵🇱 Polski

[![CI](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
[![Licencja](https://img.shields.io/github/license/pi0trdotsys/phonk-drift-studio)](LICENSE)

[**Otwórz studio**](https://pi0trdotsys.github.io/phonk-drift-studio/) · [Wszystkie funkcje](docs/features.pl.md) · [Zgłoś problem](https://github.com/pi0trdotsys/phonk-drift-studio/issues)

</div>

Wybierz styl, wyklikaj rytm na siatce, dobierz silnik auta i wyeksportuj gotowy utwór. Nie ma konta, serwera ani niczego do kupienia. Każdy dźwięk powstaje w przeglądarce w chwili odtwarzania, więc w Twoich utworach nie ma gotowych sampli.

Po pierwszej wizycie studio działa też bez internetu, na komputerze i na telefonie. Jeśli to Twoja pierwsza muzyka, zacznij od wbudowanego samouczka.

## Zrzuty ekranu

![Widok główny: oś czasu ze ścieżką automatyki, zakresem pętli, sekwencerem i mikserem podczas odtwarzania](docs/screenshots/pl/01-overview.png)

| ![Obrotomierz i pady efektów silnika](docs/screenshots/pl/04-engine.png) | ![Samouczek z podświetleniem sekwencera](docs/screenshots/pl/05-tutorial.png) |
|:---:|:---:|
| Silnik: obrotomierz i pady efektów | Samouczek: lekcja z podświetlonym miejscem |
| ![Piano roll leadu](docs/screenshots/pl/02-piano-roll.png) | <img src="docs/screenshots/pl/08-phone.png" width="150" alt="Widok na telefonie"> |
| Piano roll: melodia leadu w skali frygijskiej | To samo studio na telefonie |

Więcej obrazów jest na [liście funkcji](docs/features.pl.md).

## Funkcje

- **Cały utwór na jednej osi czasu.** Dziewięć ścieżek i sekcje takie jak intro, build-up, drop i przerwa. Można je przeciągać, kopiować i zapętlać.
- **14 stylów na początek.** Jeden wybór ustawia tempo, skalę, brzmienia, wzory i silnik, od driftu i Memphis po drill, house i drum & bass.
- **Gotowe wzory.** 22 dla perkusji, 22 dla basu i osobne biblioteki dla cowbella, leadu, klawiszy i wokalu.
- **32 silniki aut.** Od Toyoty AE86 i Nissana SR20DET po Vipera V10 i Hellcata z kompresorem. Możesz je rozkręcać na żywo.
- **24 pady z efektami.** Strzały z wydechu, blow-off, pisk opon, launch control, przejazd obok i inne, każdy na własnym klawiszu.
- **Własne brzmienia.** 8 rodzajów basu 808, 6 cowbelli, perkusja, leady, klawisze i syntetyczny głos, bez żadnych próbek.
- **Mikser i automatyka.** Głośność, panorama i korektor na każdej ścieżce oraz przejazdy filtra rysowane na całym utworze.
- **Samouczek z kontrolą jakości.** 13 interaktywnych lekcji. Ostatnia porównuje utwór z 16 zasadami gatunku.
- **Eksport i udostępnianie.** Plik WAV, plik projektu albo link, który zawiera cały projekt.
- **Wygodne dla każdego.** Polski i angielski, motyw ciemny i jasny oraz obsługa myszą, klawiaturą i dotykiem.

Pełna lista ze skrótami klawiszowymi jest w [docs/features.pl.md](docs/features.pl.md).

## Jak zacząć

1. Otwórz [studio](https://pi0trdotsys.github.io/phonk-drift-studio/).
2. Wybierz **Styl** na górnym pasku albo gotowy utwór z menu **Presety**, a potem naciśnij spację, żeby go odtworzyć.
3. Zmień rytm, brzmienia i silnik w zakładkach pod osią czasu.
4. Naciśnij **Eksport WAV**, żeby zapisać utwór.

### Instalacja

Otwórz stronę raz i poczekaj, aż się załaduje. Potem:

- **iPhone i iPad (Safari):** Udostępnij → Do ekranu początkowego.
- **Android (Chrome):** menu ⋮ → Zainstaluj aplikację.
- **Komputer (Chrome i Edge):** ikona instalacji w pasku adresu.

Na iPhonie przełącznik wyciszenia może wyciszyć studio. Dźwięk rusza dopiero po pierwszym dotknięciu ekranu, bo tego wymagają przeglądarki.

### Aktualizacja

Nowe wersje przychodzą same. Gdy masz internet, studio pobiera zmiany w tle i pokazuje je przy następnym otwarciu.

### Własna kopia

Potrzebujesz Node.js 20 lub nowszego. Niczego nie trzeba instalować ani budować:

```bash
git clone https://github.com/pi0trdotsys/phonk-drift-studio.git
cd phonk-drift-studio
node tests/serve.js
```

Potem otwórz <http://localhost:4173>. Tryb offline i instalacja działają tylko na `localhost` albo przez HTTPS.

## Prywatność

Twoja muzyka zostaje u Ciebie. Bieżący projekt jest zapisany w przeglądarce, a pliki WAV i pliki projektów powstają na Twoim urządzeniu. Link do projektu zawiera sam projekt po znaku `#`, czyli w części adresu, której przeglądarki nie wysyłają na serwer. Studio łączy się tylko z własną stroną, żeby wczytać swoje pliki, i nie śledzi.

## Technologie

- HTML, CSS i JavaScript, bez frameworków, zależności i bez budowania w czasie pracy nad kodem
- Web Audio API do wszystkich dźwięków i do eksportu WAV
- Service worker i manifest (PWA)
- Testy: wbudowany moduł Node.js, Playwright i axe
- Publikowanie: GitHub Actions i GitHub Pages

## Dla deweloperów

```bash
npm ci
npx playwright install chromium   # raz, dla testów w przeglądarce
npm test                          # składnia, testy jednostkowe i testy w przeglądarce
```

Co sprawdza każdy test, jak działa publikowanie i co jest w którym pliku, opisuje [docs/development.pl.md](docs/development.pl.md).

## Status projektu

Projekt aktywny. Znane ograniczenia:

- Przeglądarka pamięta tylko jeden projekt, ten bieżący. Pozostałe zapisuj przez *Plik → Zapisz projekt*.
- Gotowe utwory eksportują się tylko do WAV. Do MP3 potrzebny jest inny program.
- Zasady w kontroli jakości to podpowiedzi dotyczące gatunku, a nie ocena Twojej muzyki.

## Licencja

[MIT](LICENSE). Wszystkie dźwięki są syntezowane w przeglądarce, więc w Twoich utworach nie ma cudzych sampli.
