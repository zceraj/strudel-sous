# Requirement → test map

Every requirement from the spec, where its tests live, and their current status.

**Status:** ✅ automated and passing · 🟡 partly automated (some cases are `todo` / `fixme`) · ⏳ written but waiting on the feature (`test.fixme` / `it.todo`, skipped) · 👤 manual (see [manual/MANUAL_TESTS.md](manual/MANUAL_TESTS.md))

When a feature is built, remove `.fixme` from its tests (or turn `it.todo` into a real test), make them pass, and update this table.
Unbuilt pages are tested against the routes and labels in [e2e/helpers.ts](e2e/helpers.ts); change them there if the real UI differs.

## Functional

| ID  | Status | Tests                                                                                                                                              |
| --- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | ⏳     | `e2e/auth.spec.ts`                                                                                                                                 |
| F2  | ⏳     | `e2e/auth.spec.ts` (missing fields, mismatched passwords, bad email, duplicate email, wrong password)                                              |
| F3  | ⏳     | `e2e/auth.spec.ts`                                                                                                                                 |
| F4  | 🟡     | `model/project.test.ts` (default project) · ⏳ `e2e/projects.spec.ts`                                                                              |
| F5  | ⏳     | `e2e/auth.spec.ts` (shown, skip, complete, not shown again)                                                                                        |
| F6  | ✅     | `prototype/PrototypeApp.test.tsx`, `components/App.test.tsx`, `model/project.test.ts`                                                              |
| F7  | ✅     | `prototype/PrototypeApp.test.tsx`, `prototype/codegen.test.ts`, `components/App.test.tsx`, `e2e/workspace.spec.ts`                                 |
| F8  | ✅     | `prototype/PrototypeApp.test.tsx`, `prototype/codegen.test.ts`, `e2e/workspace.spec.ts`                                                            |
| F9  | ✅     | `prototype/PrototypeApp.test.tsx` (kit, instrument), `prototype/codegen.test.ts`, `model/codegen.test.ts` + `model/project.test.ts` (kick → snare) |
| F10 | ✅     | `prototype/PrototypeApp.test.tsx` (tempo, volume, FM), `prototype/codegen.test.ts`, `model/codegen.test.ts` (lpf/room/delay/gain)                  |
| F11 | ✅ 👤  | `prototype/PrototypeApp.test.tsx`, `components/App.test.tsx`, `e2e/workspace.spec.ts` (code sent to Strudel) · manual: audio is heard              |
| F12 | ✅ 👤  | `prototype/PrototypeApp.test.tsx`, `prototype/codegen.test.ts`, `e2e/workspace.spec.ts` · manual: audio is heard                                   |
| F13 | ✅     | `prototype/PrototypeApp.test.tsx`, `components/App.test.tsx`, `prototype/codegen.test.ts`                                                          |
| F14 | ⏳     | `e2e/projects.spec.ts`, `integration/planned.test.ts`                                                                                              |
| F15 | ⏳     | `e2e/projects.spec.ts` (in-app navigation, closing the tab, no warning after save)                                                                 |
| F16 | ⏳     | `e2e/projects.spec.ts`                                                                                                                             |
| F17 | ⏳     | `e2e/projects.spec.ts`                                                                                                                             |
| F18 | ⏳     | `e2e/community.spec.ts` (success + missing title)                                                                                                  |
| F19 | ⏳     | `e2e/community.spec.ts`                                                                                                                            |
| F20 | ⏳     | `e2e/community.spec.ts`                                                                                                                            |
| F21 | ⏳     | `e2e/projects.spec.ts` (Strudel code + project file)                                                                                               |
| F22 | 🟡     | delete: `prototype/PrototypeApp.test.tsx`, `model/project.test.ts` · rename/duplicate/reorder: `it.todo`                                           |
| F23 | ⏳     | `integration/planned.test.ts` (the code panel is not editable yet)                                                                                 |

## Data

