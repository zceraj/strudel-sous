# Strudel SOUS changelog

## Initial implementation baseline — 2026-12-03

**Status:** Existing implementation baseline used for subsequent development and refinement.

**Implementation:** The project already included a React and TypeScript interface integrated with Strudel, visual music composition tools, instrument tracks, drum patterns, melodic editing, playback controls, generated Strudel code, and song arrangement functionality.

**Development context:** This baseline served as the foundation for the final implementation. Rather than rebuilding the application, subsequent revisions focused on improving usability, completing functional requirements, strengthening automated testing, and refining the graphical interface.

**Reason:** Preserving the existing musical composition functionality allowed development to concentrate on improving the user experience, reliability, and accessibility while maintaining compatibility with the established project architecture.

## GUI redesign — 2026-12-08

**Direction:** Modern & Playful. This revision preserves the final composer's model, controllers, generated-code semantics and version-1 file format.

- Consolidated header/file actions and persistent transport; moved rare project and track commands into keyboard-operable disclosures, with portal positioning, outside dismissal and focus return.
- Added searchable/collapsible instrument families and tactile family icons, keeping every existing instrument, click and drag workflow.
- Compacted arrangement and track rows. Numbered bar participation has a shape/pattern distinction from global Mute/Solo. Added copy vs reuse and shared-pattern explanations.
- Numbered every sixteenth step, grouped beats, showed the current editing bar, and explained loop repetition.
- Labeled every piano key and separated keyboard shortcuts from click/touch keys. Added accessible slider-backed synth dials with real 0–8, 0.5-step values.
- Replaced generic help with contextual, dismissible guidance and real Kick-cell highlights. Corrected loading language.
- Widened the read-only code panel, added horizontal scrolling and optional wrapping, and preserved exact code export/highlighting.
- Retained light/dark system themes, improved tokens, focus and smaller-screen organization; kept reduced-motion and forced-colors support.
- Retained all 207 baseline Vitest tests and extended them with 8 redesign tests; extended 29 browser tests with 9 redesign checks. Updated helpers for the new menus/categories. Added a socket-free Vite/Playwright adapter for restricted environments.
- Added actual production before/after screenshots, redesign architecture/acceptance notes, verification logs and a complete manual regression checklist.

**Feedback provenance:** A prior team-reported baseline review recorded 72 of 73 manual checks as passing and one tutorial-clarity concern, with no confirmed functional failure. These are reported baseline results, not results of the redesigned or final build; the original completed check-by-check results were not independently reverified in this changelog audit. No new human usability study is claimed. GUI1–GUI9 and their verification limits are described in Testing.md and verification/REDESIGN_RESULTS.md.

**Scope:** No community/authentication/library features, new effects, master volume, audio export or editable-code parser were introduced. Copy sections duplicates participation/length, while track patterns remain shared; reuse references the same section. This makes the existing behavior explicit.

Each entry is dated by when the change was implemented. The requirement changes below were implemented on **2026-12-07**, following the professor's scope feedback. The original Requirements Specification is unchanged; it remains the reference these entries are measured against. Original requirement sentences below are transcribed from that PDF; table priorities are described separately.

The final scope follows the professor: composition first, with no accounts, community publishing or full project library. Baseline snapshot: eabb7a7481830b1a46b64853eaeaf5af1b476811. Requirements not listed as changed retain their original intent: F6–F9, F13, D4, I1, I3, I10, C1–C4. Their implementation/test mapping is in Testing.md. N1–N6 are new ids without collisions.

## F1 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a new user submits valid registration information, the system creates an account and redirects them to the home page

**Reason:** The professor explicitly requested composition-only scope. Registration adds account and backend work before a user can make music.

## F2 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a user submits incomplete registration information, mismatched passwords, or invalid credentials, the system prevents submission and then displays the corresponding error message

**Reason:** No registration or credential form exists after the account gate is removed; importing music has separate validation under N1.

## F3 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a registered user signs in with valid credentials, the system opens their main home page and displays their available projects

**Reason:** Direct composer entry and local draft recovery replace sign-in and account-specific project retrieval.

## F4 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When a user selects “Create Project” the system opens a new workspace with an empty musical pattern and default controls

**Revised:** Fresh users enter the composer directly. A valid browser draft is restored when present. Clear workspace confirms replacement with one empty Intro, retaining composition name and BPM.

