# Production results release 1.24.0

Owner-authorised direct production deployment after all validation passed. Staged source: 75a2a99f8796ec47ea2948c16dc5de17955a96fc. Staging remains available. Production assets differ from staging only in existing environment labels, manifest name, analytics settings and the scoped service-worker cache. Existing production icon encodings are preserved (same visible pixels as the preview). Old immutable assets are retained for open pages and offline migration.

All 46 examples, 49 profiles, 80 sensitivities and 12 direct-entry configurations retain questions, defaults, mappings, weights and engine behaviour. New shared results, resultView content, graph diagnostics and slider increments are described in RESULTS-RELEASE-1-24.md. Marketing, install/offline/contact, legacy redirects, domains and unrelated services are unchanged.

Pre-release checks: 316 audited cases; 184 prior oracles; eight legacy suites; 125 diagnostic axes; 100 roots with 200 independently verified sides at 120 decimal places; special-case/multiple-root checks; complete local and hosted browser runs (46 examples, 3 optional profiles, 12 direct configurations, 116 graph axes), precise controls and offline use. Browser emulation is not physical-device testing. Mixed/Extended resource diagnostics are bounded sampled searches, explicitly qualified.

Recovery: 1.23.0-rc.1 source commit 4b05eb670e20bc5f335087ca07aabf0bc831cdd9; Render deploy dep-dcojeevb9u1s73f4eea0. Verified 90-file recovery snapshot SHA256 370C3BE056736026677B9026D3D94E71D6062A147D40CD248BD00F87A2B5321B. Restore only sigfi paths in a forward commit and deploy the existing the-decider-web service, retaining all unrelated changes; verify live and cached/offline startup. No settings changes are required. No charges or infrastructure additions.

An already-open decision keeps its answers and current code. A close/reopen loads the new application without reinstalling or clearing caches; content refreshes do not replace configurations in progress. Actual production and cached-client verification is recorded separately after Render reports Live.
