# Wszystkie funkcje Phonk Drift Studio

[🇬🇧 English](features.md) · 🇵🇱 Polski

Część projektu [Phonk Drift Studio](../README.pl.md).

## Oś czasu

- Dziewięć ścieżek: bębny, 808, cowbell, lead, klawisze, wokal, przejścia, auto i klimat.
- Sekcje: intro, build-up, drop, przerwa i outro. Kliknięcie klipu włącza lub wyłącza warstwę.
- Przeciągnij sekcję, żeby ją przenieść (na ekranie dotykowym najpierw przytrzymaj), albo jej brzeg, żeby zmienić długość.
- Sekcje można kopiować, wklejać i duplikować.
- Oś przybliżasz kółkiem myszy z `Ctrl`/`⌘` albo dwoma palcami.
- **Zakres pętli.** Przeciągnij po linijce, żeby go ustawić, a uchwytami go popraw. Kliknięcie linijki zaczyna odtwarzanie od tego taktu.
- **Ścieżki automatyki.** Rysujesz przejazdy filtra i zmiany głośności na całym utworze: filtr dolno- i górnoprzepustowy oraz głośność całości, a także głośność i filtr dolnoprzepustowy każdej ścieżki.

## Wzory i edytory

- Kilka wzorów (A, B i tak dalej) po 1, 2, 4 lub 8 taktów. Każda sekcja używa wybranego, więc drop może mieć własną wersję.
- Głośność każdego kroku, swing i humanizacja.
- **Sekwencer** z ośmioma rzędami perkusji: kick, snare, clap, hi-hat, otwarty hi-hat, rimshot, shaker i perkusjonalia.
- **Rolle hi-hatów** (×2, ×3, ×4, ×6), ustawiane przyciskiem **Rolle hi-hatów** albo klawiszem `R` na wybranym kroku hi-hatu.
- **Piano rolle** dla basu 808, cowbella, leadu, klawiszy i wokalu, z pięcioma skalami: frygijską, molową, molową harmoniczną, dominantową i pentatoniką. Po zmianie skali istniejące nuty się do niej przesuwają.
- **Siatka efektów auta:** blow-off, bulgot, pisk opony i zmiana biegu w rytm.

![Siatka efektów auta](screenshots/pl/11-car-fx.png)

*Efekty auta: blow-off, bulgot, pisk opony i zmiana biegu w rytm.*

## Style i biblioteki wzorów

- **14 stylów:** od driftu i Memphis po drill, house i drum & bass. Styl ustawia tempo, skalę, silnik, brzmienia, wzory wszystkich ścieżek i auto w dropach. *Cofnij* przywraca poprzedni projekt.
- **22 wzory perkusji:** phonk i drift, trap i hip-hop, house, techno, drum & bass, garage, reggaeton, breakbeat i inne, każdy z typowym tempem. Wzór zastępuje tylko rzędy perkusji, więc 808 i cowbell zostają.
- **22 wzory basu** z tych samych rodzin, dopasowane do bieżącej skali.
- Biblioteki dla cowbella (14), leadu (10), klawiszy (8) i wokalu (8).
- **9 presetów,** w tym trzy pełne utwory.

## Brzmienia

Wszystko jest syntezowane, bez próbek.

| Instrument | Rodzaje |
|---|---|
| Kick | 5 |
| Snare, clap, hi-hat, perkusjonalia | po 4 |
| Bas 808 | 8: klasyczny, sub, punch, growl, przester, boom, reese, FM |
| Cowbell | 6: klasyczny, ciemny, jasny, dzwonek, drewno, dzwoniący |
| Lead | 6 |
| Klawisze | 5, z trybami akordów |
| Wokal | 4: aah, ooh, eeh, chop |

![Biblioteka brzmień: zestaw, 808, cowbell, lead, klawisze i wokal](screenshots/pl/09-sound-library.png)

*Brzmienie: kliknij rodzaj, żeby go usłyszeć.*

## Silniki i sceny auta

