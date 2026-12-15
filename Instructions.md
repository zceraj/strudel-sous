# Run Strudel SOUS

No account, server backend, API key or database is required.

## Install and launch

Use Node.js 22.15 or newer and npm. CI uses Node 22; the delivered code was verified on Node 24.21.0 / npm 11.19.0 on Windows.

Extract the ZIP and open a terminal in the strudel-sous folder containing package.json:

```sh
npm ci
npm run dev -- --strictPort
```

Open http://localhost:5173. Stop the server with Ctrl+C. Start from the delivered source: these changes have not been pushed to the upstream GitHub repository.

V4 was verified with a fresh source-only directory and an initially empty npm cache: online npm ci installed 343 packages, then lint, types, 253 unit/component tests, 29 native checks and production build passed. See verification/V4_RESULTS.md for logs and browser-mode limits. Earlier blocked-registry reports describe V3; no dependencies were copied to establish this clean install.

## Make your first beat

1. Click **Drum Kit** on the sound shelf. The selected track opens its drum machine below the tracks.
2. In the **Kick** row, turn on steps **1** and **9**. These are the first cells of beats 1 and 3. Four steps make a beat; 16 steps make a bar.
3. Press **Play**. Some instruments may take a few seconds to load the first time. Press **Stop** at any time, including while loading.
4. Add **Grand Piano**, then select the **Pop** chord progression. Open **Notes** to see a read-only preview of actual chord voicings while chords keep playing. Choose **Edit independent notes** to draw or record a separate melody instead. Its striped chord reference is silent. Chords and independent notes are preserved; exactly one source plays. Keys audition without recording; Record writes notes only in independent editing.
5. Adjust **Tempo**, track volume, **Mute** and **Solo**. Mute/Solo affect that track in the whole song. Each track's numbered bars control whether it participates in those bars of the selected section.
6. Open **Help** to reopen the five-tip guide. Tip 2 opens an existing drum track or adds one and highlights its real Kick cells. You can dismiss the guide at any time.

Use search to find instruments; each family can collapse. Every instrument can be clicked or dragged into the tracks. The **three-dot track button** contains Rename, Duplicate, Move up/down and Delete. Undo/Redo are at the far left of the second toolbar. Save draft and Play/Stop are at its far right; Tempo remains horizontal. Guitar appears first and Mallets & Bells last.

## Arrange and preserve music

Use the plus control beside the section lane to add an empty section, copy the selected section or reuse an existing section. **Copy** creates separate participation/length settings. **Reuse** links the same section definition. Track notes and drum patterns are shared throughout the song. Select **How sections work** for the explanation. Loop this section changes both playback and shown code. Its timeline is local to the pinned section, even while you inspect another section. Use Whole song in the timeline to leave it and reset to the song's beginning.

**Save draft**, beside Play in the second toolbar, stores one composition in this browser. Autosave runs after a 600 ms editing pause. **Project > Export JSON** downloads a portable editable backup; **Project > Import JSON** validates and confirms replacement. **Project > Load example** and toolbar **Clear workspace** ask first. Clear is after Undo/Redo; Cancel returns focus to Clear and confirmed clearing focuses Undo. Undo can restore replaced/deleted music in the current session.

The code panel is read only. Select a track to highlight its lines; enable **Wrap lines** or scroll horizontally. **Copy code** and **Download code** use the exact shown program. At medium widths, the lavender collapsed strip fills the available viewport height below the toolbar; click anywhere on it or activate it with the keyboard. Close with **Hide code** or Escape; on phones, code sits below the editor. Empty eligible instruments immediately appear as valid silent rest code.

## Seek and follow playback

The Song playback timeline in Arrangement controls **actual musical playback**. Its handle is separate from section cards and track participation buttons. Musical activity underneath reflects model density, notes, holds, chords, beats, gain, mute/solo and section participation, with played/unplayed contrast. It is not recorded audio amplitude. Tempo changes duration, not the musical shape.

- Click or drag the timeline before Play to choose a starting position; drag it while playing to seek without using Stop.
- Use Section to jump to a particular occurrence, including reused sections. Enter a one-based Bar and press Go for exact navigation in long songs.
- Focus Playback position: arrows move one sixteenth step; Shift+Left/Right moves one beat; Page Up/Down moves one bar; Home/End goes to the first/last step. Start returns to the beginning.
- Current/total time is the current position and duration of **one pass**, calculated from bars and tempo. The whole song stops at the end by default. Turn **Repeat** on beside Save draft to play continuously. A section loop repeats independently. After a natural finish, **Play** starts again from the beginning.
- Stop keeps the current musical phase; Play resumes there. A new/imported/cleared composition or a change between whole-song and section-loop scope resets the position.
- Follow playback is on initially. Tracks show the playing section and its participation bars. Turn it off to freeze the view, or select a section card to inspect/edit another section. Turning it back on resumes following without moving the audio.
- A section loop is pinned independently of the editing selection. Its timeline is local to that section. Whole song exits the loop and resets to the song beginning.

