# GUI-R25 verification

The isolated work tree was extracted from the local Downloads copy of the V4 source ZIP. The input's SHA-256 matches the previous V4 delivery, and the supplied attachment reports the same byte count. The requirements identify cb7d96b as the team's last confirmed main commit. The ZIP has no Git metadata, so this work verifies the archive baseline rather than the remote Git commit.

| Check                        | Unmodified V4                                               | GUI-R25                        |
| ---------------------------- | ----------------------------------------------------------- | ------------------------------ |
| Lockfile install             | 343 packages via npm ci with the existing offline npm cache | Same installed lockfile        |
| Lint, formatting, TypeScript | Passed                                                      | Passed                         |
| Native checks                | 29 passed                                                   | 29 passed                      |
| Vitest                       | 253 passed                                                  | 260 passed                     |
| Chromium                     | 63 passed                                                   | 66 passed                      |
| Distinct automated tests     | 345                                                         | 355                            |
| Production build             | Root passed                                                 | Root and /strudel-sous/ passed |
| Built asset smoke            | Previously covered in V4                                    | Root and subpath passed        |

See the baseline and release text logs in verification/r25. Browser tests use the repository's socket-free Vite middleware fixture in Chromium. Built smokes load actual generated assets at both root and subpath. The new cases reuse the real-engine harness for Web Audio. The probe logs the first-bar C4, the final-step C5, audio graph disconnection and scheduled events on subsequent passes. The test also polls for signal below an RMS threshold of 0.00001 after the cutoff. A separate case seeks to a final-step note before a silent section and checks completion at the end of that section. Fixture manifests replace remote samples for these targeted tests.

Seven unit/component cases and three browser cases were added. The existing manual Stop phase test now explicitly enables Repeat, preserving its original looping coverage. The ten new cases exercise default single play, restart, live toggles, a late scheduler query, section loops, seeking, tempo, reused-section length edits, Clear/Undo, code/draft history isolation, keyboard and narrow layouts.

The browser probe verifies audio scheduling and disconnection with a real oscillator. Human listening, remote instrument/sample audition, real mobile devices and browsers other than Chromium remain for manual review. Dependency manifest and lockfile hashes match V4. The existing V4 security findings are historical and this feature did not change dependencies.

The before image is docs/screenshots/v4-after-desktop.png from the baseline. The release captures are docs/screenshots/r25-repeat-off.png and docs/screenshots/r25-repeat-on-narrow.png.
