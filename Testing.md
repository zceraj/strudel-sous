# Testing Strudel SOUS

This is a guide to the test suite for someone who did not write it: how to run it, how it is organized, which requirements it covers, and what still needs a person to check. Requirement IDs (F, D, I, C) come from our Requirements Specification. N1–N6 and the GUI/GUI-R IDs were added during implementation; [Changelog.md](Changelog.md) explains each one.

## How to run the tests

From a fresh clone (see [Instructions.md](Instructions.md) for prerequisites, including Node.js 22.15+):

```sh
npm ci
npm test                        # unit + component tests (Vitest)
npx playwright install chromium # once
npm run test:e2e                # end-to-end browser tests (Playwright)
npm run test:pure               # native Node tests
```

Code-quality checks, which CI also runs on every push:

```sh
npm run lint
npm run format:check
npm run typecheck
npm run build
```

Useful variations:

```sh
npx vitest run tests/model/song.test.ts           # one file
npx vitest run -t "Mute"                          # tests whose name matches
npx playwright test tests/e2e/workspace.spec.ts   # one browser file
npx playwright test --headed                      # watch the browser
npx playwright show-report                        # open the HTML report after a run
```

`npm run test:e2e` starts the dev server on port 5173 itself. If another server is already using that port, Playwright reuses it. Stop it first: a dev server started before `npm ci` can serve stale packages and make the real-audio tests fail. On Linux, use `npx playwright install --with-deps chromium` if system libraries are missing.

## Reading the results

| Command             | A passing run ends with                     | Current result |
| ------------------- | ------------------------------------------- | -------------- |
| `npm test`          | `Test Files 16 passed` / `Tests 268 passed` | 268 passed     |
| `npm run test:e2e`  | `68 passed`                                 | 68 passed      |
| `npm run test:pure` | `ℹ pass 29` and `ℹ fail 0`                  | 29 passed      |

That is 365 automated tests, with none skipped, `todo` or `fixme`. Test names describe the behavior they check, and the ones written for a specific requirement start with its ID (for example `F12: …` or `I4 / F7: …`). The tables below map each requirement to its tests, so a failing name leads back to the requirement it protects. Vitest prints the failing assertion with a diff. Playwright lists each test as it runs and writes an HTML report to `playwright-report/` (`npx playwright show-report`), showing the failing step and the error.

## Test organization

Frameworks: **Vitest** with **React Testing Library** (jsdom) for model and component tests, **Playwright** (Chromium) for end-to-end tests, and Node's built-in **node:test** runner for the native tests.