**Reason:** The professor removed home/library flows; prototype testers needed an immediate, actionable start. Reset is reversible through session history.

## F5 — 2026-12-07

**Change:** Revised; Should-have retained.

**Original:** When a first-time user enters the workspace, the system displays an introductory tutorial that can be completed or skipped

**Revised:** Show a nonmodal, dismissible five-tip guide on first visit; allow Previous/Next/Finish and reopen from Help. Editing stays available.

**Reason:** Prototype page 8 found users could not place beats after adding instruments. Actionable written guidance and an example address that task without placeholder video production.

## F10 — 2026-12-07

**Change:** Clarified; Must-have retained.

**Original:** When a user changes a track parameter such as volume, tempo, or an effect, the interface updates the corresponding value and generated Strudel expression

**Revised:** Tempo is global (60–180 BPM). Per-track volume is 0–1.5; chord styles/ranges and synth-only FM/vibrato update the same generated program.

**Reason:** The TA asked for instrument/function/interaction mappings. Track-local tempo would contradict the shared musical clock. Additional unverified effects were not exposed.

## F11 — 2026-12-07

**Change:** Hardened; Must-have retained.

**Original:** When a user presses “Play”, the system executes the generated Strudel code and begins audio playback, and when “Stop” is pressed, playback stops

**Revised:** Play runs the generated program through Strudel. Loading is visible; Stop cancels pending requests; failed initialization can retry; stale evaluations cannot restart the transport.

**Reason:** Static inspection found Stop/load races and permanently rejected initialization caching. Model/control tests cover races, while real audio remains a manual verification obligation.

## F12 — 2026-12-07

**Change:** Priority increased from Should-have to Must-have.

**Original:** When a user activates Mute on a track, that track becomes silent while other tracks continue playing. When Solo is activated, only the selected track is heard

**Revised:** Muted tracks are omitted; Solo restricts playback to soloed, unmuted tracks. Activating Mute/Solo clears the conflicting flag on that track; multiple soloed tracks can layer.

**Reason:** Layer isolation is essential for debugging a beginner's composition. Text labels, tooltips and active states address the prototype's unclear S/M controls.

## F14 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When a user selects “Save”, the system stores the current project and displays confirmation with an updated save timestamp

**Revised:** Save draft writes one validated composition and timestamp to this browser's localStorage. Autosave follows a 600 ms editing pause; failure reports unsaved work.

**Reason:** The professor removed the project library. A single recoverable draft supports composition without account/database complexity and addresses a tester leaving without saving.

## F15 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When a user attempts to leave a workspace containing unsaved changes, the system displays a warning allowing them to cancel or continue leaving

**Revised:** Warn on browser unload while edits differ from the successfully saved model. Confirm Clear, example loading and file import; retain undo for replacement/deletion.

**Reason:** Autosave reduces loss but does not authorize destructive replacement. Browser-native warnings have browser-controlled wording and cannot be guaranteed before a user gesture.

## F16 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When a user opens “My Projects” and selects a saved project, the system loads its previously saved tracks, patterns, and settings

**Revised:** Restore the local browser draft or import a validated version-1 JSON file after confirmation, preserving tracks, patterns, settings and arrangements.

**Reason:** My Projects and folders are removed. Portable files and recovery meet the underlying need to continue composing without rebuilding a library.

## F17 — 2026-12-07

**Change:** Removed (was Should-have).

**Original:** When a user requests to delete a project, the system displays a confirmation dialog and deletes the project only after confirmation

**Reason:** There is no stored-project library to delete from. Clear/replacement safeguards and reversible track edits are independently covered by F15/N4.

## F18 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a user publishes a project with the required information, the system adds the project to the Community page and displays a success confirmation

**Reason:** The professor specifically requested dropping community features. Publishing would require remote persistence, account identity and moderation flows unrelated to composing music.

## F19 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a user opens the Community page, the system displays available published songs and allows users to view song details and creator profiles

**Reason:** Browsing community/creator profiles is outside the narrowed product. An original local example supports learning without a social service.

## F20 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a user updates their profile information and selects Save, the system stores the changes and displays the updated information

**Reason:** Account settings have no role in an account-free local composer. The one preference a profile would have held, light or dark appearance, is now a top-bar switch stored in the browser (see the 2026-12-14 theme entry).

