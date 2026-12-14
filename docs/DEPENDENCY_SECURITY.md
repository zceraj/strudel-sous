# Dependency security review

Current review: December 13, 2026. **Five development-package findings remain unresolved; production-only audit reports zero known findings.** No dependency or lockfile changes were made in V4.

## Current evidence

Registry access now works. Fresh npm audit --json exited 1 with **5 affected packages: 1 low, 1 moderate, 3 critical**. npm audit --omit=dev --json exited 0 with an empty vulnerabilities object. Raw outputs are [v4-audit.json](../verification/v4-audit.json) and [v4-audit-production.json](../verification/v4-audit-production.json); stderr is retained separately. These results supersede V3's DNS-blocked attempts. Zero known production findings is not an exhaustive security guarantee.

V4 completed a source-only online npm ci using an initially empty cache: 343 packages installed, followed by successful lint/types, unit/native tests and production build. See [V4_RESULTS.md](../verification/V4_RESULTS.md). Installed package/lockfile versions are unchanged.

## Affected packages and exposure

| Package/version      | Dependency path                                    | Current finding / migration consideration                                                                                                                                         |
| -------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| cross-spawn 7.0.6    | ESLint development dependency                      | Critical/high Windows command and argument injection reports; related fixes require 7.1.1. Audit says compatible fix available.                                                   |
| tinypool 1.1.1       | Vitest development dependency                      | Critical prototype-pollution gadgets in worker/run options; fixes require 2.1.2 for both reported issues. Vitest 3 requires 1.x; a forced nested major override is not validated. |
| vitest 3.2.7         | Direct development dependency                      | Audit aggregates pool/mocker dependencies and traversal exposure, resulting in critical package severity. Suggested coordinated fix is a major migration to 5.1.2.                |
| @vitest/mocker 3.2.7 | Vitest development dependency                      | Moderate redirect traversal and manual mock injection; patched ranges start at 4.1.11/4.1.12 respectively. Migrate coherently with Vitest.                                        |
| minimatch 11.0.9     | Nested under typescript-estree development tooling | Low shared matcher-cache poisoning; fixed in 11.0.10. Audit says compatible fix available. Separate 3.1.5 is outside this report's range.                                         |

Matching locked entries are development-only. Dependency trees/earlier cached analysis remain in verification/refinement-tool-dependencies.json, refinement-production-dependencies.json and refinement-advisory-analysis.json. The current audit is new live evidence, not an inference from cached counts.

Cross-spawn reports concern Windows spawning with untrusted arguments/command handling. Tinypool requires upstream pollution plus affected option handling. Mocker concerns reachable mock-registration routes. This project uses jsdom Vitest, no standalone mocker/interceptor plugin or Vitest browser mode, and separate Playwright E2E. These configuration observations limit some exposure; they are not exploitability tests or a guarantee. Vulnerable tools matter when processing untrusted code or exposing development services.

Installed Vite 6.4.6 includes the previously reviewed GHSA-p4f5-76q4-ffq7 fix; this is not an exhaustive clearance of all Vite advisories.

## Decision and follow-up

This GUI-only V4 preserves the proven lock and adds no packages. A coordinated Vitest/mocker/pool major migration exceeds the targeted refinements and requires independent compatibility review. Compatible cross-spawn/minimatch patches also remain open; this delivery fixes none of the five findings.

On a separate team branch, review compatible patches and a supported Vitest migration; confirm all affected ranges, install cleanly, rerun lint/format/types, all unit/native/browser suites, root/subpath builds and manual listening. Capture both fresh audits again. Do not blindly apply npm audit fix --force or force a transitive major. Keep development/test servers local; publish static production assets.

Commands: npm audit; npm audit --omit=dev; npm audit --json; npm audit --omit=dev --json; npm ls vitest tinypool @vitest/mocker cross-spawn minimatch --all.

An audit network error never means zero vulnerabilities. The full audit is expected to fail while these findings remain.

## Primary advisory references

Live audit URLs are retained in raw JSON; their primary advisory content was reviewed in the earlier December 8 investigation:

- https://github.com/advisories/GHSA-ghv9-86vm-4v8m
- https://github.com/advisories/GHSA-m6qr-m48x-3xhh
- https://github.com/advisories/GHSA-w3gc-668g-rf8f
- https://github.com/advisories/GHSA-5gmw-xhrv-c9v3
- https://github.com/advisories/GHSA-85c8-ppgw-ccpr
- https://github.com/advisories/GHSA-82fw-gwwq-j7x9
- https://github.com/advisories/GHSA-qxg6-89mg-rqv8
- https://github.com/advisories/GHSA-3924-r96c-gp9w
- https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7

Older refinement-audit-*.json describe blocked December 8 requests; cached records carry their own timestamps. They remain historical evidence, not current results. Severity/ranges may change; rerun before updating.
