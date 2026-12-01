# Strudel Sous

**Group 4:** Zara Ceraj, Mateo Wu Chen, Alexandra Peterson, Chiara Wedd, Victor Kang-Wei Feng

## About the Project

[Strudel](https://strudel.cc) is a browser-based live-coding language for making music. Users write short lines of code that describe rhythms, melodies, and effects, and the music changes as soon as the code runs.

### The Problem

Everything in Strudel happens in a text editor. Beginners have to learn JavaScript-style syntax, Strudel's mini-notation for patterns (for example `s("bd*2 [~ sd]")`, where symbols control timing), and musical concepts like tempo and layering, all at once. A line of code doesn't show which sounds play when or how layers fit together, and broken syntax and technical error messages make the learning curve steeper.

### Our Solution

**Strudel Sous** is a visual interface for Strudel that replaces typing with direct actions, lays patterns out visually, gives immediate feedback, and prevents invalid code. It always shows the Strudel code it generates, so users can connect what they see and hear to the actual language and learn it over time.

What the workspace does now:

- **Drag a drum kit or an instrument** from the sidebar onto the tracks (or click it). Instruments are grouped by type (keys, mallets, strings, winds, synths), each with its own colour.
- **Drum kits** use a step sequencer: one row per drum, 68 drum machines to choose from, and a sample picker per drum.
- **Instruments** have two views: **Chords** (pick chords that fit the key and place them on a 4-bar timeline, down to eighth notes) and **Notes** (a piano roll with held notes, a playable keyboard and computer-key "musical typing", with optional recording into the pattern).
- Sliders, dropdowns and steppers instead of typed values: tempo, volume, mute/solo, key, scale, chord style, FM and vibrato for synths.
- A **code panel** that shows the generated Strudel code live and highlights the selected track's lines.

Planned: saving projects, accounts, a community page, and an editable code panel that syncs back to the workspace.

### Target Users

People who enjoy making or listening to music but have little or no coding experience. For example, a college student who plays an instrument, has seen live coding and found it interesting, and wants to try digital music production.

## The Team

We are five students in Northeastern's GUI Programming course (Fall 2026).

- **Zara Ceraj** (Computer Science)
- **Mateo Wu Chen** (Electrical Engineering)
- **Alex Peterson** (Computer Science + Media Arts)
- **Chiara Wedd** (Computer Science)
- **Victor Kang-Wei Feng** (Computer Science)

## How to Build and Run

**Requirements:** [Node.js](https://nodejs.org) 20 or newer.

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/zceraj/gui-project-group4.git
   cd gui-project-group4
   npm install
   ```
2. Start the app:
   ```bash
   npm run dev
   ```
   Then open http://localhost:5173 in your browser.
3. Run the tests:
   ```bash
   npm test                          # unit + component tests
   npx playwright install chromium   # one-time setup for browser tests
   npm run test:e2e                  # end-to-end browser tests
   ```
4. Build for production (optional):
   ```bash
   npm run build      # outputs to dist/
   npm run preview    # serves the build locally
   ```

**Development:** `npm run test:watch` (tests in watch mode), `npm run lint`, `npm run format`, `npm run typecheck`, `npm run clean` (deletes build and test output), `npm run clean:all` (also deletes `node_modules`; run `npm install` afterward).

**Tech stack:** React 18 + TypeScript, Vite, [`@strudel/web`](https://strudel.cc) for audio, Vitest + React Testing Library for unit/component tests, Playwright for end-to-end tests.

## Project Structure

```
src/
  model/        Data model and Strudel code generation (no React)
  controller/   App state and the audio engine wrapper
  components/   React UI panels
tests/
  model/        Unit tests for code generation
  components/   UI behavior tests
  e2e/          Browser tests
```