## F21 — 2026-12-07

**Change:** Revised formats; Should-have retained.

**Original:** When a user exports a project in a supported format, the system generates a downloadable file containing the corresponding project information or Strudel code

**Revised:** Export versioned JSON for editable music and .strudel for the currently shown program; Copy code is also available. No MP3/audio recording export.

**Reason:** Prototype users confused Share/Export. Separate labels explain local draft, editable file and code. Audio encoding/recording was not justified without verified capture support.

## F22 — 2026-12-07

**Change:** Completed and clarified; Should-have retained.

**Original:** When a user renames, duplicates, deletes, or reorders a track, the workspace updates the track arrangement and corresponding project data

**Revised:** Rename, deep-duplicate, delete and move tracks up/down. Copies get new ids and independent nested music/section participation. Deletion cleans section references and Undo can restore it.

**Reason:** Experienced prototype users expected conventional editing. Keyboard-accessible explicit actions avoid requiring a drag gesture.

## F23 — 2026-12-07

**Change:** Removed/deferred (was Nice-have).

**Original:** When a user submits invalid or unsupported Strudel Code through the code editor, the system displays an error without discarding the last valid musical pattern

**Reason:** The code panel remains read-only. Reliable arbitrary bidirectional parsing would introduce a second state authority and unsupported musical syntax. Execution failures are surfaced under F11/N3 without discarding the visual model.

## D1 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When a project is saved, its name, instrument tracks, sound selection, patterns, effects, tempo, and generated Strudel Code must be preserved

**Revised:** Persist the complete validated Project; regenerate equivalent code from that model after load rather than storing a second editable program.

**Reason:** One source of truth avoids drift between saved visual state and code. Round-trip tests assert model and generated-code equality.

## D2 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When the user reopens a saved project after closing and reopening the application, the workspace must restore the previously saved musical configuration

**Revised:** Closing/reopening the same browser origin restores its last valid draft; exported JSON can transfer music elsewhere.

**Reason:** No account-backed library. Storage is browser/origin-specific and export remains necessary for durable portable backups.

## D3 — 2026-12-07

**Change:** Implementation strengthened; Must-have retained.

**Original:** Each instrument track must maintain a unique identifier, instrument type, sound selection, pattern data, and the track-specific settings

**Revised:** Tracks and sections use UUID-based stable ids. Import rejects duplicate ids and broken references; deep copies receive new ids.

**Reason:** Session counters could collide after reload/import. Persistent identity must remain independent of display names and track order.

## D5 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** Each published community project must retain its title, description, creator, and associated musical project data

**Reason:** Community publishing metadata is unnecessary after F18/F19 are removed. Composition name and musical data remain local/file data.

## D6 — 2026-12-07

**Change:** Removed (was Must-have).

**Original:** When a user updates their account information, the new values must remain available after signing out and signing back in

**Reason:** No account or sign-out lifecycle remains. This avoids an otherwise unjustified remote persistence contract.

## D7 — 2026-12-07

**Change:** Removed (was Should-have).

**Original:** When a user deletes a project after confirmation, it must no longer appear in their project list or be available through the normal navigation

**Reason:** No project list/library exists. The single local draft is replaced through deliberate composition operations; files stay under the user's control.

## I2 — 2026-12-07

**Change:** Clarified; Must-have retained.

**Original:** When a user hovers over an unfamiliar control, including “Mute”, “Solo”, Track recording, or playback controls, the system displays a descriptive tooltip

**Revised:** Use descriptive names/tooltips and visible Mute/Solo text, plus labelled Rename/Duplicate/Up/Down/Delete and recording controls.

**Reason:** Prototype feedback showed abbreviations/drag handles were not self-explanatory. Explicit labels provide both keyboard and pointer access.

## I4 — 2026-12-07

**Change:** Strengthened; Must-have retained.

**Original:** When a user activates or deactivates a pattern step, the cell must immediately change appearance to indicate its current state

**Revised:** Active cells expose aria-pressed, filled backgrounds and a visible hit dot; unavailable drum rows are labelled and disabled.

**Reason:** No-colour-only state and kit availability feedback make the beat grid more understandable and avoid silently editable unavailable sounds.

## I5 — 2026-12-07

