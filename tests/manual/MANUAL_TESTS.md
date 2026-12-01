# Manual tests

These are the requirements that need a person: listening to audio, watching users, or reviewing code.
Copy the table for each test session and fill in **Result** (Pass / Fail / Blocked) and **Notes**.

Tester: ________ Date: ________ Browser + version: ________ Commit: ________

## Audio (automated tests only check the code sent to Strudel, not the sound)

| ID  | Steps                                                                                                          | Expected                                                                          | Result | Notes |
| --- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------ | ----- |
| F11 | Open the app, add a Drum Kit and turn on a few steps. Press **Play**. Wait for sounds to load. Press **Stop**. | Music starts within a few seconds of the first Play; Stop silences it right away. |        |       |
| F11 | While playing, toggle a drum step and move the Tempo slider.                                                   | The change is heard within about half a second, without pressing Play again.      |        |       |
| F12 | With all three demo tracks playing, press **M** on Drums.                                                      | Drums go silent; piano and bass keep playing.                                     |        |       |
| F12 | Unmute Drums. Press **S** on Synth Bass.                                                                       | Only the bass is heard. Pressing S again brings everything back.                  |        |       |
| I5  | Press Play and watch the editor grid and the track overview.                                                   | A highlighted column moves left to right in time with the beat and loops.         |        |       |

## Interface

| ID  | Steps                                                                                                                                        | Expected                                                                                                       | Result | Notes |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------ | ----- |
| I1  | Show a new user the workspace for 10 seconds, then ask them to point to: instrument controls, pattern editor, playback controls, code panel. | They find all four without help. Record any hesitation.                                                        |        |       |
| I2  | Hover over Mute, Solo, Play/Stop, Tempo, Record (when built) and each track control.                                                         | Each one shows a tooltip that says what it does (not just its name).                                           |        |       |
| I7  | Open each dialog: Save, Export, Delete confirmation, Post, New track, Unsaved changes.                                                       | Each has a clearly labeled confirm button and Cancel. Both work. Esc cancels.                                  |        |       |
| I9  | Check the non-text indicators (active step cells, selected track, Mute/Solo on state, slider thumbs, focus ring) with a contrast checker.    | Each is at least 3:1 against its surroundings. (Text contrast is automated in `tests/e2e/navigation.spec.ts`.) |        |       |
| I10 | Ask a beginner to "make a simple beat and play it" without showing them the code panel or telling them about Strudel.                        | They finish without typing code. Note where they got stuck.                                                    |        |       |
| I12 | Show users the Post and Export buttons and ask: "Which one shares your song with others? Which one saves a file to your computer?"           | Users answer correctly from the labels and descriptions alone.                                                 |        |       |

## Constraints

| ID  | Steps                                                                                                                                                                             | Expected                                                                                                                                     | Result | Notes |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ----- |
| C1  | Open the deployed app (or `npm run preview`) in current Chrome, Firefox, Safari and Edge on desktop.                                                                              | It loads, plays, and works with no plugin or desktop install.                                                                                |        |       |
| C2  | Code review: check `package.json` and `src/`.                                                                                                                                     | React + TypeScript only; audio goes through `@strudel/web` (`src/controller/strudelEngine.ts`). Pressing Play in the browser produces sound. |        |       |
| C6  | Code review: compare every control shown in the UI with the supported feature list (`SUPPORTED_METHODS` in `tests/helpers/strudelSyntax.ts`, catalogs in `src/model/catalog.ts`). | Nothing unsupported is presented as working. Placeholders say "Coming soon" and are disabled.                                                |        |       |
| C7  | On a clean machine: `git clone`, `npm install`, `npm run dev`, `npm test`, `npx playwright install chromium`, `npm run test:e2e`, following only the README.                      | Every step works as written. CI (`.github/workflows/ci.yml`) is green.                                                                       |        |       |
