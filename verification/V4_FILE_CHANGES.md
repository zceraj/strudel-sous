# V4 file changes and preservation

Comparison to the supplied V3 source, December 13, 2026. No baseline file was removed. All source is present in the ZIP; this is an index, not a patch-only delivery. FILES_SHA256.txt is the final complete archive-content manifest.

## Modified source, tests and official documents

| File                                  | Status   |
| ------------------------------------- | -------- |
| Changelog.md                          | Modified |
| docs/ARCHITECTURE.md                  | Modified |
| docs/DEPENDENCY_SECURITY.md           | Modified |
| Instructions.md                       | Modified |
| README.md                             | Modified |
| src/components/App.tsx                | Modified |
| src/components/CodePanel.css          | Modified |
| src/components/CompositionActions.tsx | Modified |
| src/components/Editor.tsx             | Modified |
| src/components/EditorParts.tsx        | Modified |
| src/components/Icon.tsx               | Modified |
| src/components/InstrumentEditor.tsx   | Modified |
| src/components/NotesView.css          | Modified |
| src/components/NotesView.tsx          | Modified |
| src/components/Palette.tsx            | Modified |
| src/components/PlaybackControls.css   | Modified |
| src/components/PlaybackControls.tsx   | Modified |
| src/components/PlaybackTimeline.css   | Modified |
| src/components/PlaybackTimeline.tsx   | Modified |
| src/components/TrackList.css          | Modified |
| src/components/TrackList.tsx          | Modified |
| src/controller/useProject.ts          | Modified |
| src/model/codegen.ts                  | Modified |
| src/model/trackActions.ts             | Modified |
| Testing.md                            | Modified |
| tests/components/App.test.tsx         | Modified |
| tests/REQUIREMENTS.md                 | Modified |
| vite.config.ts                        | Modified |

## Added files

| File                                     | Status |
| ---------------------------------------- | ------ |
| docs/GUI_V4.md                           | Added  |
| docs/screenshots/v4-after-collapsed.png  | Added  |
| docs/screenshots/v4-after-desktop.png    | Added  |
| docs/screenshots/v4-after-light.png      | Added  |
| docs/screenshots/v4-after-notes.png      | Added  |
| docs/screenshots/v4-after-phone.png      | Added  |
| docs/screenshots/v4-before-collapsed.png | Added  |
| docs/screenshots/v4-before-desktop.png   | Added  |
| docs/screenshots/v4-before-light.png     | Added  |
| docs/screenshots/v4-before-notes.png     | Added  |
| docs/screenshots/v4-before-phone.png     | Added  |
| docs/screenshots/V4_INDEX.md             | Added  |
| scripts/capture-v4.mjs                   | Added  |
| src/controller/chordProjection.ts        | Added  |
| src/controller/useTrackReorder.ts        | Added  |
| src/model/activity.ts                    | Added  |
| tests/components/V4.test.tsx             | Added  |
| tests/e2e/v4.spec.ts                     | Added  |
| tests/manual/V4_REGRESSION.md            | Added  |
| tests/model/v4.test.ts                   | Added  |

## Byte-preservation checks

The following key boundaries match V3 exactly; SHA-256 values are in v4-preservation.json:

- package.json
- package-lock.json
- .github/workflows/ci.yml
- src/model/types.ts
- src/model/persistence.ts
- src/model/catalog.ts
- src/model/drumKits.ts
- src/model/song.ts
- src/model/examples.ts
- src/model/project.ts
- src/controller/strudelEngine.ts
- src/controller/usePlayback.ts
- src/controller/seekPattern.ts
- src/controller/transport.ts
- src/controller/preview.ts
- src/components/HelpGuide.tsx

The model/controller as a whole are intentionally not byte-identical: V4 adds activity/projection/reorder and extends empty-track generation/history. The existing engine, seek controller, JSON schema, validation, catalogs and guide are unchanged. Existing model/audio tests remain; some UI assertions now reflect approved empty-code/shelf/handle behavior. Refreshed audio probe JSON and current logs are evidence, not product inputs.