**Change:** Clarified; Should-have retained.

**Original:** During playback, the workspace must visually indicate the current playback position within the musical pattern

**Revised:** Read scheduler cycles into bar/step/section positions; hide editor playhead when another section is playing.

**Reason:** A second wall-clock timer could drift from audio. Baseline arrangement timing and section loop behavior are preserved.

## I6 — 2026-12-07

**Change:** Revised examples; Must-have retained.

**Original:** When an action succeeds or fails, for example saving, publishing, or submitting a form, the interface must display the corresponding confirmation or descriptive error message

**Revised:** Show draft timestamps, import/download/copy feedback and descriptive validation/storage/playback errors; preserve current music on failure.

**Reason:** Publishing and account forms are removed. Feedback now corresponds to actual composition actions; requesting a download is not reported as proof it was saved to disk.

## I7 — 2026-12-07

**Change:** Revised dialogs; Must-have retained.

**Original:** When the user opens a dialog, such as “Save”, “Export”, or “Delete” Confirmation, the dialog must provide clearly the labeled actions to confirm or cancel the operation

**Revised:** File/example replacement dialogs have Confirm/Cancel, initial Cancel focus, Tab trapping, Escape and focus return. Clear/shorter-loop use labelled inline confirmations. Save/export are direct actions.

**Reason:** Predictable reversible controls address paper-prototype data loss. Native unload dialogs remain browser-controlled.

## I8 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When a user navigates between the Home, Workspace, Projects, Community, And Settings pages, the navigation controls must consistently indicate the current location

**Revised:** Keep Workspace as the current location; expose Help in the same composer rather than navigating among removed pages.

**Reason:** Single-workspace composition eliminates navigation/account/library complexity while retaining orientation.

## I9 — 2026-12-07

**Change:** Implementation strengthened; Should-have retained.

**Original:** Text and interactive controls must maintain a contrast ratio of at least 4.5:1 for normal text and 3:1 for essential non-text UI indicators

**Revised:** Check text token pairs at 4.5:1 and essential cell borders at 3:1 in both light and dark themes, with named controls and focus indicators. Full rendered accessibility remains a manual check.

**Reason:** The prototype explicitly identified weak contrast. Dimming entire muted tracks was removed because it also reduced text readability.

## I11 — 2026-12-07

**Change:** Clarified; Must-have retained.

**Original:** When a user changes instrument categories, the editor must display relevant controls and hide controls that do not apply to the selected instrument

**Revised:** Show drum-kit rows/variants, pitched note/chord controls and synth-only effects in their applicable contexts. Preserve hidden-mode music.

**Reason:** The TA's concern was musical meaning, not just category colours. Keys/winds/strings use real sample identifiers; synths are labelled oscillators.

## I12 — 2026-12-07

**Change:** Revised; Must-have retained.

**Original:** When the interface displays Post and Export actions, the controls must have distinct labels and descriptions explaining their different purposes

**Revised:** Distinguish Save draft (this browser), Export JSON (editable file), Import JSON (reopen), and Copy/Download code (the shown program). No Post action.

**Reason:** The social publishing flow was removed by instructor direction; its underlying lesson about clear action labels still applies.

## C5 — 2026-12-07

**Change:** Clarified; Must-have retained.

**Original:** The system must preserve project data when an operation fails, rather than silently discarding the user’s previously saved work

**Revised:** Validate files before replacing state; reject unsupported bounds/references. Failed saves preserve prior storage and current edits; corrupt drafts block automatic overwriting.

**Reason:** Failure handling now concerns local/file persistence rather than a remote library. Tests assert the actual preservation behavior.

## C6 — 2026-12-07

**Change:** Supported subset made explicit; Must-have retained.

**Original:** The initial release will support a defined subset of Strudel’s musical functions and instrument types rather than attempting to implement the entire Strudel language

**Revised:** Retain existing sample kits, pitched instruments, chords/notes/sections, gain and synth FM/vibrato. Exclude arbitrary code editing, custom sample loading, audio export and unverified additional effects.

**Reason:** The catalog and generator bound implementation complexity. Existing capabilities are preserved rather than replaced with a simpler generic sequencer.

## C7 — 2026-12-07

**Change:** Documentation and verification expanded; Must-have retained.

**Original:** The application must maintain a shared project structure with documented installation instructions, a working development server, and an automated testing directory

