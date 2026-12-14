# V4 before and after captures

Actual production builds in Chromium 159.0.8154.6, December 13, 2026. Before is preserved V3; after is final V4. Both show the same Pocket pastry example. Five pairs are included, alongside older historical screenshots.

| View                  | Before                            | After                           |
| --------------------- | --------------------------------- | ------------------------------- |
| Desktop dark, 1440px  | [Before](v4-before-desktop.png)   | [After](v4-after-desktop.png)   |
| Desktop light, 1440px | [Before](v4-before-light.png)     | [After](v4-after-light.png)     |
| Piano Notes, 1440px   | [Before](v4-before-notes.png)     | [After](v4-after-notes.png)     |
| Collapsed code, 900px | [Before](v4-before-collapsed.png) | [After](v4-after-collapsed.png) |
| Phone layout, 400px   | [Before](v4-before-phone.png)     | [After](v4-after-phone.png)     |

The V3 Notes capture shows its former separate note view. V4 deliberately shows read-only voiced chords and keeps chord playback. This is an approved behavior change, not independently drawn note content. Full-page captures exceed the viewport vertically; the code strip fills the visible viewport below sticky chrome rather than the full document.

Reproduce with node scripts/capture-v4.mjs before or after against the matching built version. Never overwrite baseline captures using V4. The script serves generated assets with request interception and empty remote manifests, so images demonstrate real layout, not remote-sample availability, audible sound, real touch hardware or native zoom. Geometry evidence is in verification/v4-before-geometry.json and v4-after-geometry.json (repository root).