- **32 silniki w czterech grupach** (japońskie, amerykańskie, europejskie i ogólne). Są wśród nich: Toyota AE86 4A-GE, Nissan SR20DET i RB26DETT, 2JZ-GTE, Honda K20 i S2000 z VTEC (dźwięk jaśnieje po przełączeniu), Mazda 13B i czterowirnikowy R26B, Subaru EJ20, Mitsubishi Evo 4G63, Chevrolet LS3, Dodge Hemi, Hellcat z kompresorem, Viper V10, V8 i V12 Ferrari, pięciocylindrowe Audi, BMW S54, V8 Mercedesa-AMG, Bugatti W16 i trzycylindrowy GR Yaris.
- **Obrotomierz i 24 pady,** każdy na własnym klawiszu (zobacz [Skróty klawiszowe](#skróty-klawiszowe)). Przytrzymaj **REV**, żeby rozkręcać silnik na żywo.
- **Sceny auta.** Każda sekcja może mieć własną: rozruch, bieg jałowy, spokojna jazda, przyspieszanie, drift, przejazd obok, ogranicznik obrotów, launch control, redukcje albo bączek. *Automatyczna* dobiera się do rodzaju sekcji.

Nazwy aut i silników opisują tylko charakter brzmienia. Dźwięki powstają w studiu i nie są nagraniami tych aut.

## Przejścia

Osobna ścieżka dodaje efekt na początku sekcji (uderzenie, crash, downlifter, boom) i na jej końcu (riser, odwrócony pogłos, narastający werbel). Ustawiasz go w zakładce **Sekcja**.

![Panel sekcji ze sceną auta i przejściami](screenshots/pl/10-transitions.png)

*Sekcja: scena auta i przejścia.*

## Mikser

- Głośność w dB, panorama, wyciszanie, solo i mierniki poziomu
- Pięć regulatorów korektora na każdej ścieżce
- Szyna główna z saturacją i sidechainem

![Korektor na ścieżkach](screenshots/pl/03-eq.png)

*EQ: pięć regulatorów na każdej ścieżce.*

## Eksport i udostępnianie

- **Eksport WAV:** 16-bitowe stereo, ze szczytem ustawionym na −1 dBFS. Widać postęp i można go anulować.
- **Plik projektu:** *Plik → Zapisz projekt* tworzy plik `.phonk.json`, a *Plik → Otwórz projekt* go wczytuje.
- **Link do projektu:** *Plik → Kopiuj link do projektu* zapisuje cały projekt w adresie, bez żadnego serwera. Osoba, która go otworzy, najpierw zobaczy pytanie, bo link zastępuje jej bieżący projekt. Można to cofnąć.
- Cofanie i ponawianie działa wszędzie.

## Samouczek i kontrola jakości

Samouczek ma 13 interaktywnych lekcji. Podświetlają właściwe miejsce na ekranie, a większość z nich potrafi wykonać krok za Ciebie.

Ostatnia lekcja sprawdza projekt pod kątem 16 zasad gatunku: tempo 130–150 BPM, klaśnięcie na 2 i 4, bas zaczynający się od prymy, liczba nut, sidechain, zapas głośności i inne. Podpowiada też, co poprawić.

![Kontrola jakości z niespełnionymi regułami](screenshots/pl/06-quality-check.png)

*Kontrola jakości: lista reguł z podpowiedziami.*

## Języki, motywy i dotyk

- Polski i angielski (*Widok → Język*). Przy pierwszej wizycie studio używa języka przeglądarki.
- Motyw ciemny, jasny albo taki jak w systemie (*Widok → Motyw*).
- Na ekranie dotykowym przyciski mają co najmniej 44 px wysokości, malowanie kroków wybiera komórkę najbliższą palca, a oś czasu przewija się i powiększa gestami.

![Motyw jasny](screenshots/pl/07-light-theme.png)

*Motyw jasny.*

## Dostępność

- **Klawiatura.** Po sekwencerze poruszasz się strzałkami. Spacja lub `Enter` przełącza krok, a `V` włącza tryb głośności kroków. Piano roll ma kursor klawiaturowy. Sekcje i punkty automatyki też da się przesuwać z klawiatury.
- **Czytniki ekranu.** Studio ogłasza, co się zmieniło.
- **Kontrast.** Test jednostkowy sprawdza kolory względem WCAG AA w obu motywach. Testy w przeglądarce skanują też stronę narzędziem axe, w obu motywach i językach.
- **Fokus** jest zawsze widoczny, a spacja nie uruchamia odtwarzania, gdy fokus jest na przycisku.

## Skróty klawiszowe

Na Macu zamiast `Ctrl` naciśnij `⌘`.

| Klawisz | Działanie |
|---|---|
| `Spacja` | Odtwarzaj / stop |
| `Ctrl+Z` / `Ctrl+Shift+Z` | Cofnij / ponów |
| `Ctrl+C` / `Ctrl+V` / `Ctrl+D` | Kopiuj / wklej / duplikuj zaznaczoną sekcję |
| `Alt+←` / `Alt+→` | Przesuń sekcję |
| `Delete` | Usuń sekcję, na której jest fokus |
| `V` | Tryb głośności kroków w sekwencerze |
| `R` | Przytrzymaj, żeby rozkręcić silnik; na kroku hi-hatu w sekwencerze: rolla |

Pady:

| Klawisz | Pad | Klawisz | Pad | Klawisz | Pad |
|---|---|---|---|---|---|
| `B` | Blow-off | `O` | Palenie gumy | `T` | Redukcje |
| `S` | Pisk opon | `D` | Ręczny | `Y` | Bączek |
| `P` | Strzały | `I` | Rozruch | `N` | Klakson |
| `G` | Zmiana biegu | `J` | Przejazd | `E` | Syrena |
| `U` | Bulgot | `W` | Szept | `X` | Nitro |
| `K` | Pisk opony | `C` | Crash | `Q` | Drzwi |
| `F` | Flutter | `H` | Cowbell | `M` | Wycie skrzyni |
| `L` | Ogranicznik | `A` | Launch control | | |