**Revised:** Provide Instructions, architecture/state diagrams, individual requirement changes, named tests and a truthful verification report. Keep existing CI and add dependency-free checks.

**Reason:** The final assignment requires a runnable submission and traceable evidence. Network/installation limits are reported rather than recast as passing tests.

## N1 — Safe composition import — 2026-12-07

**Change:** Add a Must-have file boundary.

**Original:** No explicit versioned schema or complete import contract.

**Revised:** Accept only format strudel-sous version 1, valid finite/bounded fields, unique ids and correct arrangement references, at most 2 MB. Discard unknown fields; never evaluate imported code. Confirm before replacing.

**Reason:** File interchange supports music creation without a library; malformed input must not destroy existing work.

## N2 — Sections and song arrangement — 2026-12-07

**Change:** Retain and document the baseline's additional Must-have musical feature.

**Original:** The early prototype focused on a generic step workspace and did not specify the implemented section model.

**Revised:** Support section creation/copy/repeat/rename/length, bar masks, occurrence reorder/removal and selected-section looping, preserving shared references.

**Reason:** Do not discard teammates' advanced arrangement work. Tests distinguish a copied definition from repeating the same definition.

## N3 — Asynchronous audio lifecycle — 2026-12-07

**Change:** Add Must-have recovery/cancellation behavior.

**Original:** The original Play/Stop requirement did not define async initialization, update ordering or device unlock.

**Revised:** Latest request wins; Stop invalidates pending loading/previews; serialize evaluation; retry failed initialization; preserve synchronous gesture context ownership and report evaluation errors.

**Reason:** Real network loading and browser autoplay policies create failure states invisible in the paper prototype.

## N4 — Reversible composition history — 2026-12-07

**Change:** Add Should-have Undo/Redo.

**Original:** No explicit undo history requirement in the graded PDF.

**Revised:** Keep up to 50 past composition states in this session, clear redo on new edit and allow recovery of track deletion or composition replacement.

**Reason:** Conventional creative-tool affordances and protection against accidental deletion were recurring prototype findings. Selection/engine state and history across reloads are excluded.

## N5 — Chords, held notes and musical typing — 2026-12-07

**Change:** Retain and document advanced baseline Should-have editor features.

**Original:** The original melodic-pitch requirement did not define chord timeline, durations or step recording.

**Revised:** Preserve note/chord modes, key/scale views, held notes, chord voicing/styles, on-screen/computer keyboard preview and optional step recording.

**Reason:** These are meaningful instrument/function/interaction mappings, directly addressing TA feedback. Keyboard shortcuts avoid active text inputs/dialogs.

## N6 — Original learning composition — 2026-12-07

**Change:** Add Should-have original starter example.

**Original:** The early tutorial plan used video and did not deliver an executable starter composition.

**Revised:** Load Pocket pastry (drums, bass and piano) only after confirmation; preserve a session undo snapshot and show five actionable guide tips.

**Reason:** Prototype beginners needed to understand what a finished pattern looks and sounds like before building their own.

## Architecture and presentation — 2026-12-07

**Change:** Extend the existing MVC-inspired React/TypeScript architecture.

**Original:** Proposal: Blockly sound/effect/pattern blocks, multiple account/community/library views and a possible backend.

**Revised:** Keep custom drum/chord/piano-roll editors; one Project model; derived read-only code; isolated Strudel adapter; validated local persistence and bounded history; shared purple branding and accessible labels.

**Reason:** Avoid a wholesale replacement of teammates' musical work. Existing visual editors already encode the musical units more directly than generic blocks.

## Test and documentation structure — 2026-12-07

**Change:** Replace obsolete placeholders with actual composition tests.

**Original:** Auth/community/projects/navigation fixtures and integration todo tests referenced unbuilt platform features; required root documentation was absent.

**Revised:** Remove only obsolete scope placeholders, preserve musical tests and mobile context tests, add model/file/history/guide/adapter/contrast/focus cases, and provide all required root docs.

**Reason:** A test map must describe the actual product. Removed requirements are not passing tests. Full suite execution results, including externally run Chromium checks and setup limitations, are recorded in verification/RESULTS.md.

## GUI1–GUI9 — 2026-12-08 acceptance revisions

