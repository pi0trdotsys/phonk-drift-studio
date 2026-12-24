# Working on Phonk Drift Studio

🇬🇧 English · [🇵🇱 Polski](development.pl.md)

Part of [Phonk Drift Studio](../README.md).

## Local server

The app has no dependencies. You need Node.js 20 or newer:

```bash
node tests/serve.js        # http://localhost:4173
```

## Tests

```bash
npm ci
npx playwright install chromium   # once, for the browser tests
npm test                          # syntax, unit tests and browser tests
```

| Command | What it does |
|---|---|
| `npm run check` | Checks the syntax of the scripts and the manifest |
| `npm run test:unit` | Unit tests: project state and migration of older projects, sound tables, chords, car scenes, validation, patterns and scales, automation, undo, project links, both dictionaries, colour contrast, quality check, WAV encoding, PWA files |
| `npm run test:e2e` | Browser tests in Playwright: editors, keyboard, mixer, full-track presets, tutorial, language and theme, axe scans, touch, sections, loop, automation, EQ, project links, export, saving and loading, service worker and work without a network |
| `npm run build` | Prepares the files to publish in `_site/` |
| `npm run screenshots` | Takes the screenshots in `docs/screenshots/` again, in a real browser and in both languages |

The browser tests also render every sound and check that it can be heard, does not clip and differs from the others of its kind.

To use the Chrome that you already have: `PW_CHANNEL=chrome npm run test:e2e`.

## Checks and publishing

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on every pull request and on every push to `main`:

1. Syntax and unit tests.
2. Browser tests in Chromium. When they fail, the report is attached to the run.
3. Publishing to GitHub Pages, only from `main` and only when both earlier steps pass.

`scripts/build.js` copies only the files of the app and writes a unique cache version, the commit hash, into `sw.js`. Thanks to this every publication refreshes the app on devices, and nobody has to change a number by hand. A new file of the app must be added to `scripts/files.js` and to the list in `sw.js`.

## Files

| Path | What is inside |
|---|---|
| `index.html`, `style.css` | page layout, look and the two themes |
| `i18n.js`, `lang-en.js`, `lang-pl.js` | translations |
| `audio.js` | audio engine: signal path, engines and car scenes, scheduler, offline rendering, WAV |
| `voices.js` | sounds: drums, 808, cowbells, lead, keys, vocal, transitions and car effects |
| `state.js` | project model, validation, migration, presets, undo, pattern generator |
| `share.js` | turning a project into a link and back |
| `ui.js` | playback bar, menus, mixer, export, shortcuts, themes |
| `arrange.js` | timeline: sections, loop range, zoom, automation |
| `editor.js` | sequencer, piano rolls, sounds, EQ, engine and section panels |
| `tutorial.js` | lessons and the quality check |
| `sw.js`, `manifest.webmanifest` | offline work and installation |
| `icon.svg`, `icon-*.png` | icon; `scripts/make-icons.mjs` makes the PNG files from the SVG |
| `tests/`, `scripts/`, `docs/` | tests, tools and documentation |
