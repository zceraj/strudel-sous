# Run Strudel SOUS

Strudel SOUS runs entirely in the browser. It needs no account, server, API key, database or `.env` file.

## Access / Hosting

**Live site: <https://zceraj.github.io/strudel-sous/>**

Open it in desktop Chrome, Edge or Firefox. The link redirects to `zaraceraj.com/strudel-sous/`, which serves the same build. Every push to `main` is rebuilt and redeployed by GitHub Actions (`.github/workflows/ci.yml`), so the live site matches `main`.

Click anywhere (for example **Play**) before expecting sound. Browsers only allow audio after a user gesture.

## Local setup

Use this if the live site is unavailable, or to run the tests.

### Prerequisites

- **Node.js 22.15 or newer** (Node 24 LTS recommended). Check with `node -v`. Older Node 22 releases run the app but cannot run the native test suite (`npm run test:pure`).
- **npm 10 or newer**, which comes with Node. Check with `npm -v`.
- **Git**.
- An internet connection. `npm ci` downloads packages, and the app loads instrument samples from the web while playing.

### Install and launch

```sh
git clone https://github.com/zceraj/strudel-sous.git
cd strudel-sous
npm ci
npm run dev
```

`npm ci` installs the exact versions in `package-lock.json`.

### What you should see

The terminal prints `Local: http://localhost:5173/`. Open that address. The studio appears with:

- a **sound shelf** of instruments on the left,
- an empty **Tracks** area with one song section called **Intro**,
- a toolbar with **Undo/Redo**, **Tempo**, **Save draft** and **Play**,
- a **Strudel code** panel on the right (a collapsed lavender strip on narrower windows).

On the first visit a five-tip **Help** guide opens. Close it or follow it. Stop the server with Ctrl+C.

To try the production build instead:

```sh
npm run build
npm run preview
```

The preview runs at <http://localhost:4173/>.

## Running the tests

```sh
npm test                        # 268 unit and component tests (Vitest), about 15 s
npx playwright install chromium # once, downloads the test browser
npm run test:e2e                # 68 browser tests (Playwright); starts the dev server itself
npm run test:pure               # 29 native Node tests; needs Node 22.15+
```

All three commands should finish with every test passing and none skipped. The quality checks CI also runs are:

```sh
npm run lint
npm run format:check
npm run typecheck
npm run build
```

[Testing.md](Testing.md) explains what each suite covers, how requirements map to tests, and which checks are manual.

## Known issues

- **Port 5173 must be free** for `npm run test:e2e`, which starts its own dev server there. Stop any running `npm run dev` first. Otherwise Playwright reuses it, and a server started before `npm ci` can serve stale packages that make the real-audio tests fail.
- **npm 11 prints `npm warn install-scripts … esbuild`** during `npm ci`. This is harmless: esbuild's platform binary installs without that script, and the app builds and runs normally. Nothing needs approving.
- **Linux:** if Playwright reports missing system libraries, run `npx playwright install --with-deps chromium`.
- **`npm run test:pure` fails with "does not provide an export named 'registerHooks'"** on Node older than 22.15. Upgrade Node. The app and the other suites are unaffected.
- **No sound on the first Play:** samples download the first time an instrument plays, which can take a few seconds. Sound needs internet access. On iPhone, turn off silent mode.
- **Safari and Firefox** are not covered by the automated browser tests, which run only in Chromium. Check them by hand (see Testing.md).
- **Saved drafts live in this browser only.** Private windows or clearing site data delete them. Use **Project → Export JSON** to keep a copy.
- **One tab at a time:** two tabs editing the same draft will overwrite each other.
- `npm audit` reports five findings in development-only test tools and none in the shipped app. See [docs/DEPENDENCY_SECURITY.md](docs/DEPENDENCY_SECURITY.md).

## Load an included composition

To hear a complete song without first creating one:

1. Open the [live Strudel SOUS site](https://zceraj.github.io/strudel-sous/) or run it locally.
2. Open **Project → Load example**.
3. **Beyond the Horizon** is preselected (126 BPM, 10 tracks, about 91 seconds). Alternatively select **Groove Build Drop** (130 BPM, 10 tracks, about 37 seconds) or the original **Pocket pastry** beginner starter (104 BPM, three tracks).
4. Select **Load example** and confirm replacement of the current workspace. You can use **Undo** to return to your previous composition.
5. Press **Play** to hear the example. Open Tracks or the section timeline to inspect, edit, mute, solo, or seek within the composition. Whole-song **Repeat** is off by default.

The examples are ordinary editable compositions, not prerecorded audio. They use the same Strudel engine as user-created songs. The first playback of sampled instruments may require downloading sounds over the internet. To load your own exported music, use **Project → Import JSON** instead.

## Quick tour: make your first beat

1. Click **Drum Kit** on the sound shelf. Its drum grid opens below the tracks.
2. In the **Kick** row, turn on steps **1** and **9** (the start of beats 1 and 3). Four steps make a beat; 16 steps make a bar.
3. Press **Play**. Press **Stop** at any time, even while sounds are loading.
4. Add **Grand Piano** and pick the **Pop** chord progression. Open **Notes** to see the chords on a piano roll, or choose **Edit independent notes** to draw your own melody. Exactly one of the two plays.
5. Try **Tempo**, a track's volume, **Mute** and **Solo**. Watch the code panel update after every change.
6. Use the **+** beside the sections to add a section, then each track's numbered bars to choose where it plays. **Repeat** makes the whole song loop instead of playing once.
7. **Save draft** keeps your work in this browser. **Project** has Export/Import JSON and **Load example**, which offers three finished songs.

Other controls:

- **Undo/Redo** covers every musical edit.
- The **three-dot** track button renames, duplicates, moves or deletes a track. You can also drag the **six-dot** handle to reorder.
- The sun/moon button in the top bar switches between light and dark themes.
- **Copy code** and **Download code** give you a program that runs on [strudel.cc](https://strudel.cc).

### Playback timeline

The **Song playback** timeline under the sections controls the actual audio:

- Click or drag it to choose where Play starts, or drag while playing to jump.
- When it has focus, the arrow keys move one step. Shift+arrows move one beat, and Page Up/Down moves one bar.
- **Follow playback** (on by default) keeps the tracks showing the section that is playing. Select a section card to edit a different one while the music plays.
