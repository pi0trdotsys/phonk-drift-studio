<div align="center">

<img src="icon-192.png" width="96" alt="">

# Phonk Drift Studio

**A browser studio for making phonk drift: heavy 808 bass, a cowbell melody and the sound of a sports car.**

🇬🇧 English · [🇵🇱 Polski](README.pl.md)

[![CI](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/phonk-drift-studio/actions/workflows/ci.yml)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
[![License](https://img.shields.io/github/license/pi0trdotsys/phonk-drift-studio)](LICENSE)

[**Open the studio**](https://pi0trdotsys.github.io/phonk-drift-studio/) · [All features](docs/features.md) · [Report a problem](https://github.com/pi0trdotsys/phonk-drift-studio/issues)

</div>

Pick a style, click beats on a grid, choose a car engine and export a finished track. There is no account, no server and nothing to buy. Every sound is made in the browser at the moment you play it, so your tracks contain no ready-made samples.

After the first visit the studio also works without internet, on a computer and on a phone. If you have never made music, start with the built-in tutorial.

## Screenshots

![Main view: timeline with an automation lane, loop range, sequencer and mixer during playback](docs/screenshots/en/01-overview.png)

| ![Tachometer and engine effect pads](docs/screenshots/en/04-engine.png) | ![Tutorial highlighting the sequencer](docs/screenshots/en/05-tutorial.png) |
|:---:|:---:|
| Engine: tachometer and effect pads | Tutorial: a lesson with the right place highlighted |
| ![Lead piano roll](docs/screenshots/en/02-piano-roll.png) | <img src="docs/screenshots/en/08-phone.png" width="150" alt="Phone layout"> |
| Piano roll: a lead melody in the Phrygian scale | The same studio on a phone |

More pictures are in the [list of features](docs/features.md).

## Features

- **The whole track on one timeline.** Nine tracks and sections such as intro, build-up, drop and break. You can drag, copy and loop them.
- **14 styles to start from.** One choice sets the tempo, scale, sounds, patterns and engine, from drift and Memphis to drill, house and drum & bass.
- **Ready-made patterns.** 22 for drums, 22 for bass, and separate libraries for the cowbell, lead, keys and vocal.
- **32 car engines.** From the Toyota AE86 and Nissan SR20DET to a V10 Viper and a supercharged Hellcat. You can rev them live.
- **24 effect pads.** Exhaust pops, blow-off, tyre squeal, launch control, a pass-by and more, each on its own key.
- **Its own sounds.** 8 kinds of 808 bass, 6 cowbells, drums, leads, keys and a synthetic voice, with nothing sampled.
- **Mixer and automation.** Volume, panorama and EQ on every track, plus filter sweeps that you draw over the whole song.
- **Tutorial with a quality check.** 13 interactive lessons. The last one compares your track with 16 rules of the genre.
- **Export and sharing.** A WAV file, a project file, or a link that holds the whole project.
- **Comfortable for everyone.** English and Polish, a dark and a light theme, and controls for a mouse, keyboard and touch.

The complete list, with keyboard shortcuts, is in [docs/features.md](docs/features.md).

## Getting started

1. Open the [studio](https://pi0trdotsys.github.io/phonk-drift-studio/).
2. Choose a **Style** in the top bar or a ready track from the **Presets** menu, then press `Space` to play it.
3. Change the beats, sounds and engine in the tabs below the timeline.
4. Press **Export WAV** to save the track.

### Install

Open the page once and wait until it loads. Then:

- **iPhone and iPad (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** ⋮ menu → Install app.
- **Computer (Chrome and Edge):** the install icon in the address bar.

On an iPhone the silent switch can mute the studio. Sound starts only after your first tap on the screen, because browsers require it.

### Update

New versions arrive by themselves. When you are online, the studio downloads the changes in the background and shows them the next time you open it.

### Run your own copy

You need Node.js 20 or newer. There is nothing to install or build:

```bash
git clone https://github.com/pi0trdotsys/phonk-drift-studio.git
cd phonk-drift-studio
node tests/serve.js
```

Then open <http://localhost:4173>. Offline mode and installation work only on `localhost` or over HTTPS.

## Privacy

Your music stays with you. The current project is kept in the browser, and WAV and project files are made on your device. A project link contains the project itself after the `#` sign, a part of the address that browsers do not send to the server. The studio connects only to its own page to load its files, and it does not track you.

## Tech stack

- HTML, CSS and JavaScript, without frameworks, dependencies or a build step for development
- Web Audio API for all sounds and for the WAV export
- Service worker and web manifest (PWA)
- Node.js test runner, Playwright and axe for tests
- GitHub Actions and GitHub Pages for publishing

## Development

```bash
npm ci
npx playwright install chromium   # once, for the browser tests
npm test                          # syntax, unit tests and browser tests
```

What each test covers, how publishing works and what is in each file is described in [docs/development.md](docs/development.md).

## Project status

Active. Known limits:

- The browser keeps only one project, the current one. Save the others with *File → Save project*.
- Finished tracks are exported only as WAV. For an MP3 you need another program.
- The rules in the quality check are hints about the genre, not a judgement of your music.

## License

[MIT](LICENSE). All sounds are synthesised in the browser, so your tracks contain no third-party samples.