| ID  | Status | Tests                                                      |
| --- | ------ | ---------------------------------------------------------- |
| D1  | ⏳     | `integration/planned.test.ts`                              |
| D2  | ⏳     | `e2e/projects.spec.ts`                                     |
| D3  | ✅     | `model/project.test.ts`                                    |
| D4  | ✅     | `model/project.test.ts`, `prototype/PrototypeApp.test.tsx` |
| D5  | ⏳     | `integration/planned.test.ts`, `e2e/community.spec.ts`     |
| D6  | ⏳     | `e2e/community.spec.ts`                                    |
| D7  | ⏳     | `e2e/projects.spec.ts`                                     |

## Interface & interaction

| ID  | Status | Tests                                                                                                                                                  |
| --- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I1  | ✅ 👤  | `e2e/workspace.spec.ts` (the four areas exist) · manual: users can tell them apart                                                                     |
| I2  | 🟡 👤  | Mute/Solo: `prototype/PrototypeApp.test.tsx`, `e2e/workspace.spec.ts` · playback/record tooltips: `fixme` · manual hover check                         |
| I3  | ✅     | `prototype/PrototypeApp.test.tsx`, `e2e/workspace.spec.ts`                                                                                             |
| I4  | ✅     | `prototype/PrototypeApp.test.tsx`, `e2e/workspace.spec.ts` (checks the rendered color changes)                                                         |
| I5  | ✅ 👤  | `prototype/PrototypeApp.test.tsx`, `e2e/workspace.spec.ts` (playhead moves) · manual: in time with the music                                           |
| I6  | 🟡     | playback error: `prototype/PrototypeApp.test.tsx` · save/publish/form feedback: ⏳ `e2e/projects.spec.ts`, `e2e/community.spec.ts`, `e2e/auth.spec.ts` |
| I7  | 🟡 👤  | New-track dialog cancel: `prototype/PrototypeApp.test.tsx` · Delete/Export dialogs: ⏳ `e2e/projects.spec.ts` · manual                                 |
| I8  | 🟡     | Workspace marked current: `e2e/navigation.spec.ts`, `components/App.test.tsx` · all pages: ⏳                                                          |
| I9  | ⏳ 👤  | `e2e/navigation.spec.ts`: text contrast check, `fixme` because it **currently fails** (see below) · manual: non-text 3:1                               |
| I10 | ✅ 👤  | `e2e/workspace.spec.ts` (C3 test) · manual beginner session                                                                                            |
| I11 | ✅     | `prototype/PrototypeApp.test.tsx`, `e2e/workspace.spec.ts`                                                                                             |
| I12 | ⏳ 👤  | `e2e/community.spec.ts` · manual                                                                                                                       |

## Constraints

| ID  | Status | Tests                                                                                                                                                                                         |
| --- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1  | ✅ 👤  | `e2e/navigation.spec.ts` (loads with no errors) · manual: other browsers                                                                                                                      |
| C2  | 👤     | manual code review + listening                                                                                                                                                                |
| C3  | ✅     | `e2e/workspace.spec.ts`                                                                                                                                                                       |
| C4  | ✅     | `model/codegen.test.ts`, `prototype/codegen.test.ts`: every kit, piece, instrument, sound, variant and effect is checked with Strudel's own mini-notation parser (`helpers/strudelSyntax.ts`) |
| C5  | ⏳     | `integration/planned.test.ts`, `e2e/projects.spec.ts`                                                                                                                                         |
| C6  | ✅ 👤  | `helpers/strudelSyntax.ts` rejects any method outside `SUPPORTED_METHODS`; `prototype/codegen.test.ts` · manual UI review                                                                     |
| C7  | ✅ 👤  | CI runs `npm test` + `npm run test:e2e` · manual clean-clone check                                                                                                                            |

## Known failures found by these tests

- **I9 text contrast** (`npx playwright test -g I9` after removing `fixme`): grey `<small>` captions in the prototype library and track list (about 2.9–4.3:1), code comments (3.4–4.4:1), the "Coming soon" placeholder (3.5:1), the ✕ delete buttons (2.7–2.9:1), and the toolbar hint (4.48:1).
