# All features of Phonk Drift Studio

🇬🇧 English · [🇵🇱 Polski](features.pl.md)

Part of [Phonk Drift Studio](../README.md).

## Timeline

- Nine tracks: drums, 808, cowbell, lead, keys, vocal, transitions, car and ambience.
- Sections: intro, build-up, drop, break and outro. Click a clip to turn a layer on or off.
- Drag a section to move it (on a touch screen press and hold it first), or drag its edge to change its length.
- Sections can be copied, pasted and duplicated.
- Zoom with `Ctrl`/`⌘` and the mouse wheel, or with two fingers.
- **Loop range.** Drag across the ruler to set it and drag the handles to correct it. Click the ruler to start playing from that bar.
- **Automation lanes.** Draw filter sweeps and volume changes over the whole song: low-pass, high-pass and volume of the master, and volume and low-pass of every track.

## Patterns and editors

- Several patterns (A, B and so on) of 1, 2, 4 or 8 bars. Each section uses the one you choose, so a drop can have its own version.
- Strength of every step, swing and humanisation.
- **Step sequencer** with eight drum rows: kick, snare, clap, hi-hat, open hat, rimshot, shaker and percussion.
- **Hi-hat rolls** (×2, ×3, ×4, ×6), set with the **Hi-hat roll** button or the `R` key on a selected hi-hat step.
- **Piano rolls** for the 808, cowbell, lead, keys and vocal, with five scales: Phrygian, minor, harmonic minor, dominant and pentatonic. When you change the scale, existing notes move to it.
- **Car FX grid** for blow-off, burble, tyre chirp and gear shift in rhythm.

![Car effects grid](screenshots/en/11-car-fx.png)

*Car FX: blow-off, burble, tyre chirp and gear shift in rhythm.*

## Styles and pattern libraries

- **14 styles:** from drift and Memphis to drill, house and drum & bass. A style sets the tempo, scale, engine, sounds, patterns of every track and the car in the drops. *Undo* brings the previous project back.
- **22 drum patterns:** phonk and drift, trap and hip-hop, house, techno, drum & bass, garage, reggaeton, breakbeat and more, each with a typical tempo. A pattern replaces only the drum rows, so the 808 and cowbell stay.
- **22 bass patterns** in the same families, matched to the current scale.
- Libraries for the cowbell (14), lead (10), keys (8) and vocal (8).
- **9 presets,** three of them full tracks.

## Sounds

Everything is synthesised and nothing is sampled.

| Instrument | Kinds |
|---|---|
| Kick | 5 |
| Snare, clap, hi-hat, percussion | 4 of each |
| 808 bass | 8: classic, sub, punch, growl, distorted, boom, reese, FM |
| Cowbell | 6: classic, dark, bright, bell, wood, ringing |
| Lead | 6 |
| Keys | 5, with chord modes |
| Vocal | 4: aah, ooh, eeh, chop |

![Sound library: kit, 808, cowbell, lead, keys and vocal types](screenshots/en/09-sound-library.png)

*Sound: click a kind to hear it.*

## Engines and car scenes

- **32 engines in four groups** (Japanese, American, European and generic). Among them: Toyota AE86 4A-GE, Nissan SR20DET and RB26DETT, 2JZ-GTE, Honda K20 and S2000 with VTEC (the sound gets brighter above the switch-over), Mazda 13B and the four-rotor R26B, Subaru EJ20, Mitsubishi Evo 4G63, Chevrolet LS3, Dodge Hemi, a supercharged Hellcat, Viper V10, Ferrari V8 and V12, five-cylinder Audi, BMW S54, Mercedes-AMG V8, Bugatti W16 and the three-cylinder GR Yaris.
- **Tachometer and 24 pads,** each on its own key (see [Keyboard shortcuts](#keyboard-shortcuts)). Hold **REV** to rev the engine live.
- **Car scenes.** Each section can have its own: start-up, idle, cruising, acceleration, drift, pass-by, rev limiter, launch control, downshifts or donuts. *Automatic* picks one by the type of the section.

The names of cars and engines only describe the character of a sound. The sounds are made in the studio and are not recordings of these cars.

## Transitions

A separate track adds an effect when a section starts (impact, crash, downlifter, boom) and when it ends (riser, reverse swell, snare roll). You set it in the **Section** tab.

![Section panel with car scene and transition effects](screenshots/en/10-transitions.png)

*Section: car scene and transitions.*

## Mixer

- Volume in dB, panorama, mute, solo and level meters
- Five EQ controls on every track
- Master bus with saturation and sidechain

![Per-track EQ](screenshots/en/03-eq.png)

*EQ: five controls on every track.*

## Export and sharing

- **Export WAV:** 16-bit stereo, with the peak set to −1 dBFS. You see the progress and can cancel it.
- **Project file:** *File → Save project* writes a `.phonk.json` file, and *File → Open project* reads it.
- **Project link:** *File → Copy project link* puts the whole project into the address, without any server. Whoever opens it is asked first, because it replaces their current project. This can be undone.
- Undo and redo work everywhere.

## Tutorial and quality check

The tutorial has 13 interactive lessons. They highlight the right part of the screen, and most of them can do the step for you.

The last lesson checks your project against 16 conventions of the genre: tempo of 130–150 BPM, clap on beats 2 and 4, bass starting on the root note, number of notes, sidechain, headroom and more. It tells you what to correct.

![Quality check with failing rules](screenshots/en/06-quality-check.png)

*Quality check: the list of rules with hints.*

## Languages, themes and touch

- English and Polish (*View → Language*). On the first visit the studio follows the language of your browser.
- Dark theme, light theme or the one your system uses (*View → Theme*).
- On a touch screen the buttons are at least 44 px high, painting steps picks the cell nearest to your finger, and the timeline scrolls and zooms with gestures.

![Light theme](screenshots/en/07-light-theme.png)

*Light theme.*

## Accessibility

- **Keyboard.** You move around the sequencer with the arrow keys. `Space` or `Enter` switches a step, and `V` turns on step velocity. The piano roll has a keyboard cursor. Sections and automation points can be moved from the keyboard too.
- **Screen readers.** The studio announces what has changed.
- **Contrast.** Colours are checked against WCAG AA in both themes by a unit test. The browser tests also scan the page with axe, in both themes and both languages.
- **Focus** is always visible, and `Space` does not start playback while a button has keyboard focus.

## Keyboard shortcuts

On a Mac use `⌘` instead of `Ctrl`.

| Key | Action |
|---|---|
| `Space` | Play / stop |
| `Ctrl+Z` / `Ctrl+Shift+Z` | Undo / redo |
| `Ctrl+C` / `Ctrl+V` / `Ctrl+D` | Copy / paste / duplicate the selected section |
| `Alt+←` / `Alt+→` | Move the section |
| `Delete` | Delete the section that has focus |
| `V` | Step velocity mode in the sequencer |
| `R` | Hold to rev the engine; on a hi-hat step in the sequencer: roll |

Pads:

| Key | Pad | Key | Pad | Key | Pad |
|---|---|---|---|---|---|
| `B` | Blow-off | `O` | Burnout | `T` | Downshifts |
| `S` | Tyre squeal | `D` | Handbrake | `Y` | Donuts |
| `P` | Pops | `I` | Start-up | `N` | Horn |
| `G` | Gear shift | `J` | Pass-by | `E` | Siren |
| `U` | Burble | `W` | Whisper | `X` | Nitrous |
| `K` | Tyre chirp | `C` | Crash | `Q` | Door |
| `F` | Flutter | `H` | Cowbell | `M` | Gear whine |
| `L` | Rev limiter | `A` | Launch control | | |
