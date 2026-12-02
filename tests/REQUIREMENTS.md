# Requirement → test map

Every requirement from the spec, where its tests live, and their current status.

**Status:** ✅ automated and passing · 🟡 partly automated (some cases are `todo` / `fixme`) · ⏳ written but waiting on the feature (`test.fixme` / `it.todo`, skipped) · 👤 manual (see [manual/MANUAL_TESTS.md](manual/MANUAL_TESTS.md))

When a feature is built, remove `.fixme` from its tests (or turn `it.todo` into a real test), make them pass, and update this table.
Unbuilt pages are tested against the routes and labels in [e2e/helpers.ts](e2e/helpers.ts); change them there if the real UI differs.
The workspace tests run against the real app (`/`), with the audio engine stubbed in the browser tests.

## Functional

| ID  | Status | Tests                                                                                                                                               |
| --- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | ⏳     | `e2e/auth.spec.ts`                                                                                                                                  |
| F2  | ⏳     | `e2e/auth.spec.ts` (missing fields, mismatched passwords, bad email, duplicate email, wrong password)                                               |
| F3  | ⏳     | `e2e/auth.spec.ts`                                                                                                                                  |
| F4  | ✅     | `model/project.test.ts`, `components/App.test.tsx`, `e2e/workspace.spec.ts` (new project and new tracks start empty) · ⏳ `e2e/projects.spec.ts`    |
| F5  | ⏳     | `e2e/auth.spec.ts` (shown, skip, complete, not shown again)                                                                                         |
| F6  | ✅     | `components/App.test.tsx` (click and drag-and-drop), `model/project.test.ts`, `e2e/workspace.spec.ts` (drag onto the tracks)                        |
| F7  | ✅     | `components/App.test.tsx` (drum step, piano-roll note, chord), `model/codegen.test.ts`, `e2e/workspace.spec.ts`                                     |
| F8  | ✅     | `components/App.test.tsx`, `e2e/workspace.spec.ts`                                                                                                  |
| F9  | ✅     | `components/App.test.tsx` (kit, instrument), `model/project.test.ts` (kit → `.bank()`), `model/codegen.test.ts`                                     |
| F10 | ✅     | `components/App.test.tsx` (tempo, volume, FM, play style), `model/project.test.ts`, `model/codegen.test.ts`                                         |
| F11 | ✅ 👤  | `components/App.test.tsx`, `e2e/workspace.spec.ts` (code sent to Strudel), `e2e/mobile-audio.spec.ts` (phone audio unlock) · manual: audio is heard |
| F12 | ✅ 👤  | `components/App.test.tsx`, `model/codegen.test.ts`, `e2e/workspace.spec.ts` · manual: audio is heard                                                |
| F13 | ✅     | `components/App.test.tsx` (no text box, selected track highlighted, collapse), `model/codegen.test.ts`                                              |
| F14 | ⏳     | `e2e/projects.spec.ts`, `integration/planned.test.ts`                                                                                               |
| F15 | ⏳     | `e2e/projects.spec.ts` (in-app navigation, closing the tab, no warning after save)                                                                  |
| F16 | ⏳     | `e2e/projects.spec.ts`                                                                                                                              |
| F17 | ⏳     | `e2e/projects.spec.ts`                                                                                                                              |
| F18 | ⏳     | `e2e/community.spec.ts` (success + missing title)                                                                                                   |
| F19 | ⏳     | `e2e/community.spec.ts`                                                                                                                             |
| F20 | ⏳     | `e2e/community.spec.ts`                                                                                                                             |
| F21 | ⏳     | `e2e/projects.spec.ts` (Strudel code + project file)                                                                                                |
| F22 | 🟡     | delete: `components/App.test.tsx`, `model/project.test.ts` · rename/duplicate/reorder: `it.todo`                                                    |
| F23 | ⏳     | `integration/planned.test.ts` (the code panel is not editable yet)                                                                                  |

## Data

| ID  | Status | Tests                                                  |
| --- | ------ | ------------------------------------------------------ |
| D1  | ⏳     | `integration/planned.test.ts`                          |
| D2  | ⏳     | `e2e/projects.spec.ts`                                 |
| D3  | ✅     | `model/project.test.ts`                                |
| D4  | ✅     | `model/project.test.ts`, `components/App.test.tsx`     |
| D5  | ⏳     | `integration/planned.test.ts`, `e2e/community.spec.ts` |
| D6  | ⏳     | `e2e/community.spec.ts`                                |
| D7  | ⏳     | `e2e/projects.spec.ts`                                 |

## Interface & interaction

| ID  | Status | Tests                                                                                                                                          |
| --- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| I1  | ✅ 👤  | `e2e/workspace.spec.ts` (the four areas exist) · manual: users can tell them apart                                                             |
| I2  | ✅ 👤  | `components/App.test.tsx`, `e2e/workspace.spec.ts` (Mute, Solo, Play, Tempo, Record) · manual hover check                                      |
| I3  | ✅     | `components/App.test.tsx`, `e2e/workspace.spec.ts`                                                                                             |
| I4  | ✅     | `components/App.test.tsx` (category colour), `e2e/workspace.spec.ts` (checks the rendered color changes)                                       |
| I5  | ✅ 👤  | `components/App.test.tsx` (playhead from Strudel's scheduler), `e2e/workspace.spec.ts` (playhead moves) · manual: in time with the music       |
| I6  | 🟡     | playback error: `components/App.test.tsx` · save/publish/form feedback: ⏳ `e2e/projects.spec.ts`, `e2e/community.spec.ts`, `e2e/auth.spec.ts` |
| I7  | ⏳ 👤  | Delete/Export dialogs: ⏳ `e2e/projects.spec.ts` · manual (the workspace has no dialogs: tracks are added from the sidebar)                    |
| I8  | 🟡     | Workspace marked current: `e2e/navigation.spec.ts`, `components/App.test.tsx` · all pages: ⏳                                                  |
| I9  | ✅ 👤  | `e2e/navigation.spec.ts`: text contrast in light and dark mode, with a drum kit, chord track and synth on screen · manual: non-text 3:1        |
| I10 | ✅ 👤  | `e2e/workspace.spec.ts` (C3 test) · manual beginner session                                                                                    |
| I11 | ✅     | `components/App.test.tsx`, `e2e/workspace.spec.ts`                                                                                             |
| I12 | ⏳ 👤  | `e2e/community.spec.ts` · manual                                                                                                               |

## Constraints

| ID  | Status | Tests                                                                                                                                                                                                                               |
| --- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | ✅ 👤  | `e2e/navigation.spec.ts` (loads with no errors) · manual: other browsers                                                                                                                                                            |
| C2  | 👤     | manual code review + listening                                                                                                                                                                                                      |
| C3  | ✅     | `e2e/workspace.spec.ts`                                                                                                                                                                                                             |
| C4  | ✅     | `model/codegen.test.ts`: every kit, drum, sample number, instrument, tone, chord style, key, scale, 7ths and range is checked with Strudel's own mini-notation parser, plus note and chord-name checks (`helpers/strudelSyntax.ts`) |
| C5  | ⏳     | `integration/planned.test.ts`, `e2e/projects.spec.ts`                                                                                                                                                                               |
| C6  | ✅ 👤  | `helpers/strudelSyntax.ts` rejects any function or method outside the supported list; `model/codegen.test.ts` · manual UI review                                                                                                    |
| C7  | ✅ 👤  | CI runs `npm test` + `npm run test:e2e` · manual clean-clone check                                                                                                                                                                  |

## Known failures found by these tests

None right now. I9 (contrast) used to fail on the old prototype; the new workspace passes it in both themes.