| Location                                                                              | Framework    | What it covers                                                                                                                       |
| ------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| tests/model/codegen.test.ts                                                           | Vitest       | Model → Strudel code for every instrument, chord style, loop length, mute/solo and song arrangement; validated by the real parser    |
| tests/model/song.test.ts                                                              | Vitest       | Section and arrangement operations, and `locate()` for the playhead                                                                  |
| tests/model/project.test.ts                                                           | Vitest       | Track factories, ids, loop resizing and the shared model behind the view and the code                                                |
| tests/model/persistence.test.ts                                                       | Vitest       | Save/load round trips, timestamps, and rejection of corrupt, oversized or unsupported files                                          |
| tests/model/transport.test.ts, songBoundary.test.ts                                   | Vitest       | Seeking, bar/time conversion and the end-of-song boundary, using real Strudel pattern objects                                        |
| tests/model/v4.test.ts                                                                | Vitest       | Timeline activity drawing, chord preview voicings, silent code for empty tracks and track reordering                                 |
| tests/model/examples.test.ts                                                          | Vitest       | The three built-in example songs: order, tempo, track and section counts, and a JSON import round trip                               |
| tests/components/App.test.tsx                                                         | Vitest + RTL | The main composing flows through the real UI: add tracks, drum grid, notes, chords, tempo, mute/solo, code panel, playback controls  |
| tests/components/FinalFeatures.test.tsx                                               | Vitest + RTL | Guide, save/autosave, unsaved-work warning, import confirmation, track rename/duplicate/delete, Undo/Redo                            |
| tests/components/Redesign, Refinement, Transport, V4, NavBar, ThemeToggle `.test.tsx` | Vitest + RTL | Later GUI requirements: sound search, menus, sample help, Clear, seek timeline, Follow, Repeat, reorder, top bar and theme switch    |
| tests/e2e/workspace.spec.ts                                                           | Playwright   | Core tasks in a real browser: add by click and drag, toggle steps, play/stop, labels and tooltips, responsive code panel             |
| tests/e2e/composition-files.spec.ts                                                   | Playwright   | Save and reload, JSON export/import round trip, code download and copy, example loading, guide                                       |
| tests/e2e/accessibility.spec.ts                                                       | Playwright   | Keyboard-only composing, dialog focus trapping and return, named controls in both themes                                             |
| tests/e2e/mobile-audio.spec.ts, real-engine.spec.ts                                   | Playwright   | The real `@strudel/web` engine: phone audio unlock, suspend/resume, and that generated programs evaluate                             |
| tests/e2e/redesign, refinement, transport, v4 `.spec.ts`                              | Playwright   | Later GUI requirements in a real browser, including measured audio onsets after seeking                                              |
| tests/e2e/app_setup.spec.ts                                                           | Playwright   | The app loads                                                                                                                        |
| tests/native/*.test.mjs                                                               | node:test    | Model and engine adapter logic without a browser: 500-track stress, failed storage writes, playback race conditions, contrast ratios |
| tests/helpers/strudelSyntax.ts                                                        | (helper)     | `validateStrudel`: runs generated programs against a fake Strudel API, parsing every mini-notation string with Strudel's real parser |
| tests/manual/MANUAL_TESTS.md                                                          | (checklist)  | Step-by-step human checks for what automation cannot prove; see below                                                                |

Tests are independent: each component test renders a fresh App with storage cleared, and each browser test gets a fresh page. Component tests replace the audio engine with a mock (`vi.mock`); browser tests either stub it with `page.route` or, in the real-engine suites, run the real engine. Those suites answer remote sample requests with empty sample lists; the transport audio tests also serve one synthetic local drum sample.

## Requirement traceability

Every retained requirement has at least one named automated test, and all of them pass on the current build. The coverage column gives the file and the start of the test's name. The last column says what automation cannot prove; the next section explains how to check that by hand.

### Functional (F)

| ID  | Final observable requirement                                                                   | Named automated coverage                                                                                                               | Manual remainder                            |
| --- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| F4  | Open directly into fresh empty composer, or restore this browser's draft; Clear confirms reset | model/project: “a new project starts from scratch”; components/App: “Clear workspace”; e2e/workspace: “F4: a new project starts empty” | Fresh browser visual review                 |
| F5  | Dismiss, finish and reopen first-use guide without blocking editing                            | components/FinalFeatures: “F5: first-visit guide…”; e2e/composition-files: “F5: first-use guidance…”                                   | Beginner comprehension                      |
| F6  | Click or drag a supported instrument into a named editable track                               | components/App: “F6: adding an instrument…”; e2e/workspace: “F6: dragging…”; native/composition: external drag data rejection          | Touch click-to-add                          |
| F7  | Toggle percussion hit/rest with immediate pattern/code state                                   | components/App: “F7 / D4…”; e2e/workspace: “I4 / F7…”                                                                                  | Listening                                   |
| F8  | Pitched editor exposes notes/chords rather than drum-only controls                             | components/App and e2e/workspace: “F8 / I11…”                                                                                          | Pitch identity                              |
| F9  | Sound, kit and variant changes preserve timing and update code                                 | components/FinalFeatures: “F9: replacing a drum row…”; components/App: “F9…”; native/composition: missing kit sounds                   | Audition catalog                            |
| F10 | Global tempo and applicable track parameters update generated program                          | components/App: “F10…”; model/codegen: notes/chord code; native/composition: held notes/effects                                        | Audible tempo/timbre                        |
| F11 | Real-engine Play/Stop, visible loading and retryable failures                                  | components/App: “F11 / I6…”; e2e/workspace: “F11 / I5…”; mobile-audio suite; native/engine suite                                       | Actual sound, sample fetches and stop tails |
| F12 | Mute silences a track; Solo filters others                                                     | components/App: “F12…”; model/codegen: mute/solo; e2e/workspace: “F12…”; native/composition: empty/all-muted/solo                      | Listening                                   |
| F13 | Read-only generated code follows edits and track highlighting                                  | components/App: “F13…”; native/composition: “D4/F13…”                                                                                  | Learning value                              |
| F14 | Save one local draft and display timestamp; autosave after idle                                | model/persistence: timestamp/restore; components/FinalFeatures: “F14/F16…” and “C5/I6…”; native/composition: failed write              | Quotas/privacy modes                        |
| F15 | Warn before leaving unsaved work; confirm destructive replacement/reset                        | components/FinalFeatures: “F15: unsaved edits…”; e2e/composition-files: cancellation/undo; components/App: Clear                       | Browser's actual unload dialog              |
| F16 | Restore a browser draft or import an editable composition file                                 | components/FinalFeatures: save/remount; e2e/composition-files: Save/reload and JSON round-trip                                         | Another machine with exported file          |
| F21 | Export editable JSON or the current Strudel program; copy code                                 | e2e/composition-files: JSON/code export round-trip and clipboard; native/model persistence round-trip                                  | Download permissions                        |
| F22 | Rename, independently duplicate, delete and reorder tracks                                     | components/FinalFeatures: “F22/N4…”; native/composition: duplication/order/reference cleanup                                           | Conventional gesture expectations           |

### Data (D)

| ID  | Final observable requirement                                      | Named automated coverage                                                                 | Manual remainder             |
| --- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------- |
| D1  | Preserve every model field; regenerate equivalent code after load | model/persistence: round-trip; native/composition: “D1/D2/F21…”                          | None beyond external samples |
| D2  | Restore music after closing/reopening on the same origin          | e2e/composition-files: Save/reload; components/FinalFeatures: remount                    | Browser storage policies     |
| D3  | Stable independent ids and complete per-track data                | model/project: “D3…”; native/composition: 500 projects/500 tracks; persistence validator | None                         |
| D4  | Visual state and program share the same model                     | model/project: “D4…”; components/App; native/composition: exact CodeLine concatenation   | Audio externally dependent   |

### Interaction (I)

| ID  | Final observable requirement                                      | Named automated coverage                                                                                       | Manual remainder                                          |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| I1  | Label instrument, editor, playback and code areas                 | e2e/workspace: “I1…”                                                                                           | New user identifies areas unaided                         |
| I2  | Name and explain unfamiliar controls                              | components/App: “I2…”; e2e/workspace: tooltip tests                                                            | All hover text/layout                                     |
| I3  | Selection is visible and opens matching editor                    | components/App and e2e/workspace: “I3…”                                                                        | Screen-reader clarity                                     |
| I4  | Active/rest state changes immediately with a non-colour hit mark  | e2e/workspace: “I4 / F7…”; accessibility keyboard test                                                         | Shape/non-text indicators                                 |
| I5  | Scheduler position drives step/bar/section playheads              | model/song: “the playhead in a song”; components/App: “I5…”; e2e/workspace: moving playhead                    | Synchronization with sound                                |
| I6  | Save/import/audio success and failure feedback                    | components/FinalFeatures: malformed import and “C5/I6…”; components/App playback error; native/engine failures | Comprehensible messages                                   |
| I7  | Confirm/Cancel, Escape and focus handling for replacement dialogs | e2e/accessibility: keyboard/focus tests; components/FinalFeatures: import Cancel                               | Native unload wording                                     |
| I8  | Single workspace remains the current location                     | components/App: navigation bar tests                                                                           | No other pages in scope                                   |
| I9  | Readable themes and essential controls                            | native/contrast: two theme tests; e2e/accessibility: named/focused controls                                    | Full rendered text/non-text contrast, zoom, screen reader |
| I10 | Compose through labelled controls without code typing             | e2e/workspace: “C3 / I10…”; e2e/accessibility keyboard tests                                                   | Beginner usability session                                |
| I11 | Relevant controls per drum/sample/synth/chord/note context        | components/App and e2e/workspace: “F8 / I11…”                                                                  | Sound-specific correctness                                |
| I12 | Distinguish local draft, editable file and code                   | e2e/composition-files: export/reimport; components/FinalFeatures: save/remount                                 | User explains each action                                 |

### Constraint (C)

| ID  | Final observable requirement                      | Named automated coverage                                                                                      | Manual remainder                                                   |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| C1  | Run in modern browser                             | e2e/app_setup: app load; workspace suites                                                                     | Desktop browser matrix                                             |
| C2  | React/TypeScript with real @strudel/web adapter   | mobile-audio suite; typecheck/build commands; native/engine adapter logic                                     | Real full-engine program/audio                                     |
| C3  | Create/edit/play without typing Strudel           | e2e/workspace: “C3 / I10…”                                                                                    | Beginner acceptance                                                |
| C4  | Valid generated subset                            | model/codegen and song: real mini parser; native/composition: JavaScript syntax                               | Full engine execution across catalog                               |
| C5  | Operation failure retains saved and current music | native/composition: failed write/corruption; model/persistence; components/FinalFeatures: import/save failure | Storage disabled in real browser                                   |
| C6  | Defined supported subset only                     | model/codegen: all catalog options/styles; constrained syntax helper; persistence unsupported values          | Catalog audition                                                   |
| C7  | Documented reproducible repository and tests      | CI; native tests; clean-install procedure in Instructions                                                     | Fresh online source-only install/build checked; see current report |

### New requirements added during implementation (N)

| ID  | Final observable requirement                                         | Named automated coverage                                                                               | Manual remainder                       |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| N1  | Bound and validate versioned imports before confirmation/replacement | native/composition: malformed, references, unknown fields; model/persistence; component/e2e file tests | Platform file picker                   |
| N2  | Section arrangement, masks, repeated references and loop sections    | model/song suite; components/App section tests; native/composition arrangement test                    | Audible transitions                    |
| N3  | Latest-request playback, cancellation, retries and context ownership | native/engine: eleven tests; components/FinalFeatures loading cancellation; mobile-audio suite         | Real network races/device audio        |
| N4  | Bounded Undo/Redo for composition edits                              | components/FinalFeatures: “F22/N4…”; e2e/composition-files: undo after delete                          | Drag history granularity               |
| N5  | Notes/chords modes, held notes, musical typing and recording         | components/App: Notes keyboard and Chords suites; model/codegen note/chord/loop tests                  | Keyboard timing/preview and real notes |
| N6  | Three built-in example songs and safe replacement                    | e2e/composition-files: choose/load/cancel example; model/examples; native composition round-trip       | Listening and beginner learning        |

Removed requirements: **F1, F2, F3, F17, F18, F19, F20, F23, D5, D6, D7**. Each has an individual entry in [Changelog.md](Changelog.md). Their placeholder tests were removed rather than left skipped, because the features no longer exist. F5 and F14–F16 were reimplemented for the revised flow; I8 and I12 keep their revised single-workspace and file meaning.

## What is not tested automatically

Automated tests prove the program, the UI state and the audio scheduling. They cannot hear sound or judge whether something is clear to a person. These checks are manual. Each takes a minute or two in Chrome on the [live site](https://zceraj.github.io/strudel-sous/) or `npm run dev`.

| What                         | Requirements      | How to check it                                                                                                                                                                                                                                                     |
| ---------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audible sound and timing     | F7, F10, F11, F12 | **Project → Load example**, choose **Pocket pastry**, confirm and press **Play**. You should hear drums, bass and piano in time. Mute the drums: they go silent and the rest keeps playing. Solo the piano: only piano plays. **Stop** silences everything at once. |
| Tempo and instrument sounds  | F9, F10, I11      | While playing, raise **Tempo** by about 40 BPM: the music speeds up without stopping. Change the drum kit and a piano track's instrument: the sound changes, the rhythm does not.                                                                                   |
| Remote samples load          | F11, C2           | On a first visit, pick an instrument you have not played yet and press Play. "Loading" shows briefly, then sound starts within a few seconds.                                                                                                                       |
| Browser's leave-page warning | F15               | Make an edit without saving, then close the tab. The browser asks whether to leave. Its wording is controlled by the browser.                                                                                                                                       |
| Saved work survives restart  | D2, F14, F16      | Make a beat, press **Save draft**, quit the browser completely and reopen the page. The beat is still there.                                                                                                                                                        |
| Screen reader                | I3, I9, I10       | With VoiceOver (macOS: Cmd+F5) or NVDA, Tab to a drum step: it announces the drum and step number (for example "Kick step 1") and whether it is on, and pressing Space announces the change.                                                                        |
| Real browser zoom            | I9                | Zoom to 200% (Cmd/Ctrl +). Every control is still reachable; grids scroll inside their own areas.                                                                                                                                                                   |
| Safari, Firefox, phones      | C1                | Repeat the first row in Safari and Firefox, and on an iPhone with silent mode off. Automated browser tests run only in Chromium (plus its phone emulation).                                                                                                         |
| Beginner comprehension       | F5, I1, I2, C3    | Give someone new the app with no explanation and ask them to make a beat. Note where they get stuck. The tutorial wording was revised after the last round of this check.                                                                                           |

The full checklist, with expected results for each step, is [tests/manual/MANUAL_TESTS.md](tests/manual/MANUAL_TESTS.md). It has five parts:

1. Core checks: sound, samples, network, files, accessibility, browsers and beginner usability.
2. The 73-check walkthrough of every composing task.
3. Seeking, Follow and Repeat by ear.
4. and 5. The later interface requirements (GUI-R01–R24).

## Interpreting failures

A failed import test means validation or preservation is broken; do not relax the schema merely to accept a fixture. A failed parser test means the generated musical subset needs investigation. Passing mocked audio tests cannot clear an audible-output problem. A failed browser download test can expose a real browser capability issue even if serialization passes. A token contrast pass does not excuse a low-contrast rendered control. Fix the cause and rerun the affected suite.

## Coverage of later GUI requirements

The sections below map the GUI requirements added during implementation (see [Changelog.md](Changelog.md)) to their tests. They add to the F/D/I/C/N coverage above and replace none of it.

### GUI1–GUI9: redesign

The redesign responded to the tutorial-clarity issue found in the manual review. No musical requirement, data schema or audio contract was removed.

| ID   | Observable acceptance behavior                                                                                               | Automated evidence                                                                   | Human follow-up                                               |
| ---- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| GUI1 | Search finds sounds, reveals matching groups, handles empty results and clears                                               | components/Redesign GUI1; e2e/redesign GUI1/GUI2                                     | Find unfamiliar instruments without help                      |
| GUI2 | Project and track disclosures open by keyboard, navigate with arrows and return focus on Escape                              | components/Redesign GUI2; e2e/redesign GUI1/GUI2 and GUI7; e2e/accessibility dialogs | Screen reader and native file picker                          |
| GUI3 | Guide selects/adds a drum track and points to editable Kick steps 1/9                                                        | components/Redesign GUI3; e2e/redesign GUI3                                          | Beginner understands beat, step and bar                       |
| GUI4 | All 16 drum steps are numbered; editing bar and loop repetition are explained                                                | components/Redesign GUI4; original multi-bar tests                                   | Timing labels and horizontal scroll at zoom                   |
| GUI5 | Grit/Wobble retain 0–8 in 0.5 steps, with visible actual values                                                              | components/Redesign GUI5; e2e/redesign GUI5/GUI6; original codegen effects tests     | Listen to live FM/vibrato                                     |
| GUI6 | Every piano key names its pitch and indicates computer shortcut or click/touch                                               | components/Redesign GUI6; e2e/redesign GUI5/GUI6; original Notes tests               | Physical keyboard and touch performance                       |
| GUI7 | Copy/reuse, shared patterns, participation and global Mute/Solo are differentiated                                           | components/Redesign GUI7; original song/model tests; e2e track actions               | User explains the distinction and hears it                    |
| GUI8 | Code wraps optionally without changing copied/downloaded program                                                             | components/Redesign GUI8; original export/clipboard E2E                              | Readability and transfer to Strudel                           |
| GUI9 | Header actions remain reachable; document has no horizontal overflow at 400/768/1024/1440 px and content scales at 125%/150% | e2e/redesign responsive/scaling tests; native contrast tokens                        | Actual browser zoom, 200%, screen reader, real mobile devices |

The browser suite can also run without localhost sockets:

```powershell
$env:OFFLINE_BROWSER = '1'
npm run test:e2e
Remove-Item Env:OFFLINE_BROWSER
```

In this mode the fixture serves the real Vite middleware into Playwright request interception at a test-only HTTPS origin. UI contract tests still replace only the audio adapter; real-engine and mobile-audio tests retain Strudel and use empty remote sample manifests. Transport audio tests additionally serve a synthetic local WAV through the real sample decoder and measure actual oscillator/sample onset times, pitch, remaining duration and audio output. This mode is not proof of remote sample availability, audible sound, real HTTP hosting or a deployed site. Vite's development HMR client may report an unavailable WebSocket in this socket-free mode; HMR itself is not under test. Normal CI keeps the original localhost mode.

The 125%/150% automated checks use CSS content scaling, not the browser's native zoom setting. Both real browser zoom and actual assistive-technology use remain manual.

The matching manual checks are Parts 1 and 2 of [tests/manual/MANUAL_TESTS.md](tests/manual/MANUAL_TESTS.md).

### GUI-R01–R13: refinement

Each requirement is listed in [Changelog.md](Changelog.md). Component tests are tests/components/Refinement.test.tsx; browser cases are tests/e2e/refinement.spec.ts. Coverage includes sample states and code/preview preservation, toolbar Clear/cancel/Undo/focus, track counts through files/history, headings, large menu targets, code-strip interaction, both themes, readable headers and real vs phantom overflow.

At 1440px the grid must have zero extra scroll range. Narrow/long-content tests require positive scroll ranges and prove that the final drum step and last section remain reachable. This prevents hiding inaccessible content to make a scrollbar disappear. Sample-help tests cover focus, Escape and reactivation. Clear confirmation focuses Undo because Clear becomes disabled after reset.

The matching manual checks are Part 4 of [tests/manual/MANUAL_TESTS.md](tests/manual/MANUAL_TESTS.md).

### GUI-R14 and GUI-R15: seeking and following

| Requirement                                                                           | Automated coverage                                                                                                                                                                             | What remains manual                                                        |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| R14 seek before Play, click/drag/key navigation, section/bar entry, Start, time/tempo | components/Transport, model/transport, e2e/transport interaction contracts                                                                                                                     | Native zoom and screen-reader range behavior                               |
| R14 synchronized actual audio and held events                                         | model/transport queries real Strudel Pattern objects; e2e/transport observes real oscillator pitch/onsets/stops and decoded local WAV starts; output analysers measure signal and cancellation | Human listening with the real remote sample catalog, native device latency |
| R14 races, pending Stop, scope loop, absolute phase after a song pass                 | native/engine plus components/Transport; browser rapid-seek/tempo test                                                                                                                         | Extended stress, suspension and real network outages                       |
| R15 follows current occurrence, freezes/resumes, editing does not seek                | components/Transport and e2e/transport                                                                                                                                                         | Beginner comprehension and assistive technology                            |

The five new browser transport cases include an actual 128-position, 4096-bar arrangement. Its 400px/640px viewport checks are responsive-width proxies, not a native 200% zoom claim. Existing 125%/150% scaling checks remain separate.

Each real-audio test writes its raw measurements as a JSON file in Playwright's `test-results/` folder. The audio-node probe is installed only by the tests. Zero-gain destination connections used by Superdough's silent end-event timers are excluded from the audible-output-root count. One AudioContext is reused; after seeking the old output becomes silent. Selected second-bar notes and G-major chord pitch classes differ from the first bar, with simultaneous starts and remaining held durations. A measured half-second interval at 60 BPM advances about 0.125 cycles. The test also compares the adapter cursor against the scheduled audio onset.

These tests demonstrate real scheduling and a nonzero audio graph, not sound heard by a human. The drum WAV is a deterministic synthetic fixture passed through the real decoder/sampler. It is not evidence that remote production drums, piano or VCSL files loaded. No mock adapter is used in those two transport audio cases.

The matching listening checks are Part 3 of [tests/manual/MANUAL_TESTS.md](tests/manual/MANUAL_TESTS.md).

### GUI-R16–R24: toolbar, timeline, chords and reordering

All earlier tests are retained. A few expectations were deliberately changed for empty-track code, Guitar ordering, and selecting tracks by name instead of the new reorder handle.

| Requirement                     | Concrete coverage                                                                                        | Manual remainder                  |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------- |
| R16/R20 toolbar and single Save | components/V4; e2e/v4 both-theme geometry/save                                                           | Native zoom/touch, storage policy |
| R17 complete shelf order        | components/V4, e2e/v4                                                                                    | Catalog audition/discovery        |
| R18 bounded truthful activity   | model/v4 density/holds/masks/mute/solo/gain/long-song; e2e/v4 seek/theme                                 | Visual clarity/native zoom        |
| R19 exact read-only chords      | model/v4 real voicing/rhythm/range; components/V4 source/history; e2e/v4 rectangles vs oscillator events | Catalog listening and AT          |
| R21 unchanged onboarding        | Retained guide tests                                                                                     | Beginner comprehension            |
| R22 empty rest code             | model/v4 every catalog sound/parser; components/V4; e2e/v4 real silent engine                            | External REPL/catalog audition    |
| R23 single-step reorder         | model/v4 identity/data; components/V4 Undo/Redo; e2e/v4 pointer/keyboard/Tab/cancel/live phase           | Touch/autoscroll feel/stress      |
| R24 full-height code button     | e2e/v4 resize/whole-strip/keyboard; retained responsive tests                                            | Native zoom/mobile devices        |

Pure chord tests use real core/mini/tonal; only an unused Kabelsalat export is mocked for Node module compatibility, and the mock throws if instantiated. Component audio/projection mocks are explicit. Real-engine browser cases verify no AudioContext from viewing, matching chord pitches/onsets, one context, no duplicate voices, and no oscillators for silent mixed tracks. They do not assert human-heard audio or remote samples. Existing real transport/mobile tests were rerun.

The matching manual checks are Part 5 of [tests/manual/MANUAL_TESTS.md](tests/manual/MANUAL_TESTS.md). Screenshots of the current build are in [docs/screenshots](docs/screenshots) (`npm run build`, then `node scripts/capture-screenshots.mjs`).

### GUI-R25: single playback and Repeat

| Coverage                                      | Automated checks                                                                                                                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default, seeking, restart and live preference | tests/components/Transport.test.tsx checks the endpoint, final bar, restart, tempo/seek, no extra history, repeated passes, independent section loop and clearing/undoing an arrangement. |
| Scheduler boundary                            | tests/model/songBoundary.test.ts checks shifted onsets, final events, scheduling lookahead and deterministic toggles after a scheduler query has crossed the boundary.                    |
| Browser and audio                             | tests/e2e/transport.spec.ts includes real Strudel oscillator and output graph probes, near-end seeking with a silent section, and Repeat keyboard/layout checks at 320–1440px.            |

The earlier R14 Stop-position test now turns Repeat on first, since it checks behavior across a loop.

### Light and dark theme switch

| Coverage                  | Automated checks                                                                                                                 |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Switching and remembering | tests/components/ThemeToggle.test.tsx: switches between light and dark and remembers the choice; starts from a saved dark choice |
| Top bar placement         | tests/components/NavBar.test.tsx                                                                                                 |
| Contrast in both themes   | tests/native/contrast.test.mjs (I9 token pairs); tests/e2e/accessibility.spec.ts runs its focus and dialog checks in both themes |
