'use strict';
/* Słownik polski. Klucze muszą się zgadzać z lang-en.js (pilnuje tego test jednostkowy). */
Object.assign(DICT.pl, {
  'app.title': 'Phonk Drift Studio',
  'kind.intro': 'Intro', 'kind.build': 'Build-up', 'kind.drop': 'Drop', 'kind.break': 'Przerwa', 'kind.outro': 'Outro',
  'kindinfo.intro': 'Cicho i groźnie: bieg jałowy, drone, bicie serca, szepty i dwa „gazy" na końcu.',
  'kindinfo.build': 'Narastanie: auto przyspiesza z przerzutkami, rośnie riser, perkusja robi rolkę. Ostatni beat zostaje pusty.',
  'kindinfo.drop': 'Uderzenie: gra Twój wzór (kick, clap, hi-haty, 808, cowbell). Na początku crash.',
  'kindinfo.break': 'Oddech: cichy silnik, pisk opon, szepty. Napięcie bez perkusji.',
  'kindinfo.outro': 'Auto odjeżdża z efektem Dopplera, a utwór wygasa.',
  'trk.drums': 'Bębny', 'trk.bass': '808', 'trk.cow': 'Cowbell', 'trk.car': 'Auto', 'trk.atm': 'Klimat', 'trk.master': 'Master',
  'unit.bars.one': '{n} takt', 'unit.bars.few': '{n} takty', 'unit.bars.many': '{n} taktów',

  /* pasek menu */
  'menu.file': 'Plik', 'menu.edit': 'Edycja', 'menu.view': 'Widok', 'menu.presets': 'Presety', 'menu.help': 'Pomoc',
  'menu.new': 'Nowy projekt', 'menu.save': 'Zapisz projekt (.json)', 'menu.open': 'Otwórz projekt…', 'menu.share': 'Kopiuj link do projektu', 'menu.export': 'Eksport WAV…',
  'menu.undo': 'Cofnij', 'menu.redo': 'Ponów', 'menu.copysec': 'Kopiuj sekcję', 'menu.pastesec': 'Wklej sekcję', 'menu.dupsec': 'Duplikuj sekcję', 'menu.delsec': 'Usuń sekcję',
  'menu.moveleft': 'Przesuń sekcję w lewo', 'menu.moveright': 'Przesuń sekcję w prawo', 'menu.loopsec': 'Pętla na tej sekcji', 'menu.clearrange': 'Usuń zakres pętli', 'menu.random': 'Losuj wzór',
  'menu.language': 'Język', 'menu.theme': 'Motyw', 'theme.auto': 'Jak w systemie', 'theme.dark': 'Ciemny', 'theme.light': 'Jasny',
  'menu.zoomin': 'Przybliż oś czasu', 'menu.zoomout': 'Oddal oś czasu', 'menu.zoomfit': 'Dopasuj do okna',
  'menu.tutorial': 'Samouczek', 'menu.qc': 'Kontrola jakości utworu', 'menu.keys': 'Skróty klawiszowe',

  /* transport i etykiety */
  'lbl.bar': 'TAKT', 'lbl.time': 'CZAS', 'lbl.tempo': 'TEMPO', 'lbl.key': 'TONACJA', 'lbl.section': 'SEKCJA', 'lbl.out': 'WYJŚCIE',
  'lbl.bpm': 'Tempo BPM', 'lbl.keyl': 'Tonacja', 'lbl.loop': 'Tryb pętli', 'lbl.library': 'Biblioteka', 'lbl.mixer': 'Mikser',
  'loop.song': 'Pętla: utwór', 'loop.section': 'Pętla: sekcja', 'loop.range': 'Pętla: zakres', 'loop.off': 'Bez pętli',
  'loop.start': 'Początek pętli: takt {bar}. Strzałki przesuwają', 'loop.end': 'Koniec pętli: takt {bar}. Strzałki przesuwają',
  'key.minor': 'moll', 'proj.name': 'Nazwa projektu', 'proj.new': 'Nowy projekt', 'proj.untitled': 'Bez tytułu',
  'btn.export': 'Eksport WAV', 'btn.addsec': '+ Sekcja', 'btn.addauto': '+ Automatyka', 'arr.title': 'Aranżacja', 'arr.sections': 'Sekcje',
  'tip.default': 'Najedź na element, aby zobaczyć opis.',
  'tip.stop': 'Stop', 'tip.stopl': 'Stop', 'tip.play': 'Odtwarzaj (Spacja)', 'tip.pause': 'Zatrzymaj (Spacja)',
  'tip.loop': 'Tryb pętli: cały utwór, sekcja, zakres z linijki albo bez pętli', 'tip.pos': 'Pozycja: takt . uderzenie . szesnastka', 'tip.time': 'Czas od początku utworu',
  'tip.tempo': 'Tempo w BPM. Phonk drift: 130–150', 'tip.key': 'Tonacja molowa. Przesuwa bas, cowbell i drone', 'tip.cursec': 'Aktualnie grana sekcja',
  'tip.mmeter': 'Poziom wyjściowy (master)', 'tip.export': 'Renderuje cały utwór do pliku WAV (normalizacja do -1 dBFS)',
  'tip.addsec': 'Dodaje nową sekcję na końcu utworu', 'tip.addauto': 'Dodaje ścieżkę automatyki: filtr lub głośność zmieniają się w czasie',
  'tip.zoomin': 'Przybliż oś czasu (Ctrl/⌘ + kółko lub dwa palce)', 'tip.zoomout': 'Oddal oś czasu',
  'tip.mute': 'Wycisz ścieżkę', 'tip.solo': 'Solo: słychać tylko tę ścieżkę', 'tip.pan': 'Panorama: {name}', 'tip.db': 'Kliknij, aby wrócić do 0 dB',
  'tip.ruler': 'Kliknij: graj od tego taktu. Przeciągnij: ustaw zakres pętli', 'tip.looprange': 'Zakres pętli. Przeciągnij uchwyty, aby go zmienić',
  'tip.sec': '{name} ({kind}, {bars} takt.). Klik: zaznacz, dwuklik lub Enter: graj, przeciągnij: zmień kolejność, prawy brzeg: długość',
  'tip.clip.on': '{trk} w sekcji „{sec}": włączona. Klik przełącza.', 'tip.clip.off': '{trk} w sekcji „{sec}": wyłączona. Klik przełącza.',
  'tip.autolane': 'Kliknij pusty obszar, aby dodać punkt. Przeciągnij punkt, aby go zmienić. Dwuklik usuwa punkt.',
  'tip.preset': 'Wczytuje tempo, tonację, wzór i brzmienie',
  'sec.aria': '{name}, {kind}, {bars} takt., sekcja {pos} z {n}', 'clip.aria': '{trk} w sekcji {sec}',
  'mixer.level': 'Poziom: {name}', 'mixer.pan': 'Pan', 'mixer.mute': 'Wycisz: {name}', 'mixer.solo': 'Solo: {name}',

  /* automatyka */
  'auto.mlp': 'Master: filtr dolnoprzepustowy', 'auto.mhp': 'Master: filtr górnoprzepustowy', 'auto.mvol': 'Master: głośność',
  'auto.vol': 'Głośność: {name}', 'auto.lp': 'Filtr dolny: {name}',
  'auto.param': 'Parametr automatyki', 'auto.addpoint': 'Dodaj punkt', 'auto.remove': 'Usuń ścieżkę automatyki', 'auto.removed': 'Usunięto ścieżkę automatyki.', 'auto.added': 'Dodano ścieżkę automatyki: {name}.',
  'auto.point': '{name}, punkt w takcie {bar}, wartość {val}%. Strzałki zmieniają, Delete usuwa', 'auto.pointtip': 'Przeciągnij, strzałki zmieniają, Delete lub dwuklik usuwa', 'auto.ptremoved': 'Usunięto punkt.',

  /* edytor */
  'tab.seq': 'Sekwencer', 'tab.bass': 'Bas 808', 'tab.cow': 'Cowbell', 'tab.sound': 'Brzmienie', 'tab.eq': 'EQ', 'tab.eng': 'Silnik', 'tab.sec': 'Sekcja',
  'drum.kick': 'Kick', 'drum.clap': 'Clap', 'drum.hat': 'Hi-hat', 'drum.ohat': 'Open hat',
  'pat.label': 'Wzór', 'pat.choose': 'Wybierz wzór dla tej sekcji', 'pat.chip': 'Wzór {id}, {bars} takt.', 'pat.new': 'Nowy wzór (kopia bieżącego) dla tej sekcji', 'pat.len': 'Długość', 'pat.prev': 'Poprzednia strona', 'pat.next': 'Następna strona',
  'pat.page': 'Strona {p} z {n}', 'pat.delete': 'Usuń wzór', 'pat.deletetip': 'Usuwa ten wzór. Sekcje, które go używały, dostaną pierwszy z pozostałych', 'pat.usedby': 'Używany w: {list}',
  'scale.label': 'Skala', 'scale.phrygian': 'Frygijska', 'scale.minor': 'Moll naturalna', 'scale.harmonic': 'Moll harmoniczna', 'scale.dominant': 'Frygijska dominanta', 'scale.pentatonic': 'Pentatonika molowa',
  'seq.aria': 'Sekwencer perkusji. Strzałki przesuwają, Spacja przełącza krok, V zmienia głośność kroku', 'seq.cell': '{name}, takt {bar}, krok {step}: {state}', 'seq.on': 'włączony', 'seq.off': 'pusty', 'seq.vel': 'głośność {v}%',
  'seq.velmode': 'Głośność kroków', 'seq.velon': 'Tryb głośności: kliknięcie zmienia siłę uderzenia', 'seq.veloff': 'Tryb głośności wyłączony.', 'seq.swing': 'Swing', 'seq.human': 'Humanizacja',
  'tip.velmode': 'Włączony: klik w krok zmienia siłę uderzenia (100, 65, 35%, wyłączony). Skrót: V', 'tip.swing': 'Opóźnia co drugą szesnastkę: luźniejszy, „kołyszący" groove', 'tip.human': 'Losowa, powtarzalna zmiana czasu i siły uderzeń, żeby brzmiało mniej mechanicznie',
  'hint.seq': 'Kroki to szesnastki. Kliknij lub przeciągnij, aby malować. W trybie głośności klik zmienia siłę kroku. W trybie rolli hi-hatów (lub klawiszem R) klik upakowuje w kroku hi-hata od dwóch do sześciu szybkich uderzeń. Kick i clap uruchamiają sidechain na basie. Wzór gra w sekcjach z warstwą „Bębny" (Build-up ma własną, narastającą perkusję).',
  'hint.bass': 'Nuty tylko z wybranej skali. Nuta trwa do następnej. Klik w pustą kratkę dodaje nutę, klik w nutę usuwa ją. Z klawiatury: strzałki i Spacja. Półton nad prymą buduje niepokój.',
  'hint.cow': 'Krótka, powtarzalna fraza działa najlepiej: 3–6 nut na takt. Kliknij kratkę, aby dodać nutę, ponownie, aby ją usunąć. Z klawiatury: strzałki i Spacja.',
  'roll.aria': 'Piano roll: {track}. Strzałki poruszają kursorem, Spacja dodaje lub usuwa nutę', 'roll.focus': 'Piano roll. Strzałki poruszają kursorem, Spacja dodaje lub usuwa nutę.',
  'roll.pos': '{note}, takt {bar}, krok {step}: {state}', 'roll.has': 'jest nuta', 'roll.empty': 'pusto', 'roll.added': 'Dodano {note}, takt {bar}, krok {step}', 'roll.removed': 'Usunięto {note}, takt {bar}, krok {step}',
  'dev.bass': '808 Bass', 'dev.cow': 'Cowbell FX', 'dev.char': 'Charakter',
  'bass.type': 'Rodzaj 808', 'bass.classic': 'Klasyczny', 'bass.sub': 'Sub', 'bass.punch': 'Punch', 'bass.growl': 'Growl',
  'bass.classic.tip': 'Okrągły sinus z lekkim przesterem', 'bass.sub.tip': 'Czysty, długi sub bez przesteru', 'bass.punch.tip': 'Krótki, z kliknięciem i opadającą wysokością na początku', 'bass.growl.tip': 'Sinus plus dwie rozstrojone piły: warczący, agresywny bas',
  'k.decay': 'Zanik', 'k.drive': 'Przester', 'k.glide': 'Glide', 'k.delay': 'Delay', 'k.verb': 'Pogłos', 'k.unsettle': 'Niepokój', 'k.sc': 'Sidechain', 'k.sat': 'Saturacja',
  'tip.k.decay': 'Jak długo bas wybrzmiewa. Dłużej = cięższy bas', 'tip.k.bdrive': 'Zniekształcenie: dodaje harmoniczne, dzięki którym bas słychać na małych głośnikach', 'tip.k.glide': 'Poślizg wysokości między kolejnymi nutami basu',
  'tip.k.delay': 'Ping-pong delay co 3 szesnastki', 'tip.k.verb': 'Ilość pogłosu na cowbellu', 'tip.k.unsettle': 'Dudniący półton w dronie, chór z trytonem i szepty', 'tip.k.sc': 'Bas, cowbell i klimat robią miejsce kickowi', 'tip.k.sat': 'Miękkie przesterowanie całego miksu (master)',
  'hint.sound': 'Przeciągnij knob w górę lub w dół (Shift = precyzyjnie), kółko myszy i strzałki też działają, dwuklik przywraca wartość domyślną.',
  'eq.hp': 'Filtr dolny', 'eq.lo': 'Niskie', 'eq.mid': 'Środek', 'eq.hi': 'Wysokie', 'eq.lp': 'Filtr górny',
  'tip.eq.hp': 'Odcina basy poniżej tej częstotliwości (Hz)', 'tip.eq.lo': 'Półka niskich tonów (120 Hz), dB', 'tip.eq.mid': 'Środek pasma (1 kHz), dB', 'tip.eq.hi': 'Półka wysokich tonów (6 kHz), dB', 'tip.eq.lp': 'Odcina wysokie tony powyżej tej częstotliwości (Hz)',
  'hint.eq': 'Każda ścieżka ma własny korektor: filtr górnoprzepustowy, trzy pasma i filtr dolnoprzepustowy. Dwuklik na knobie przywraca ustawienie neutralne. Wytnij niskie tony z cowbella i klimatu, żeby zrobić miejsce basowi.',
  'eng.type': 'Rodzaj silnika', 'eng.v6': 'V6', 'eng.v8': 'V8', 'eng.i4': 'Rzędowa 4', 'eng.v12': 'V12', 'eng.rotary': 'Wankel',
  'eng.v6.tip': 'Sprawny, zwarty dźwięk (domyślny)', 'eng.v8.tip': 'Niski, bulgoczący, amerykański', 'eng.v12.tip': 'Gładki, wysoki, egzotyczny', 'eng.i4.tip': 'Cienki, wkręcający się jak Honda VTEC', 'eng.rotary.tip': 'Chropawy, wysoki pisk silnika Wankla',
  'eng.tach': 'Obrotomierz silnika', 'msg.engine': 'Silnik: {name}. Zmiana wchodzi od następnej sekcji z autem.',
  'pad.rev': 'REV', 'pad.blow': 'Blow-off', 'pad.screech': 'Pisk opon', 'pad.pops': 'Strzały', 'pad.whisper': 'Szept', 'pad.crash': 'Crash', 'pad.hit': 'Cowbell', 'pad.hold': 'przytrzymaj',
  'padtip.rev': 'Przytrzymaj: silnik rozkręca się do 7800 obr/min. Puść: blow-off i strzały', 'padtip.blow': 'Syk zaworu upustowego turbo', 'padtip.screech': 'Pisk opon w poślizgu', 'padtip.pops': 'Strzały z wydechu przy hamowaniu silnikiem',
  'padtip.whisper': 'Szept z pogłosem (kierunek losowy)', 'padtip.crash': 'Talerz crash', 'padtip.hit': 'Pojedyncze uderzenie cowbella',
  'hint.eng': 'Obrotomierz pokazuje obroty silnika z utworu i z pada REV. W utworze silnik gra w sekcjach z warstwą „Auto": bieg jałowy w Intro, przyspieszanie w Build-upie, pisk opon w Przerwie, odjazd w Outro. W dropie zwykle go wyłączamy, bo zajmuje pasmo basu. Każda sekcja może mieć własną scenę auta (rozruch, drift, przejazd obok, ogranicznik obrotów, launch control, redukcje, bączek), wybierzesz ją w zakładce Sekcja. Rodzaj silnika (Supra, Skyline, AE86, RX-7, V8...) wybierasz z listy.',
  'sec.name': 'Nazwa', 'sec.kind': 'Rodzaj', 'sec.len': 'Długość', 'sec.less': 'Mniej taktów', 'sec.more': 'Więcej taktów', 'sec.pattern': 'Wzór', 'sec.layers': 'Warstwy', 'sec.what': 'Co robi', 'sec.actions': 'Sekcja', 'sec.options': 'Opcje',
  'sec.play': 'Graj od tej sekcji', 'sec.loop': 'Pętla', 'sec.copy': 'Kopiuj', 'sec.dup': 'Duplikuj', 'sec.del': 'Usuń',
  'opt.fill': 'fill basu na końcu dropu', 'opt.roll': 'rolka hi-hatów co 4 takty',

  /* biblioteka */
  'br.presets': 'Presety', 'br.patterns': 'Wzory', 'br.random': 'Losuj wzór', 'br.empty': 'Pusty wzór', 'br.default': 'Wzór domyślny', 'br.tutorial': 'Samouczek',
  'br.tutnote': 'Interaktywne lekcje. Każda podświetla odpowiedni element i może wykonać krok za Ciebie.',

  /* komunikaty */
  'msg.lang': 'Język zmieniony.', 'msg.newproj': 'Nowy, pusty projekt.', 'msg.saved': 'Projekt zapisany do pliku.', 'msg.opened': 'Otwarto projekt: {name}', 'msg.undone': 'Cofnięto.', 'msg.redone': 'Ponowiono.',
  'msg.nothingundo': 'Nie ma czego cofać.', 'msg.nothingredo': 'Nie ma czego ponowić.', 'msg.offline': 'Gotowe do pracy offline.',
  'msg.exported': 'Wyeksportowano {dur} s. Szczyt przed normalizacją: {peak} dBFS.', 'msg.cancelled': 'Eksport anulowany.',
  'msg.copied': 'Skopiowano sekcję „{name}".', 'msg.nothingpaste': 'Schowek sekcji jest pusty. Najpierw skopiuj sekcję (Ctrl/⌘+C).', 'msg.pasted': 'Wklejono sekcję.', 'msg.toomany': 'Projekt ma już maksymalną liczbę sekcji (64).',
  'msg.onesec': 'Projekt musi mieć co najmniej jedną sekcję.', 'msg.deleted': 'Usunięto sekcję.', 'msg.moved': 'Sekcja „{name}" jest teraz na pozycji {pos} z {n}.', 'msg.looprange': 'Pętla: takty {a}–{b}.',
  'msg.patnew': 'Nowy wzór {id}.', 'msg.toomanypat': 'Maksymalnie 12 wzorów.', 'msg.patdeleted': 'Usunięto wzór {id}.', 'msg.scale': 'Skala: {name}. Nuty dopasowane do skali.',
  'msg.cleared': 'Wyczyszczono wzór.', 'msg.preset': 'Wczytano preset: {name}', 'msg.random': 'Wylosowano nowy wzór (seed {seed}).',
  'msg.linkcopied': 'Skopiowano link do projektu ({n} znaków).', 'msg.sharedopened': 'Otwarto projekt z linku.',
  'err.notproject': 'to nie jest projekt Phonk Studio', 'err.open': 'Nie udało się otworzyć projektu: {msg}', 'err.render': 'Błąd renderowania: {msg}', 'err.share': 'Nie udało się utworzyć linku: {msg}', 'err.badlink': 'Link do projektu jest uszkodzony albo zbyt duży.',

  /* okna dialogowe i eksport */
  'dlg.close': 'Zamknij', 'dlg.cancel': 'Anuluj', 'dlg.keys': 'Skróty klawiszowe',
  'busy.schedule': 'Układam nuty…', 'busy.render': 'Renderuję utwór…',
  'share.title': 'Link do projektu', 'share.manual': 'Przeglądarka nie pozwoliła skopiować automatycznie. Skopiuj link ręcznie:',
  'share.open.title': 'Otworzyć projekt z linku?', 'share.open.body': 'Link zawiera projekt „{name}" ({bpm} BPM, {bars} taktów). Otwarcie zastąpi bieżący projekt, ale możesz to cofnąć (Ctrl/⌘+Z).', 'share.open.yes': 'Otwórz projekt',
  'k.space': 'Odtwarzanie / pauza', 'k.undo': 'Cofnij', 'k.redo': 'Ponów', 'k.copy': 'Kopiuj, wklej, duplikuj zaznaczoną sekcję', 'k.move': 'Przesuń zaznaczoną sekcję w lewo lub w prawo', 'k.zoom': 'Zoom osi czasu (na ekranie dotykowym: dwa palce)',
  'k.rev': 'Przytrzymaj: rozkręć silnik (REV)', 'k.fx': 'Pady: blow-off, pisk opon, strzały, zmiana biegu, bulgot, rozruch, przejazd i inne efekty auta, szept, crash, cowbell', 'k.grid': 'Sekwencer: strzałki, Spacja = przełącz krok, V = głośność kroku', 'k.fine': 'Precyzyjne ruchy knobów i suwaków',

  /* samouczek */
  'tut.title': 'Samouczek', 'tut.lesson': 'Lekcja {i} z {n}', 'tut.done': '✓ zrobione', 'tut.close': 'Zamknij samouczek', 'tut.prev': 'Wstecz', 'tut.next': 'Dalej', 'tut.finish': 'Zakończ', 'tut.ok': 'Gotowe.', 'tut.finished': 'Samouczek ukończony. Powodzenia!',
  'qc.allok': 'Wszystko gra. Utwór spełnia zasady gatunku.', 'qc.some': 'Spełnione {n} z {total} zasad.', 'qc.note': 'To nie są reguły sztywne. Phonk lubi łamać zasady, ale warto to robić świadomie.', 'qc.pass': 'Spełnione', 'qc.fail': 'Do poprawy',
  'qc.tempo.t': 'Tempo 130–150 BPM', 'qc.tempo.h': 'Phonk drift leży w tym zakresie. Wolniej: Memphis, szybciej: bardziej euro-dance.',
  'qc.parts.t': 'Są intro, drop i outro', 'qc.parts.h': 'Utwór potrzebuje początku, kulminacji i zakończenia. Dodaj brakującą sekcję w oknie Aranżacja.',
  'qc.prebuild.t': 'Każdy drop poprzedza build-up lub przerwa', 'qc.prebuild.h': 'Bez narastania drop nie robi wrażenia. Wstaw przed nim sekcję Build-up.',
  'qc.dropbars.t': 'Dropy mają łącznie co najmniej 8 taktów', 'qc.dropbars.h': 'Za krótki drop nie zdąży „zaskoczyć". Celuj w 8 taktów na drop.',
  'qc.length.t': 'Długość 0:40–3:00 (teraz {len})', 'qc.length.h': 'Za krótki utwór to szkic, za długi traci napięcie bez zmian w aranżacji.',
  'qc.kick.t': 'Kick: na „raz" i 3–8 uderzeń w takcie', 'qc.kick.h': 'Kick na pierwszym kroku daje punkt zaczepienia, reszta ma być synkopowana, ale nie gęsta.',
  'qc.clap.t': 'Clap na 2 i 4 uderzeniu', 'qc.clap.h': 'To „werbel" gatunku: kroki 5 i 13 w pierwszym takcie.',
  'qc.hat.t': 'Hi-haty trzymają puls (≥12 w takcie)', 'qc.hat.h': 'Gęste hi-haty niosą groove i dają miejsce na rolki.',
  'qc.bassroot.t': '808 zaczyna od prymy', 'qc.bassroot.h': 'Pierwsza nuta basu = tonika (F). Reszta może iść w górę lub w półton.',
  'qc.bassn.t': '808 ma 2–6 nut w takcie', 'qc.bassn.h': 'Bas to fundament, nie melodia. Mniej nut = więcej miejsca na sub.',
  'qc.cown.t': 'Cowbell: 3–8 nut w takcie', 'qc.cown.h': 'Krótka, powtarzalna fraza zapada w pamięć. Za dużo nut rozmywa motyw.',
  'qc.unsettle.t': 'Niepokój ≥ 0,8', 'qc.unsettle.h': 'Dudniący półton, chór z trytonem i szepty robią klimat. Podnieś knob w zakładce Brzmienie.',
  'qc.sc.t': 'Sidechain ≥ 0,4', 'qc.sc.h': 'Bas i klimat muszą ustępować kickowi, inaczej miks „pływa".',
  'qc.ms.t': 'Żadna ścieżka nie jest wyciszona ani w solo', 'qc.ms.h': 'Przed eksportem odznacz M i S, bo wylądują w pliku.',
  'qc.master.t': 'Master nie powyżej 0 dB', 'qc.master.h': 'Zostaw zapas (headroom). Eksport i tak normalizuje do -1 dBFS.',
  'qc.dropcar.t': 'W dropie nie gra warstwa „Auto"', 'qc.dropcar.h': 'Silnik wchodzi w pasmo basu. Zostaw go na intro, build-up, przerwę i outro.',

  'les.intro.title': 'Jak działa phonk drift', 'les.intro.body': `<p>Phonk drift to <b>ciemny, hipnotyczny</b> gatunek: ciężki bas 808, powtarzalna melodia z cowbella, dużo ciszy i dźwięki aut. Tutaj złożysz go z warstw: <b>bębny, 808, cowbell, auto i klimat</b>, a potem dodasz <b>lead, klawisze, wokal i przejścia</b>, żeby powstał pełny utwór.</p>
      <div class="why">Zasada nr 1: <b>mało nut, dużo charakteru</b>. Utwory phonku trzymają jedną krótką frazę i zmieniają tylko napięcie wokół niej.</div>
      <p>Ten samouczek ma {n} krótkich lekcji. W każdej podświetlę element, którego dotyczy, i podpowiem, co zrobić. Przy większości lekcji możesz kliknąć przycisk akcji i zobaczyć efekt.</p>`,
  'les.tempo.title': 'Tempo i tonacja', 'les.tempo.act': 'Ustaw 140 BPM, F moll', 'les.tempo.body': `<p>Ustaw <b>tempo 130–150 BPM</b>. Standard to 140: wystarczająco szybko, by jechało, wystarczająco wolno, by bas miał miejsce.</p>
      <p>Tonacja <b>molowa</b> daje mroczny nastrój. Domyślnie F moll: F to bardzo niski, „brzuchaty" dźwięk dla 808. Dla mniejszych głośników wybierz wyższą (np. G lub A).</p>
      <div class="why">Wysokość 808 dobierz do głośników: poniżej ok. 40 Hz laptop i telefon go nie odtworzą, choć słuchawki tak.</div>`,
  'les.struct.title': 'Struktura utworu', 'les.struct.act': 'Wczytaj sprawdzoną strukturę', 'les.struct.body': `<p>Dobry kawałek ma <b>łuk napięcia</b>. Wzorzec, który działa:</p>
      <ul><li><b>Intro</b> (4 takty): cisza, bieg jałowy, szepty</li><li><b>Build-up</b> (4): auto przyspiesza, rośnie napięcie</li><li><b>Drop</b> (8): pełna energia, wchodzi bas i bębny</li><li><b>Przerwa</b> (4): oddech, pisk opon</li><li><b>Build-up 2 → Drop 2</b>: powtórka mocniejsza</li><li><b>Outro</b>: auto odjeżdża</li></ul>
      <div class="why">Drop działa tylko wtedy, gdy <b>przed nim jest ciszej</b>. Napięcie to kontrast, nie głośność.</div>
      <p>Klik w klip włącza lub wyłącza warstwę w sekcji. Przeciągnij prawy brzeg sekcji, aby zmienić długość, a samą sekcję, aby zmienić kolejność. Dwuklik zaczyna odtwarzanie.</p>`,
  'les.drums.title': 'Perkusja', 'les.drums.act': 'Wstaw wzór perkusji', 'les.drums.body': `<p>Kroki to szesnastki: <b>4 kroki = 1 uderzenie</b>. Zasady:</p>
      <ul><li><b>Clap</b> na 2 i 4 uderzeniu (kroki 5 i 13)</li><li><b>Kick</b> na „raz" oraz synkopowane uderzenia między clapami</li><li><b>Hi-haty</b> na każdym kroku, to nadaje puls</li><li><b>Open hat</b> raz na koniec taktu, jako „oddech"</li></ul>
      <div class="why">Nie kładź kicka tam, gdzie gra bas 808, jeśli chcesz uniknąć błota. Kick bywa krótki, 808 długi, a sidechain robi miejsce.</div>
      <p>Przycisk <b>Głośność kroków</b> (klawisz <kbd>V</kbd>) pozwala zmienić siłę uderzenia: ciche hi-haty między mocnymi dają „oddychający" groove. Swing i Humanizacja luzują sztywny rytm.</p>`,
  'les.bass.title': 'Bas 808', 'les.bass.act': 'Wstaw bas startowy', 'les.bass.body': `<p>Bas to <b>fundament utworu</b>. Zasady:</p>
      <ul><li>Zacznij od <b>prymy</b> (dolna nuta, F)</li><li>Gra <b>2–6 nut na takt</b>. Nuta trwa aż do następnej</li><li>Półton nad prymą (F → F#) <b>robi niepokój</b></li><li>Ostatnia nuta taktu może skoczyć w górę, to zapowiedź powtórki</li></ul>
      <div class="why">Jeśli bas jest za gęsty, brzmi jak „bzyczenie". Pozwól mu wybrzmieć.</div>
      <p>Klik w pustą kratkę dodaje nutę, klik w początek nuty usuwa ją. W zakładce Brzmienie wybierzesz rodzaj 808 (Klasyczny, Sub, Punch, Growl), a nad pianino rollem skalę.</p>`,
  'les.cow.title': 'Melodia cowbella', 'les.cow.act': 'Wstaw melodię startową', 'les.cow.body': `<p>Cowbell to <b>hak</b>, który zostaje w głowie. Zasady:</p>
      <ul><li><b>3–8 nut na takt</b>, krótka powtarzalna fraza</li><li>Trzymaj się nut skali: prymy, półtonu, kwarty</li><li>Rytm <b>3-3-2</b> (kroki 1, 4, 7) brzmi jak „odjazd"</li><li>Pogłos i delay (w zakładce Brzmienie) dodają głębi</li></ul>
      <div class="why">Pozwól cowbellowi grać <b>tę samą frazę przez cały drop</b>. Zmiany robi się przez dodawanie i odejmowanie warstw, nie przez zmianę nut.</div>`,
  'les.engine.title': 'Silnik i auto', 'les.engine.body': `<p>Dźwięki auta to <b>przyprawa, nie danie główne</b>. Wchodzą tam, gdzie bębny milczą:</p>
      <ul><li><b>Intro</b>: bieg jałowy i dwa „gazy"</li><li><b>Build-up</b>: przyspieszanie z przerzutkami</li><li><b>Przerwa</b>: pisk opon</li><li><b>Outro</b>: odjazd z efektem Dopplera</li></ul>
      <div class="why">W dropie wyłącz warstwę „Auto". Silnik zajmuje to samo pasmo co bas i robi chaos.</div>
      <p><b>Wypróbuj teraz:</b> przytrzymaj pad <b>REV</b> (lub klawisz <kbd>R</kbd>), a potem puść: usłyszysz blow-off turbo i strzały z wydechu. Rodzaj silnika (V6, V8, rzędowa 4, V12, Wankel) wybierzesz nad padami.</p>`,
  'les.sound.title': 'Niepokój i brzmienie', 'les.sound.act': 'Podkręć niepokój', 'les.sound.body': `<p>Niepokój tworzą trzy rzeczy:</p>
      <ul><li><b>Półton</b>: dron z dwóch dźwięków o sekundę mniejszej, dudni i drażni</li><li><b>Tryton</b>: chór F + Gb + B, interwał uznawany kiedyś za „diabelski"</li><li><b>Szepty</b> w pogłosie, na krawędzi słyszalności</li></ul>
      <p>Knob <b>Niepokój</b> wzmacnia wszystkie trzy naraz. Dla <b>basu</b> przesuwaj Przester (słyszalność na małych głośnikach) i Zanik (długość nuty).</p>
      <div class="why">Przeciągnij knob w górę lub w dół, Shift = precyzyjnie, dwuklik = wartość domyślna.</div>`,
  'les.vary.title': 'Warianty, pętle i automatyka', 'les.vary.body': `<p>Drugi drop nie musi brzmieć tak samo jak pierwszy:</p>
      <ul><li><b>Wzory</b>: w zakładce Sekwencer kliknij <b>+</b>, aby zrobić nowy wzór dla zaznaczonej sekcji. Wzór może mieć 1, 2, 4 lub 8 taktów</li><li><b>Pętla</b>: przeciągnij po linijce, aby wyznaczyć zakres do ćwiczenia</li><li><b>Automatyka</b>: <b>+ Automatyka</b> dodaje ścieżkę, na której rysujesz zmianę filtra lub głośności w czasie, np. otwierany filtr przed dropem</li><li><b>Kopiuj/wklej</b>: Ctrl/⌘+C, V, D na zaznaczonej sekcji. Sekcje przeciągniesz, żeby zmienić ich kolejność</li></ul>
      <div class="why">Filtr, który <b>otwiera się</b> przez build-up, to najtańszy sposób na napięcie.</div>`,
  'les.mix.title': 'Miks', 'les.mix.body': `<p>Miks to <b>kolejność ważności</b>. Zacznij od kicka i basu, potem dodawaj resztę:</p>
      <ul><li><b>Bas</b> i <b>kick</b> są najgłośniejsze, ale nie czerwone</li><li><b>Cowbell</b> siedzi nad nimi, ale nie ostro</li><li><b>Klimat</b> ledwo słyszalny, tak by zniknął po wyciszeniu</li><li>Mierniki powinny dochodzić do <b>żółtego</b>, rzadko do czerwonego</li></ul>
      <div class="why">Zostaw zapas: <b>master na 0 dB lub niżej</b>. Eksport sam doprowadzi głośność do -1 dBFS.</div>
      <p>Użyj <b>S</b> (solo), aby usłyszeć jedną warstwę, i <b>M</b> (mute), aby sprawdzić, czego brakuje. Przed eksportem odznacz oba. Zakładka <b>EQ</b> pozwala wyciąć niskie tony z cowbella i klimatu.</p>`,
  'les.export.title': 'Eksport i udostępnianie', 'les.export.body': `<p>Klik <b>Eksport WAV</b> renderuje cały utwór (z paskiem postępu) i pobiera plik bez utraty jakości. Do dalszej obróbki weź WAV, do publikacji skonwertuj na MP3.</p>
      <div class="why"><b>Prawa autorskie:</b> wszystkie dźwięki powstają tu syntezą, więc nie ma w nich cudzych sampli. Dla własnych nagrań aut użyj tylko takich, do których masz prawa.</div>
      <p>Zapisz projekt (<b>Plik → Zapisz projekt</b>) albo skopiuj <b>link do projektu</b>: cały utwór mieści się w adresie, więc możesz go komuś wysłać.</p>`,
  'les.qc.title': 'Kontrola jakości', 'les.qc.body': '',
  /* ===== v4: biblioteka brzmień, nowe ścieżki, silniki, przejścia ===== */
  'trk.lead': 'Lead', 'trk.keys': 'Klawisze', 'trk.vox': 'Wokal', 'trk.fx': 'Przejścia', 'trk.fx.short': 'FX',
  'tab.carfx': 'Efekty auta', 'tab.lead': 'Lead', 'tab.keys': 'Klawisze', 'tab.vox': 'Wokal',
  'drum.snare': 'Snare', 'drum.rim': 'Rimshot', 'drum.shaker': 'Shaker', 'drum.perc': 'Perkusjonalia',
  'cfx.blow': 'Blow-off', 'cfx.burble': 'Bulgot', 'cfx.chirp': 'Pisk opony', 'cfx.shift': 'Zmiana biegu',
  'hint.carfx': 'Efekty auta zagrane w rytm: blow-off turbiny, seria strzałów z wydechu, krótki pisk opony i zmiana biegu. Siła kroku działa jak w sekwencerze. Grają w sekcjach z warstwą „Auto".',
  'hint.lead': 'Melodia prowadząca nad cowbellem. Nuta trwa do następnej. Mniej znaczy więcej: 3–6 nut na takt, najlepiej fraza, która odpowiada cowbellowi. Rodzaj brzmienia wybierzesz w zakładce Brzmienie.',
  'hint.keys': 'Każda nuta to akord zbudowany ze stopni wybranej skali (rodzaj akordu ustawisz w zakładce Brzmienie). Nuta trwa do następnej. Wystarczą 1–2 akordy na takt.',
  'hint.vox': 'Syntezowany głos (formanty). Krótkie frazy brzmią jak sampel wokalny, długie nuty jak chór. „Chop" tnie głos na krótkie uderzenia.',
  'dev.kit': 'Zestaw perkusji', 'dev.lead': 'Lead', 'dev.keys': 'Klawisze', 'dev.vox': 'Wokal',
  'kit.kick': 'Kick', 'kit.snare': 'Snare', 'kit.clap': 'Clap', 'kit.hat': 'Hi-hat', 'kit.perc': 'Perkusjonalia',
  'kick.classic': 'Klasyczny', 'kick.punch': 'Punch', 'kick.deep': 'Głęboki', 'kick.hard': 'Twardy', 'kick.soft': 'Miękki',
  'snare.tight': 'Zwarty', 'snare.snap': 'Snap', 'snare.dark': 'Ciemny', 'snare.trap': 'Trap',
  'clap.classic': 'Klasyczny', 'clap.tight': 'Zwarty', 'clap.wide': 'Szeroki', 'clap.trap': 'Trap',
  'hat.crisp': 'Ostry', 'hat.dark': 'Ciemny', 'hat.metal': 'Metaliczny', 'hat.air': 'Powietrzny',
  'perc.tom': 'Tom', 'perc.conga': 'Conga', 'perc.bongo': 'Bongo', 'perc.block': 'Blok',
  'bass.dist': 'Przester', 'bass.boom': 'Boom', 'bass.reese': 'Reese', 'bass.fm': 'FM',
  'bass.dist.tip': 'Mocno przesterowany: widoczny nawet na małych głośnikach', 'bass.boom.tip': 'Hybryda kicka i 808: wysokość opada długo z wysokiego tonu, ciężkie uderzenie', 'bass.reese.tip': 'Trzy rozstrojone piły z falującym filtrem: szeroki, mroczny bas', 'bass.fm.tip': 'Sinus z metalicznym „klankiem" na początku nuty',
  'cow.type': 'Rodzaj cowbella', 'cow.classic': 'Klasyczny', 'cow.dark': 'Ciemny', 'cow.bright': 'Jasny', 'cow.bell': 'Dzwonek', 'cow.wood': 'Drewno', 'cow.ring': 'Dzwoniący',
  'lead.type': 'Rodzaj leadu', 'lead.saw': 'Piła', 'lead.square': 'Prostokąt', 'lead.pluck': 'Pluck', 'lead.bell': 'Dzwon', 'lead.sine': 'Sinus', 'lead.scream': 'Krzyk',
  'keys.type': 'Rodzaj klawiszy', 'keys.pad': 'Pad', 'keys.epiano': 'E-piano', 'keys.organ': 'Organy', 'keys.strings': 'Smyczki', 'keys.stab': 'Stab',
  'vox.type': 'Rodzaj głosu', 'vox.aah': 'Aah', 'vox.ooh': 'Ooh', 'vox.eeh': 'Eeh', 'vox.chop': 'Chop',
  'chord.label': 'Akord', 'chord.single': 'Pojedyncza', 'chord.power': 'Kwinta', 'chord.triad': 'Trójdźwięk', 'chord.seventh': 'Septakord', 'chord.sus': 'Sus',
  'k.gate': 'Długość', 'tip.k.gate': 'Jak długo trzyma się nuta względem swojej długości w siatce', 'tip.k.sdelay': 'Ilość delaya (ping-pong) na tej ścieżce', 'tip.k.sverb': 'Ilość pogłosu na tej ścieżce',
  'eng.grp.jp': 'Japońskie', 'eng.grp.us': 'Amerykańskie', 'eng.grp.eu': 'Europejskie', 'eng.grp.gen': 'Ogólne',
  'eng.ae86': 'Toyota AE86 · 4A-GE (R4)', 'eng.ae86.tip': 'Wolnossący rzędowy czterocylindrowiec z Initial D: cienki, rwący, wysokie obroty',
  'eng.sr20': 'Nissan Silvia · SR20DET (R4 turbo)', 'eng.sr20.tip': 'Klasyk driftu: turbo R4, syk i szybkie strzały',
  'eng.k20': 'Honda · K20 VTEC (R4)', 'eng.k20.tip': 'Po ok. 5800 obr/min wchodzi drugi profil krzywek: dźwięk gwałtownie jaśnieje',
  'eng.rb26': 'Nissan Skyline GT-R · RB26DETT (R6 twin-turbo)', 'eng.rb26.tip': 'Gładki, ciężki R6 z podwójnym turbo i mocnymi strzałami',
  'eng.jz2': 'Toyota Supra · 2JZ-GTE (R6 turbo)', 'eng.jz2.tip': 'Legenda: pełny, aksamitny R6 z turbiną',
  'eng.vr38': 'Nissan GT-R R35 · VR38DETT (V6 twin-turbo)', 'eng.vr38.tip': 'Nowoczesny V6 z dwiema turbinami: gruby, techniczny, zdecydowany',
  'eng.b13': 'Mazda RX-7 · 13B (Wankel)', 'eng.b13.tip': 'Dwuwirnikowy: chropawy, wysoki, z bardzo głośnymi strzałami',
  'eng.ej20': 'Subaru Impreza · EJ20 (bokser)', 'eng.ej20.tip': 'Nierówny „bulgot" boksera, charakterystyczny rytm zapłonów',
  'eng.ls3': 'Chevrolet Camaro · LS3 (V8)', 'eng.ls3.tip': 'Niski, głęboki, amerykański V8 z nieregularnym pomrukiem',
  'eng.v8flat': 'Ferrari · V8 flat-plane', 'eng.v8flat.tip': 'Płaski wał: wysoki, rwący wrzask zamiast pomruku',
  'eng.flat6': 'Porsche 911 · bokser R6', 'eng.flat6.tip': 'Charakterystyczny, „suchy" dźwięk sześciocylindrowego boksera',
  'eng.v10': 'Lamborghini · V10', 'eng.v10.tip': 'Wysoki, zwarty i ostry, jak mały V12',
  'pad.shift': 'Zmiana biegu', 'pad.burble': 'Bulgot', 'pad.chirp': 'Pisk opony', 'pad.flutter': 'Flutter', 'pad.burnout': 'Palenie gumy', 'pad.handbrake': 'Ręczny', 'pad.start': 'Rozruch', 'pad.passby': 'Przejazd',
  'padtip.shift': 'Stuknięcie skrzyni, syk i kopnięcie w obrotach', 'padtip.burble': 'Seria strzałów z wydechu', 'padtip.chirp': 'Krótki pisk opony przy złapaniu przyczepności', 'padtip.flutter': 'Trzepot turbiny po odpuszczeniu gazu',
  'padtip.burnout': 'Dymienie opon: gumowy pisk i szum', 'padtip.handbrake': 'Zapadki ręcznego i poślizg tyłu', 'padtip.start': 'Rozrusznik, zapłon, przegazówka i wolne obroty', 'padtip.passby': 'Przejazd obok z efektem Dopplera',
  'sec.car': 'Scena auta', 'sec.fx': 'Przejścia', 'sec.fxin': 'Efekt na wejściu w sekcję', 'sec.fxout': 'Efekt na końcu sekcji',
  'scene.auto': 'Automatyczna (wg rodzaju sekcji)', 'scene.idle': 'Bieg jałowy', 'scene.start': 'Rozruch', 'scene.cruise': 'Spokojna jazda', 'scene.pull': 'Przyspieszanie', 'scene.drift': 'Drift', 'scene.passby': 'Przejazd obok',
  'fxin.none': 'Wejście: brak', 'fxin.impact': 'Wejście: uderzenie', 'fxin.crash': 'Wejście: crash', 'fxin.down': 'Wejście: downlifter', 'fxin.boom': 'Wejście: boom',
  'fxout.none': 'Koniec: brak', 'fxout.riser': 'Koniec: riser', 'fxout.reverse': 'Koniec: odwrócony pogłos', 'fxout.roll': 'Koniec: werbel narastający',
  'les.full.title': 'Pełny utwór: wszystkie ścieżki',
  'les.full.act': 'Wczytaj pełny utwór',
  'les.full.body': `<p>Do tej pory budowałeś szkielet. Teraz dodaj to, co robi z niego <b>gotowy, oryginalny kawałek</b>:</p>
      <ul><li><b>Lead</b> i <b>Klawisze</b>: melodia i akordy w zakładkach o tych nazwach (rodzaj brzmienia i akordu w zakładce Brzmienie)</li><li><b>Wokal</b>: syntezowany głos, „chop" brzmi jak pocięty sampel</li><li><b>Przejścia</b>: w panelu sekcji wybierz efekt na wejściu (uderzenie, downlifter, boom) i na końcu (riser, odwrócony pogłos, narastający werbel)</li><li><b>Scena auta</b>: każda sekcja może mieć inny przebieg silnika: rozruch, przyspieszanie, drift, przejazd obok</li><li><b>Silnik</b>: Supra, Skyline, RX-7, AE86, V8... każdy brzmi inaczej</li></ul>
      <div class="why">Zasada: <b>jedna rzecz naraz na pierwszym planie</b>. Gdy gra lead, cowbell schodzi do tła; w przerwie zostają klawisze i głos.</div>
      <p>Presety „full track" w bibliotece pokazują gotowe połączenie wszystkich ścieżek.</p>`,
  /* wzory perkusji */
  'dp.label': 'Wzór perkusji', 'dp.choose': 'Wybierz…', 'dp.tip': 'Zastępuje rzędy perkusji tego wzoru gotowym groove\'em. 808, cowbell i pozostałe ścieżki zostają bez zmian, a Cofnij przywraca starą perkusję.', 'dpg.phonk': 'Phonk i drift', 'dpg.trap': 'Trap i hip-hop', 'dpg.club': 'Klub i inne', 'msg.dp': 'Wczytano wzór perkusji: {name}', 'dp.drift': 'Drift klasyczny', 'dp.touge': 'Touge (agresywny)', 'dp.memphis': 'Memphis', 'dp.halftime': 'Half-time', 'dp.funk': 'Funk (tamborzão)', 'dp.rave': 'Rave (podwójny kick)', 'dp.roll': 'Roll hi-hatów', 'dp.dark': 'Dark drift', 'dp.trap': 'Trap', 'dp.traproll': 'Trap z rollami', 'dp.bounce': 'Trap bounce', 'dp.drill': 'Drill', 'dp.plug': 'Plug', 'dp.boombap': 'Boom bap', 'dp.lofi': 'Lo-fi', 'dp.house': 'House 4/4', 'dp.techno': 'Techno', 'dp.dnb': 'Drum & bass', 'dp.garage': 'UK garage 2-step', 'dp.reggaeton': 'Reggaeton (dembow)', 'dp.breakbeat': 'Breakbeat', 'dp.dubstep': 'Dubstep half-time',
  /* wzory basu 808 */
  'bp.label': 'Wzór basu', 'bp.choose': 'Wybierz…', 'bp.tip': 'Zastępuje nuty 808 tego wzoru gotową linią. Nuty przyciągają się do bieżącej skali, perkusja i pozostałe ścieżki zostają bez zmian, a Cofnij przywraca starą linię.', 'bpg.phonk': 'Phonk i drift', 'bpg.trap': 'Trap i hip-hop', 'bpg.club': 'Klub i inne', 'msg.bp': 'Wczytano wzór basu: {name}', 'bp.drift': 'Drift klasyczny', 'bp.touge': 'Touge (napędowy)', 'bp.memphis': 'Memphis', 'bp.halftime': 'Half-time sub', 'bp.funk': 'Funk (tamborzão)', 'bp.rave': 'Rave (ósemki)', 'bp.gallop': 'Galop (szesnastki)', 'bp.dark': 'Dark drift', 'bp.trap': 'Trap', 'bp.climb': 'Trap z podejściem', 'bp.bounce': 'Trap bounce', 'bp.drill': 'Drill', 'bp.plug': 'Plug', 'bp.boombap': 'Boom bap', 'bp.lofi': 'Lo-fi', 'bp.house': 'House (offbeat)', 'bp.techno': 'Techno (toczący)', 'bp.dnb': 'Drum & bass', 'bp.garage': 'UK garage 2-step', 'bp.reggaeton': 'Reggaeton (dembow)', 'bp.breakbeat': 'Breakbeat', 'bp.dubstep': 'Dubstep half-time',
  /* v5: biblioteki nut, style, rolle */
  'cp.label': 'Wzór cowbella', 'lp.label': 'Wzór leadu', 'kp.label': 'Wzór klawiszy', 'vp.label': 'Wzór wokalu', 'np.tip': 'Zastępuje nuty tej ścieżki w bieżącym wzorze gotową linią. Nuty przyciągają się do bieżącej skali, pozostałe ścieżki zostają bez zmian, a Cofnij przywraca starą linię.', 'msg.np': 'Wczytano wzór: {name}', 'lbl.style': 'Styl', 'style.choose': 'Wybierz…', 'tip.style': 'Jeden wybór ustawia tempo, skalę, silnik, brzmienia i wzory wszystkich ścieżek oraz scenę auta w dropach. Dotyczy wszystkich wzorów projektu; Cofnij przywraca poprzedni projekt.', 'msg.style': 'Zastosowano styl: {name}', 'seq.rollmode': 'Rolle hi-hatów', 'tip.rollmode': 'Kliknij krok hi-hata, aby przełączać jego roll: ×2, ×3, ×4, ×6, potem wyłączony. Roll upakowuje tyle szybkich uderzeń w jednym kroku. Skrót: R na wybranym kroku hi-hata.', 'seq.roll': 'roll ×{n}', 'cp.drift': 'Drift klasyczny', 'cp.tresillo': 'Tresillo (3-3-2)', 'cp.call': 'Zawołanie', 'cp.eighths': 'Ósemki', 'cp.sparse': 'Rzadki', 'cp.descend': 'Opadający', 'cp.gallop': 'Galop', 'cp.bounce': 'Bounce', 'cp.offbeat': 'Trap offbeat', 'cp.triplet': 'Trap triolowy', 'cp.drill': 'Drill', 'cp.house': 'House (offbeat)', 'cp.techno': 'Techno', 'cp.reggaeton': 'Reggaeton', 'lp.hook': 'Hook', 'lp.siren': 'Syrena', 'lp.stab': 'Stabsy', 'lp.arp': 'Arpeggio', 'lp.pulse': 'Puls', 'lp.dark': 'Mroczna melodia', 'lp.pluck': 'Trap pluck', 'lp.bell': 'Melodia dzwonków', 'lp.rave': 'Rave stabsy', 'lp.acid': 'Acid', 'kp.pad': 'Progresja padów', 'kp.prog': 'Progresja akordów', 'kp.long': 'Długie akordy', 'kp.memphis': 'Memphis', 'kp.half': 'Akordy półnutowe', 'kp.pluck': 'Akordy szarpane', 'kp.stabs': 'Stabsy akordowe', 'kp.house': 'House stabsy', 'vp.hook': 'Hook', 'vp.chant': 'Śpiew', 'vp.call': 'Pytanie i odpowiedź', 'vp.long': 'Długie nuty', 'vp.chops': 'Chopy', 'vp.adlib': 'Ad-lib', 'vp.rise': 'Narastający', 'vp.stacc': 'Staccato', 'st.drift': 'Drift klasyczny', 'st.touge': 'Touge', 'st.memphis': 'Memphis', 'st.halftime': 'Half-time', 'st.funk': 'Funk (tamborzão)', 'st.rave': 'Rave', 'st.dark': 'Dark drift', 'st.trap': 'Trap', 'st.drill': 'Drill', 'st.plug': 'Plug', 'st.boombap': 'Boom bap', 'st.house': 'House', 'st.techno': 'Techno', 'st.dnb': 'Drum & bass',
  /* v6: więcej aut */
  'eng.s2000': 'Honda S2000 · F20C (R4)', 'eng.s2000.tip': 'Wolnossący krzykacz do 9000 obr./min: cienki, jasny, z ostrym wejściem VTEC', 'eng.evo': 'Mitsubishi Evo · 4G63 (R4 turbo)', 'eng.evo.tip': 'Rajdowy turbo R4: szorstki i nierówny, z gwizdem turbiny i strzałami antylagu', 'eng.vq35': 'Nissan 350Z · VQ35DE (V6)', 'eng.vq35.tip': 'Wolnossący V6: pełny, gładki warkot z lekkim basem na dole', 'eng.r26b': 'Mazda 787B · R26B (4 wirniki)', 'eng.r26b.tip': 'Czterowirnikowy Wankel z Le Mans: przeszywający wrzask, prawie bez basu', 'eng.hemi': 'Dodge Challenger · Hemi (V8)', 'eng.hemi.tip': 'Muscle car: ciężki, nierówny łomot i głęboki bas', 'eng.coyote': 'Ford Mustang · Coyote 5.0 (V8)', 'eng.coyote.tip': 'Nowoczesny V8: równiejszy od LS3, z jaśniejszą górą', 'eng.hellcat': 'Dodge Hellcat · 6.2 (V8 kompresor)', 'eng.hellcat.tip': 'V8 z kompresorem: gruby bas i charakterystyczne wycie kompresora', 'eng.viper': 'Dodge Viper · V10 8.4', 'eng.viper.tip': 'Gigantyczny V10: bardzo niski, gruby i rzężący', 'eng.audi5': 'Audi RS3 · 2.5 TFSI (R5 turbo)', 'eng.audi5.tip': 'Pięciocylindrowiec: nierówny, śpiewny rytm zapłonów i turbo', 'eng.s54': 'BMW M3 E46 · S54 (R6)', 'eng.s54.tip': 'Wolnossący R6 do 8000 obr./min: jedwabisty, jasny, z wysokim wyciem', 'eng.amgv8': 'Mercedes-AMG · 4.0 (V8 biturbo)', 'eng.amgv8.tip': 'Hot-vee V8: szczekający, agresywny, pełen strzałów', 'eng.f12': 'Ferrari · V12 (F140)', 'eng.f12.tip': 'Wolnossący V12: długie, wysokie wycie jak opera', 'eng.vr6': 'Volkswagen Golf · VR6', 'eng.vr6.tip': 'Wąski V6: ciepły, trochę zbity i charakterystyczny warkot', 'eng.w16': 'Bugatti · W16 (4 turbiny)', 'eng.w16.tip': 'Szesnaście cylindrów i cztery turbiny: gruby, jedwabisty szum i potężny świst', 'eng.i3': 'Toyota GR Yaris · G16E (R3 turbo)', 'eng.i3.tip': 'Trzycylindrowiec: nierówny, terkoczący, z turbiną',
  'scene.limiter': 'Ogranicznik obrotów', 'scene.launch': 'Launch control', 'scene.downshift': 'Redukcje (heel-toe)', 'scene.donut': 'Bączek',
  'pad.limiter': 'Ogranicznik', 'padtip.limiter': 'Silnik odbija się od ogranicznika obrotów: szybkie „ba-ba-ba-ba”', 'pad.launch': 'Launch control', 'padtip.launch': 'Wysokie obroty z antylagiem, a potem ostry start z poślizgiem', 'pad.downshift': 'Redukcje', 'padtip.downshift': 'Hamowanie silnikiem: kolejne redukcje z międzygazem i bulgotem', 'pad.donut': 'Bączek', 'padtip.donut': 'Palenie gumy w kółko: pisk opon krąży po panoramie', 'pad.horn': 'Klakson', 'padtip.horn': 'Dwutonowy klakson samochodowy', 'pad.siren': 'Syrena', 'padtip.siren': 'Policyjna syrena z falującym tonem', 'pad.nitro': 'Nitro', 'padtip.nitro': 'Syk zaworu nitro i wznoszący się gwizd', 'pad.door': 'Drzwi', 'padtip.door': 'Trzaśnięcie drzwiami auta', 'pad.gearwhine': 'Wycie skrzyni', 'padtip.gearwhine': 'Prostozębna skrzynia: ton rośnie wraz z prędkością',
});