**Change:** Added measurable GUI acceptance criteria while preserving all retained musical requirements.

| Feature/ID                | Original baseline                                       | Revised behavior                                                                              | Reason                                                                  |
| ------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| GUI1 sound shelf          | Long, always listed sound tiles                         | Search, collapsible families and empty-result recovery                                        | Make instruments easier to find without removing catalog entries        |
| GUI2 actions/chrome       | Three top rows and crowded track buttons                | Two compact persistent rows and accessible project/track disclosures                          | Keep music controls visible and rare actions discoverable               |
| GUI3 tutorial             | Generic step-1/9 instruction without clear targets      | Select/add a real drum editor, explain timing and highlight its actual Kick cells             | Direct response to the reported tutorial ambiguity                      |
| GUI4 drum timing          | Beat-start numbers could be mistaken for steps          | Every step numbered, beats labeled separately, editing-bar context and repetition hint        | Make step/beat/bar concepts visible                                     |
| GUI5 synth                | Unnumbered effect sliders                               | Native slider-backed dial visuals, actual values and explanations                             | Show meaningful settings without changing mappings                      |
| GUI6 keyboard             | Some playable keys had incomplete labels                | All pitches and shortcut/click distinctions visible                                           | Explain why a key can sound without a physical shortcut                 |
| GUI7 sections             | Copy/repeat controls with implicit shared-pattern scope | Explicit copy/reuse names, participation legend and shared-pattern explanation                | Prevent mistaken global-mute or section-pattern assumptions             |
| GUI8 generated code       | Narrow automatically wrapped code                       | Wider read-only code, scroll and optional wrapping                                            | Improve readability while retaining exact exports                       |
| GUI9 accessibility/layout | Existing focus/theme/responsive support                 | More compact panels, menu/dialog/deletion focus tests and contained responsive/scaling checks | Preserve access through the revised layout; manual audit still required |

## Targeted GUI refinement — 2026-12-08

**Change:** Implemented GUI-R01–R13 while preserving the original composition model, sound mappings, schema and architecture. Exact sizes are design targets; full test/verification limits are in verification/REFINEMENT_RESULTS.md.

| ID      | Original                                                      | Revised                                                                                              | Reason                                                 | Verification                                                      |
| ------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------- |
| GUI-R01 | Browser-default/mixed scrollbar treatments                    | Thin theme-colored scrollbars; native mouse, touch and keyboard scrolling retained                   | Reduce visual noise without removing access            | Both-theme browser checks; manual native widgets                  |
| GUI-R02 | Small, muted beat and step labels                             | Larger high-contrast Beat 1–4 and 1–16 labels                                                        | Make timing readable                                   | Both-theme browser font/count checks                              |
| GUI-R03 | Unlabeled drum selector column                                | Visible Drum type heading aligned to its dropdowns                                                   | Explain the row's instrument choice                    | Component/browser headings and alignment                          |
| GUI-R04 | Unlabeled variation steppers                                  | Sample heading with focus/hover/tap help and Escape dismissal                                        | Explain variations without implying timing changes     | Component preview/code and browser tooltip checks                 |
| GUI-R05 | Blank space for one-variation drums                           | Single sound for count=1; not in kit for count=0; existing stepper for count>1                       | Distinguish availability correctly                     | Component/browser checks across real kit inventories              |
| GUI-R06 | One-pixel drum overflow; vertical section-lane spill possible | Correct remove-control column; contain lane focus/playhead; retain genuine horizontal scroll         | Remove phantom scrollbars by correcting layout         | Exact desktop geometry and narrow/long-content reachability tests |
| GUI-R07 | Small collapsed code affordance                               | Lavender full-label native button with hover/pressed/focus states                                    | Make showing code discoverable and reachable           | Browser activation/Escape/focus and contrast-token tests          |
| GUI-R08 | Redundant Workspace link                                      | Removed; branding and skip link retained                                                             | One workspace needs no duplicate navigation            | Updated baseline assertions plus browser absence check            |
| GUI-R09 | Clear hidden in Project                                       | Outlined Clear after Undo/Redo in transport; confirmation and history retained                       | Make reset findable with safe recovery                 | Component/browser cancel, focus, confirmed clear and Undo/Redo    |
| GUI-R10 | Fixed 4/4 plus small count                                    | Derived total track count with singular/plural status; no fixed meter display                        | Keep useful changing information                       | Component/browser add/duplicate/delete/files/history counts       |
| GUI-R11 | Small three-dot target                                        | Lavender-tinted rounded target at least 44px, stronger icon and Track options tooltip                | Make options discoverable without overtaking Play      | Browser target/menu tests across six sound families               |
| GUI-R12 | Small/hidable instructions                                    | 13px-class instructions, right aligned and emphasized on wide screens; visible stacked mobile layout | Use panel space and preserve context                   | Four-width browser visibility/font checks                         |
| GUI-R13 | Small participation legend                                    | 14px-class labels, larger solid/striped indicators and clear spacing                                 | Explain participation distinctly from global Mute/Solo | Component semantics and four-width browser checks                 |

