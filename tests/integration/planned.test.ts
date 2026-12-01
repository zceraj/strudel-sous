/**
 * Integration tests for requirements whose features are not built yet.
 * Each `it.todo` shows up as "todo" in the Vitest report. When the feature lands, replace the
 * `it.todo` with a real test (see tests/REQUIREMENTS.md for the full list).
 */
import { describe, it } from 'vitest';

describe('D1: saving preserves every part of the project', () => {
  it.todo('stores the project name');
  it.todo('stores every track with its type and sound selection (kit, or instrument + tone)');
  it.todo('stores patterns: drum rows (with sample numbers), piano-roll notes with lengths, chord timeline blocks');
  it.todo(
    'stores track settings (volume, mute, solo, FM, vibrato, key, scale, octave, chords/notes view, play style, 7ths, range)',
  );
  it.todo('stores the tempo');
  it.todo('stores the generated Strudel code, and it matches generateCode() of the stored model');
  it.todo('save -> load round-trip produces a project deep-equal to the original');
});

describe('F14: Save', () => {
  it.todo('Save writes the project to storage and returns an updated "last saved" timestamp');
  it.todo('saving twice updates the timestamp and keeps a single copy of the project');
});

describe('C5: a failed operation never discards saved work', () => {
  it.todo('when the storage write throws, the previously saved project is still loadable and unchanged');
  it.todo('when the storage write throws, the user sees an error and the unsaved edits stay in the workspace');
  it.todo('loading a corrupted project shows an error and does not overwrite the stored copy');
});

describe('D5: published community projects keep their metadata and music', () => {
  it.todo('publishing stores title, description, creator and the full project data');
  it.todo('a published project loads with the same tracks and code as the original');
  it.todo('editing the original project afterwards does not change the published copy');
});

describe('F22: renaming, duplicating and reordering tracks', () => {
  it.todo('rename changes the track name in project data and in the generated code comment');
  it.todo('duplicate copies the track settings and pattern under a new unique id');
  it.todo('move up / move down reorders project.tracks and the order inside stack(...)');
});

describe('F23: invalid code typed into the code editor', () => {
  it.todo('shows a descriptive error message for code that does not parse');
  it.todo('shows an error for valid Strudel that uses features we do not support (C6)');
  it.todo('keeps the last valid pattern in the workspace and keeps playing it');
});
