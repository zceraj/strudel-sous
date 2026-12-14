# V4 verification results

Execution date: December 13, 2026 (America/New_York). Host logs may show UTC December 14. Source: the existing Strudel SOUS GUI archive and preserved local V3 delivery, not a newly fetched GitHub checkout. No push, merge or deployment was performed.

## Baseline and preservation

The archive in Downloads was inspected and extracted without generated dependencies/builds. All 205 retained source/evidence files matched the preserved V3 delivery byte for byte. The initial source baseline passed 236 unit/component tests, 29 native checks and production build (v4-baseline-*.txt). Remote git inspection failed because this session's Git/credential helper could not authenticate; current remote branch contents were not verified.

V4 retains all baseline musical functionality and tests. A few existing expectations intentionally reflect the new product behavior: empty eligible instruments now emit named rest code, Guitar is the first group, and track selection targets the track name instead of its newly introduced reorder handle. Tests were not deleted to hide failures. Detailed source comparison is in V4_FILE_CHANGES.md and v4-preservation.json.

## Executed results

| Check                                                          | Result                                                                    | Raw evidence                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Vitest model/components, 12 files                              | 253 passed, zero failed/skipped                                           | v4-unit.txt                                                                  |
| Native Node                                                    | 29 passed, zero failed/skipped                                            | v4-native.txt                                                                |
| Full Chromium suite                                            | 63 passed, zero failed/skipped                                            | v4-browser.txt                                                               |
| ESLint / TypeScript                                            | Passed                                                                    | v4-lint.txt / v4-types.txt                                                   |
| Prettier                                                       | Passed                                                                    | v4-format-check.txt                                                          |
| Root production build                                          | Passed, 145 modules                                                       | v4-build.txt                                                                 |
| /strudel-sous/ production build                                | Passed                                                                    | v4-build-subpath.txt                                                         |
| Actual built-root GUI edit/code/real Play-Stop                 | Passed; no page errors                                                    | v4-production-root.txt                                                       |
| Actual built-subpath GUI edit/code/real Play-Stop              | Passed; no page errors                                                    | v4-production-subpath.txt                                                    |
| Source-only installation, new empty npm cache, online registry | 343 packages installed successfully                                       | v4-clean-online-install.txt                                                  |
| Clean-copy lint/types/unit/native/build                        | Passed (all exits 0)                                                      | v4-clean-exits.json; v4-clean-*.txt                                          |
| Fresh production-only npm audit                                | Exit 0; zero reported vulnerabilities                                     | v4-audit-production.json                                                     |
| Fresh full npm audit                                           | Exit 1; five affected development packages: 1 low, 1 moderate, 3 critical | v4-audit.json                                                                |
| Actual production screenshots                                  | Five before and five after                                                | docs/screenshots/v4-{before,after}-{desktop,light,notes,collapsed,phone}.png |

The clean online-installed copy also passed all 63 Chromium tests (v4-clean-browser.txt; v4-clean-final-exits.json). Its final source/config/test hashes match the working copy (v4-clean-source-comparison.json).

Total executed automated tests: **345** (253 + 29 + 63), versus 320 in V3. The final source-only online reinstall uses the unchanged lockfile, not copied node_modules. Install emitted existing eslint/encoding deprecation and npm install-script-policy notices; the clean build still succeeded. npm's host http-proxy warning and Vite's unchanged large lazy Strudel chunk warning are retained, not test failures. The Strudel chunk is about 659 kB (218 kB gzip); projection adds lazily loaded pattern chunks.

## What the new tests establish

tests/model/v4.test.ts adds ten cases for real Strudel chord projection, activity density/masks/mute/solo/gain/bounds, valid empty-track code and immutable reorder. tests/components/V4.test.tsx adds seven cases for shelf/toolbar/source selection, save and single-step history. Tests/e2e/v4.spec.ts adds eight cases across both themes, pointer/keyboard reorder, live phase, Tab cancellation, real chord rendering/scheduling, empty-track silence and the full-height code button.

The pure projection test uses real installed core/mini/tonal pattern math and mocks only an unused Kabelsalat integration export needed by the Node test loader. The mock throws if constructed. Component tests mock projection/audio and do not prove sound. Two V4 browser cases use the real Strudel engine: opening a chord preview creates no AudioContext; explicit Play produces oscillator pitches/onsets matching every projected rectangle, with one context and no duplicated voices. An empty mixed-instrument program starts no oscillators. Detailed projection/scheduler measurements are in v4-chord-audio.json.

Existing real transport tests were rerun: oscillator/chord/decoded synthetic-WAV scheduling, cancellation, remaining held duration, tempo, repeated seeks and long arrangement bounds. Their test-generated JSON evidence was refreshed in this run. These probes demonstrate actual scheduling and an active audio graph, not human listening or a successful remote-sample audition.

The first V4 pointer test failed because the handle was offscreen in its setup. The test now scrolls it into view before measuring coordinates. It then passed alone and in the complete suite. No hidden functional exception or product workaround was introduced.

## Browser and visual scope

Chromium 159.0.8154.6, Playwright's existing installed revision, ran actual React/Vite source through the documented socket-free HTTPS request-interception fixture. Normal localhost hosting/CI was not reverified here. Root/subpath smokes and screenshots separately load actual generated production assets through interception. External sample manifests are empty fixtures; synthetic audio fixtures are explicitly identified. No published site or GitHub action was exercised.

Before screenshots use the untouched V3 production build; after screenshots use final V4 build. Themes, 1440px desktop, 900px collapsed code, 400px phone and chord preview were inspected. Automated responsiveness/scaling is not native browser zoom. The tests retain keyboard/dialog focus and CSS token contrast checks, but do not constitute a full WCAG or screen-reader audit.

## Open limits

Human listening, the entire remote sample catalog, native touch/zoom, Safari/Firefox, real mobile hardware and a new beginner usability study remain pending. Run tests/manual/V4_REGRESSION.md plus all retained music/transport worksheets. No final human pass count is claimed.

The activity drawing is approximate musical density, not rendered audio amplitude. Chord preview is deliberately read only and preserves a single chosen playback source. Exact voicing comes from installed Strudel; a projection load failure offers retry. Native drag/touch behavior needs real-device review.

The five development dependency vulnerabilities remain open; production-only zero is the registry's known-advisory result at this time, not a security guarantee. No dependency/lockfile migration was made in this focused GUI revision. See docs/DEPENDENCY_SECURITY.md.

The ZIP is source complete and intentionally excludes node_modules, dist, browser reports/caches, secrets and conversation-transfer documents. Its hash-validated entry manifest is FILES_SHA256.txt. The separate delivery receipt records file count, size and ZIP hash.