**Additional correction:** The Sample explanation now supports focus/hover/touch activation and Escape. After confirming Clear, focus goes to Undo; Cancel returns to Clear. These accessibility fixes were prompted by new automated failures.

**Dependency review:** The user's reported five vulnerabilities were investigated using attempted live audits, lockfile/cache analysis and primary advisories. Live audit DNS was blocked. Vulnerable toolchain versions remain; no unverified forced upgrade was introduced. See docs/DEPENDENCY_SECURITY.md.

**Documentation:** README, Instructions, Testing, this changelog, the architecture notes and the manual test procedures were updated to match. Dangling documentation links were corrected.

## GUI-R14 / GUI-R15 functional refinements — 2026-12-08

**Change:** Added requirements GUI-R14 (seek within playback) and GUI-R15 (tracks follow the playing section).

**Original:** Play always started at zero. The arrangement indicated the playing section while Tracks could show a different previously selected section.

**Revised:** Add actual musical seeking before/during playback, a draggable/keyboard timeline, occurrence/bar navigation, one-pass time/duration, Start, retained Stop position and explicit whole-song/section-loop scope. Tracks follow the playing occurrence by default; Follow playback or manual section selection permits independent inspection. Scope changes reset transport; the selected section loop stays pinned while inspecting elsewhere.

**Reason:** Review of longer-composition workflows exposed unnecessary replay from the beginning and a mismatch between the section being edited and the section playing. These are targeted composition improvements in addition to R01–R13; this entry does not imply that a separate human usability study was conducted for this revision.

**Implementation decision:** The installed Cyclist has no public cycle setter. Apply a time shift to the complete evaluated pattern through editPattern, evaluate without autostart, serialize/latest-request guard evaluation and scheduler start, and disconnect old output/queued tails. Chase held notes/chords once with their remaining duration. Retain the original data schema, model, generator and project history. See docs/PLAYBACK_TRANSPORT.md.

**Verification:** Added five real-pattern/model cases, nine component cases, five adapter-native cases and five browser transport cases. The final full suite is 236 Vitest, 29 native and 55 Chromium tests. Actual oscillator/chord/local-sample audio scheduling, cancellation and tempo were measured; human listening and other browser engines remain pending.

## GUI-R16-R24 V4 refinements - 2026-12-13

**Original:** V3 passed automated suites, but toolbar grouping, instrument discovery, timeline visualization, chord/note visibility, empty code and track movement needed targeted improvements.

**Revised:** All nine requirements implemented without new product scope or file migration. Detailed criteria are in docs/GUI_V4.md.

| ID  | Original                          | Revised                                                                              | Reason / verification                                                     |
| --- | --------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| R16 | Mixed toolbar order               | Undo/Redo left; Save/Play right; horizontal Tempo and Clear retained                 | Clear hierarchy; theme/geometry browser checks                            |
| R17 | Original family order             | Guitar first; common sounds next; Mallets & Bells last; complete catalog retained    | Discovery; catalog/search/collapse tests                                  |
| R18 | Plain seek range                  | Model activity with played-area contrast under actual seek range                     | Song orientation; density/mask and retained seek tests                    |
| R19 | Notes tab selected separate music | Exact voiced read-only chord preview; explicit independent source                    | Approved user choice; real-pattern and actual oscillator/rectangle checks |
| R20 | Save in upper chrome              | One Save draft beside Play; header status retained                                   | Action grouping; save/recovery tests                                      |
| R21 | Existing intro guide              | Unchanged                                                                            | Requested preservation; source hash and retained tests                    |
| R22 | Empty tracks absent from code     | Named eligible silent rest patterns with real settings                               | Immediate learning feedback; catalog/parser and engine-silence tests      |
| R23 | Menu-only reorder                 | Dedicated staged handle, pointer/touch/keys, cue/autoscroll, one Undo, menu retained | Direct manipulation; data/history/browser/live-phase checks               |
| R24 | Short collapsed code target       | Available viewport height below measured chrome; whole strip button                  | Discoverability; production captures/activation/resize tests              |