Seeking restarts the Strudel scheduler at a shifted musical position, with a short scheduling delay. Rapid dragging is coalesced over 45 ms. Old output/tails are disconnected; held notes/chords are re-attacked with remaining duration. This is musical seeking, not seamless sample-file scrubbing or reconstruction of earlier effects/envelope state. Position/follow preferences are not saved in JSON or Undo history.

## Checks and production

```sh
npm run lint
npm run format:check
npm run typecheck
npm run test:pure
npm test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview -- --strictPort
```

Preview is http://localhost:4173. On Linux, browser setup may require npx playwright install --with-deps chromium. Tests and results are documented in Testing.md. Optional socket-free browser mode is described there.

For a GitHub Pages subpath in PowerShell:

```powershell
$env:BASE_PATH = '/strudel-sous/'
npm run build
Remove-Item Env:BASE_PATH
```

Serve the build and open the printed URL including the subpath. The existing workflow determines the repository path automatically; no deployment was performed here.

For reproducible production screenshots after building:

```sh
node scripts/capture-screenshots.mjs
```

This script renders the actual production files in Chromium with request interception, so it requires no web server. Remote manifests are empty fixtures; screenshots do not verify audible samples.

## Limits and final submission

Samples require internet access and a user click/tap to unlock browser audio. Browser storage is local to a device/profile/origin, has quotas and can be cleared; export JSON backups. Edit one draft in one tab. Imports are version-1 Strudel SOUS JSON, at most 2 MB; project limits include 32 tracks, 64 sections, 128 arrangement positions and 1/2/4/8-bar track loops.

No accounts, social publishing, full project library, master volume, audio/MP3 export, custom sample upload or arbitrary code import/editing is provided. Real listening, sample-host outages, native browser zoom, screen readers, Safari/Firefox and actual iOS/Android hardware require manual verification.

Before submitting, run tests/manual/V4_REGRESSION.md and the retained music/transport worksheets, record results in a new dated log, review docs/GUI_V4.md, and integrate the delivered files into a team branch without replacing unrelated teammate work.

## Refined controls and security checks

Drum type selects which drum plays in a row; Sample selects a variation without changing its rhythm. Hover, focus or activate the Sample help button to read its explanation; Escape dismisses it. Single sound means one catalogued variation; not in kit means unavailable and silent. These inventory counts do not confirm that remote sample URLs are reachable.

The enlarged lavender Strudel code strip is one button: activate its icon or text. At medium widths Escape collapses it and returns focus. Track options are the larger three-dot buttons. The transport count follows the composition, including history/import changes; four-beat musical timing is unchanged.

On a machine with npm registry access, run:

```sh
npm audit
npm audit --omit=dev
npm audit --json
npm audit --omit=dev --json
npm ls vitest tinypool @vitest/mocker cross-spawn minimatch --all
```

An audit network error is not zero vulnerabilities. Review docs/DEPENDENCY_SECURITY.md before changing dependencies. Do not apply a forced major upgrade without reviewing the dependency tree and rerunning all tests. Keep development/test servers local; publish the static production build.

Additional GUI-R01-R15 manual checks are in tests/manual/GUI_REFINEMENT.md. Run the complete music regression in tests/manual/GUI_REGRESSION.md as well.

## Reorder tracks

Use the dedicated six-dot handle beside a track name. Drag vertically until the insertion cue shows the destination; the list scrolls near its edges. Release to commit one history step. Names still select editors, sliders still change volume, and shelf dragging still adds instruments.

For keyboard access, focus **Reorder NAME**, press Space/Enter to lift, use Up/Down or Home/End to choose a position, then Space/Enter to drop. Escape cancels; Tab cancels and leaves the handle. Status announces position. Pointer cancellation/window blur also cancels. Track options retains Move up/down. Reordering preserves ids, selection, sounds, patterns and participation, including during playback. Undo once restores the previous order.

The five-tip onboarding guide is unchanged. See docs/GUI_V4.md for decisions and tests/manual/V4_REGRESSION.md for manual acceptance.
