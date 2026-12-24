# Phonk Drift Studio

[Polski](README.pl.md) · **English**

[![CI/CD](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml)

A browser studio for making **phonk drift**: heavy 808 bass, a cowbell melody and the sound of an accelerating sports car. It is built on the **Web Audio API**, with no server, no libraries and no ready-made samples. Every sound is synthesised on the fly. The app is a PWA, so after the first visit it works **offline**, including when installed on a phone.

The interface comes in **English and Polish** (switch it in *View → Language*; the first visit follows your browser language), in a **dark and a light theme**, and it works with a mouse, a keyboard and touch.

**Live demo: https://pi0trdotsys.github.io/phonk-drift-studio/**

![Main view: timeline with an automation lane, loop range, sequencer and mixer during playback](docs/screenshots/en/01-overview.png)

## Features

- **Timeline arrangement.** Nine tracks (drums, 808, cowbell, lead, keys, vocal, transitions, car, atmosphere) and sections: intro, build-up, drop, break, outro. Click a clip to toggle a layer. Drag a section to reorder it (touch: press and hold first), drag its edge to resize it. Copy, paste and duplicate sections, zoom with Ctrl/⌘ + wheel or a two-finger pinch.
- **Loop markers.** Drag across the ruler to set a loop range, drag its handles to adjust, click the ruler to start playing from that bar.
- **Patterns.** Several patterns (A, B, …) of 1, 2, 4 or 8 bars, assigned per section, so a drop can have its own variation. Per-step velocity, swing and humanisation.
- **Editors.** A step sequencer with eight drum rows (kick, snare, clap, hats, rimshot, shaker, percussion), a car-effects grid, and piano rolls for the 808, cowbell, lead, keys and vocal, with a choice of scales (Phrygian, minor, harmonic minor, dominant, pentatonic). Changing the scale snaps existing notes to it. A **drum-pattern library** (22 grooves: phonk and drift, trap and hip-hop, house, techno, drum & bass, garage, reggaeton, breakbeat and more, each with a typical tempo) replaces the drum rows of the current pattern in one click and can be undone; the 808 and cowbell stay. The 808 tab has a matching **bass-pattern library** (22 lines in the same three families) that snaps to the current scale, and the cowbell, lead, keys and vocal tabs have libraries of their own (14, 10, 8 and 8 lines). Hi-hat steps can be turned into **rolls** (×2, ×3, ×4, ×6) with the Hi-hat roll button or the `R` key. A **Style** picker in the transport bar (14 styles from drift and memphis to drill, house and drum & bass) sets tempo, scale, engine, sounds, the patterns of every track and the car scene in the drops in one go; Undo brings the previous project back.
- **Automation lanes.** Draw filter sweeps and volume moves over the whole song: master low-pass and high-pass, master volume, and per-track volume and low-pass.
- **Sound library.** Everything is synthesised, nothing is sampled: 5 kicks, 4 snares, 4 claps, 4 hi-hats, 4 percussion sounds, **8 types of 808** (classic, sub, punch, growl, distorted, boom, reese, FM), **6 cowbells** (classic, dark, bright, bell, wood, ringing), 6 leads, 5 keyboard sounds with chord modes, and a formant vocal synth (aah, ooh, eeh, chop). Per-track EQ, and 9 presets (3 of them full tracks).
- **Real engines.** 32 engines you can pick by name in four groups (Japanese, American, European, generic): from Toyota AE86 4A-GE and Nissan SR20DET to Honda K20 and S2000 VTEC (the sound brightens above the cam switch-over), RB26DETT, 2JZ-GTE, Mazda 13B and the four-rotor R26B, Subaru EJ20 boxer, Mitsubishi Evo 4G63, Chevrolet LS3, Dodge Hemi, a supercharged Hellcat (with the supercharger whine), Viper V10, a flat-plane Ferrari V8 and V12, Audi five-cylinder, BMW S54, Mercedes-AMG twin-turbo V8, Bugatti W16, a three-cylinder GR Yaris and more.
- **Car effects.** A tachometer, turbo, blow-off, exhaust pops, burble, gear shifts, tyre chirp and squeal, burnout, handbrake, start-up, a Doppler pass-by, rev limiter, launch control with anti-lag, heel-toe downshifts, donuts, nitrous, horn, siren, door slam and gear whine. 24 pads in all, each on its own key. Each section can have its own **car scene** (start-up, acceleration, cruising, drift, pass-by, rev limiter, launch, downshifts, donuts), and the REV pad lets you rev the engine live.
- **Transitions.** A dedicated track with an effect on entering a section (impact, crash, downlifter, boom) and at its end (riser, reverse swell, snare roll), set in the Section tab.
- **Mixer.** dB faders, pan, mute/solo, level meters, and a master bus with saturation and sidechain ducking.
- **Sharing and export.** *File → Copy project link* puts the whole project in the URL (no server involved). *Export WAV* (16-bit stereo, normalised to -1 dBFS) shows a progress bar and can be cancelled. Projects also save and load as `.phonk.json`. Undo/redo throughout.
- **Tutorial.** 13 interactive lessons that highlight the relevant part of the interface and can perform the step for you, plus a **quality check** (16 genre rules) run against your project.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/en/02-piano-roll.png" alt="Lead piano roll"><br><sub><b>Piano roll</b>: the lead in the Phrygian scale</sub></td>
    <td width="50%"><img src="docs/screenshots/en/03-eq.png" alt="Per-track EQ"><br><sub><b>EQ</b>: a five-control EQ on every track</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/en/04-engine.png" alt="Tachometer and engine effect pads"><br><sub><b>Engine</b>: tachometer and pads (REV held down)</sub></td>
    <td width="50%"><img src="docs/screenshots/en/05-tutorial.png" alt="Tutorial highlighting the sequencer"><br><sub><b>Tutorial</b>: a lesson with the element highlighted</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/en/09-sound-library.png" alt="Sound library: kit, 808, cowbell, lead, keys and vocal types"><br><sub><b>Sound</b>: pick a type for every instrument, with an audition on click</sub></td>
    <td width="50%"><img src="docs/screenshots/en/10-transitions.png" alt="Section panel with car scene and transition effects"><br><sub><b>Section</b>: car scene and transition effects</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/en/11-car-fx.png" alt="Car effects grid"><br><sub><b>Car FX</b>: blow-off, burble, tyre chirp and gear shift in rhythm</sub></td>
    <td width="50%"></td>
  </tr>
</table>

### Quality check

The last tutorial lesson checks your project against genre conventions (tempo 130–150 BPM, clap on beats 2 and 4, bass starting on the root, note counts, sidechain, headroom and more) and tells you what to fix.

![Quality check with one failing rule](docs/screenshots/en/06-quality-check.png)

### Light theme and phone

*View → Theme* offers dark, light or "follow the system". On a touch screen the controls grow to at least 44 px, painting steps snaps to the nearest cell under your finger, and the timeline scrolls and pinch-zooms.

<img src="docs/screenshots/en/07-light-theme.png" alt="Light theme" width="560"> <img src="docs/screenshots/en/08-phone.png" alt="Phone layout" width="200">

*All screenshots are generated by `npm run screenshots` (a real browser, with playback running), in English and Polish.*

## Accessibility

- **Keyboard:** the step sequencer is a grid you move around with the arrow keys (`Space`/`Enter` toggles a step, `V` toggles velocity mode). The piano roll has a keyboard cursor, sections and automation points can be moved with the keyboard (`Alt+←/→`, arrows), and a live region announces what changed for screen readers.
- **Contrast:** colours are design tokens checked by a unit test against WCAG AA in both themes, and the pages are scanned with axe in the browser tests (dark and light, English and Polish).
- **Focus** is always visible, and `Space` does not start playback while a button has keyboard focus.

## Install as an app (offline)

Open the demo link and wait for the page to load once. Then:

- **iPhone/iPad (Safari):** Share → "Add to Home Screen".
- **Android (Chrome):** ⋮ menu → "Install app".
- **Desktop (Chrome/Edge):** the install icon in the address bar.

Notes: on iPhone the silent switch can mute browser audio, and sound only starts after the first tap on the screen (a browser requirement).

## Run locally

Requires Node.js 20 or newer. The app itself has no dependencies; packages are only needed for testing.

```bash
node tests/serve.js        # http://localhost:4173
```

The service worker and PWA installation work on `localhost` and over HTTPS.

## Tests

```bash
npm ci
npx playwright install chromium   # once, for the browser tests
npm test                          # syntax + unit + e2e
```

| Command | What it does |
|---|---|
| `npm run check` | Checks script syntax and manifest validity |
| `npm run test:unit` | 98 unit tests (`node:test`): project state and v2/v3 → v4 migration, sound-library tables, chords, car scenes, validation, patterns and scales, automation, undo/redo, share-link encoding, i18n dictionaries (both languages complete, plurals), colour contrast of both themes, quality check, WAV encoding, PWA and bundle consistency |
| `npm run test:e2e` | 122 browser tests (Playwright): editors, keyboard use, mixer, **every sound variant rendered offline (audible, finite, not clipping, distinct from its siblings)**, full-track presets, VTEC, tutorial, language and theme switching, axe accessibility scans, touch and pinch, section copy/paste/drag, loop range, zoom, automation (also measured in an offline render), EQ, share links, export progress and cancel, project save/load, playback, WAV export, service worker install and **working with the network cut off** |
| `npm run build` | Builds the publishable bundle into `_site/` |
| `npm run screenshots` | Refreshes the screenshots in `docs/screenshots/{en,pl}/` |

Locally, the e2e tests can run on an installed Chrome: `PW_CHANNEL=chrome npm run test:e2e`.

## CI/CD

The workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on every pull request:

1. **Syntax and unit tests** (Node 22).
2. **Browser tests** (Playwright, Chromium). On failure the report and traces are uploaded as an artifact.
3. **Deploy to GitHub Pages**, only from `main` and only when both previous jobs pass. `scripts/build.js` copies just the app files into the bundle and stamps a unique offline-cache version (the commit hash) into `sw.js`, so every deployment refreshes the app on devices without bumping a number by hand.

## Structure

| File | Contents |
|---|---|
| `index.html`, `style.css` | Interface skeleton, look and the two themes |
| `i18n.js`, `lang-en.js`, `lang-pl.js` | Translation layer and the two dictionaries |
| `audio.js` | Audio engine: signal graph, engines and car scenes, scheduler, offline render with progress, WAV |
| `voices.js` | Sound library: kits, 808s, cowbells, lead, keys, vocal, transitions and car effects |
| `state.js` | Project model (patterns, automation, scales), validation, migration, presets, undo/redo, pattern generator |
| `share.js` | Project ⇄ link encoding (deflate + base64url) |
| `ui.js` | Shell: transport, menus, mixer, export, shortcuts, themes |
| `arrange.js` | Timeline: sections, drag, loop range, zoom, automation lanes |
| `editor.js` | Sequencer, piano rolls, sound library, EQ, engine and section panels |
| `tutorial.js` | Lessons and the quality check |
| `sw.js`, `manifest.webmanifest`, `icon.svg`, `icon-*.png` | PWA: offline use and installation. The icon is generated from `icon.svg` by `scripts/make-icons.mjs` |
| `tests/`, `scripts/`, `docs/` | Tests, tooling and screenshots |

## Keyboard shortcuts

`Space` play/stop · `Ctrl/⌘+Z` undo · `Ctrl/⌘+Shift+Z` redo · `Ctrl/⌘+C` / `V` / `D` copy, paste, duplicate the selected section · `Delete` remove it · `Alt+←/→` move it · `V` step-velocity mode · `R` (hold) rev the engine · `B` blow-off · `S` tyre screech · `P` pops · `W` whisper · `C` crash · `H` cowbell · `G` gear shift · `U` burble · `K` tyre chirp · `F` flutter · `O` burnout · `D` handbrake · `I` start-up · `J` pass-by

## Copyright

All sounds are synthesised in the browser, so your tracks contain no third-party samples.

## Licence

[MIT](LICENSE) © 2026 Piotr Rosiński