**Architecture:** Isolated activity/projection/reorder helpers extend existing boundaries. No projected chord notes are stored or duplicated into code. Existing patterns, catalog, validation, version-1 JSON and audio/seek adapter remain. No dependency added.

**Verification:** 253 Vitest + 29 native + 63 Chromium tests passed (345 total, V3 320). Lint/types, root/subpath builds and built-asset smokes pass. Source-only online installation with an empty cache succeeds. Five production before/after screenshot pairs and logs are included. Listening, native zoom/touch, AT and other browsers remain pending.

**Security:** Fresh audits now succeed: zero production-only known findings; five development-package findings remain (1 low, 1 moderate, 3 critical). Lockfile unchanged; no unrelated toolchain major migration. Earlier DNS-blocked reports are historical. See docs/DEPENDENCY_SECURITY.md.

## GUI-R25 · Single playback and Repeat — 2026-12-14

**Change:** Added requirement GUI-R25. Revises how whole-song playback ends (F11, N2).

**Original:** The whole song looped forever once Play was pressed. The only way to end it was Stop, and there was no notion of a song finishing.

**Revised:** Whole-song playback plays once from the selected position by default. At the end, the player stops the audio and shows the full duration, and the next Play starts again from bar 1. A **Repeat** button beside Save draft restores continuous playback and can be toggled mid-song without restarting audio. Section loops keep repeating regardless. Repeat is a session preference: it is not saved and defaults to off on reload.

**Reason:** Continuous whole-song looping made it difficult to recognize natural song completion and required manual Stop. Single playback makes the end of an arrangement explicit, while the optional Repeat control preserves continuous listening and remains independent of deliberate section looping.

**Implementation:** The playback adapter filters next-pass events before Strudel schedules them (tests/model/songBoundary.test.ts). The existing audio clock detects completion, and the existing Stop path disconnects the audio. Exported programs and saved compositions keep their format and contents.

## I9 / F20 · Light and dark theme switch — 2026-12-14

**Change:** Extended the I9 appearance implementation with a manual light/dark switch. F20 (account-profile editing) remains removed; this is a local view preference rather than restored profile functionality.

**Original:** Light and dark themes followed the operating system's appearance setting only. Changing it meant changing the computer's setting. F20, which would have held preferences in a user profile, was removed with accounts.

**Revised:** A sun/moon button in the top bar switches between light and dark. The choice is saved in the browser and applied before the first paint, so there is no flash of the wrong theme. On a first visit, or when storage is blocked, the system setting is still used. Both themes keep the I9 contrast checks (tests/native/contrast.test.mjs, tests/e2e/accessibility.spec.ts). The theme is a view preference and never enters the composition, its files or Undo history.

**Reason:** A visible theme control lets people choose light or dark appearance without changing operating-system settings or creating an account. The preference is saved in this browser’s local storage for the site; it is not synced across browsers or devices.

**Tests:** tests/components/ThemeToggle.test.tsx and tests/components/NavBar.test.tsx.

## Built-in example composition picker â€” 2026-12-16

**Change:** Expanded the existing Load example feature to support three selectable compositions: Pocket pastry, Groove Build Drop, and Beyond the Horizon.

**Revised:** Beyond the Horizon is selected by default. Users can choose an example through the Project menu, confirm replacement of the current composition, and explore or edit the loaded tracks and arrangement. The existing Undo functionality is preserved.

**Reason:** Complete examples let first-time users and instructors explore the music creation, arrangement, playback, and editing capabilities without building a song from scratch. The original beginner starter remains available.

**Verification:** 268 Vitest tests, 29 native Node tests, and 68 Playwright browser tests passed (365 total), including example selection and keyboard-accessibility checks in light and dark themes. Manual end-to-end listening remains a separate check.
