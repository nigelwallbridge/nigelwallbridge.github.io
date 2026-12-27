# The Decider — development and release

Production: https://thedecider.pro/ (`sigfi/`, existing Render Static Site).

Permanent staging: https://nigelwallbridge.github.io/decider-staging/ (existing GitHub Pages, separate origin from production; no paid service).

Source: `source/`. Built staging artifact: `../decider-staging/`. Build receipt, release history and improvement register live here. Detailed automated test fixtures and execution evidence remain in the owner's local development workspace; they are not published with the preview. The exact publication commit identifies the reviewed artifact; asset fingerprints identify its application code.

## Versions
The standalone product continues from version 1.20 to **1.21.0-rc.1** for this incremental restoration. Candidate code has that build identifier. Owner-approved production may carry the release designation 1.21.0 while retaining the same reviewed application assets. This does not rename or change the mathematical engine, and does not erase historical experiment identifiers.

- PATCH: corrections or content edits without new functionality.
- MINOR: backward-compatible functionality, such as restoring integrated explanation graphs.
- MAJOR: significant incompatible architecture or mathematical change, requiring explicit authority and enhanced review.

## Routine process
1. Establish the exact live baseline and protect unrelated sites/services.
2. Make the smallest change on an isolated branch or local checkout.
3. Run the complete established legacy, current-example, precision, weighting and translation suites in the owner's development workspace. Preserve those fixtures and their evidence; do not replace them with a smaller public smoke test.
4. Run relevant browser/offline tests from that workspace. The browser test scripts accept `DECIDER_PREVIEW_URL`; their Playwright import must resolve the tester's installed Playwright. No package is downloaded automatically. Publishing private test fixtures is a separate approval decision, not a prerequisite for staging.
5. Build with `node decider-development/build.cjs`; verify the generated receipt and immutable assets. Check tests against the built candidate.
6. Publish only staging and development paths. Render production is scoped to `sigfi/`; do not edit that path until approval.
7. Provide a one/two-page change and test report with version, commit, URL and outstanding owner/device checks.
8. Obtain approval of the exact candidate. Preserve current production and record the recovery manifest.
9. Promote that artifact to `sigfi/` with only documented environment metadata changes. Preserve older immutable assets for existing tabs. Do not change Render's domains, credentials, configuration or MCP services.
10. Verify the live release, paths, calculations, controls, graphs, contact/info, fresh and cached sessions, install/offline and update migration. Record the deployment and rollback target.

## Staging isolation
The staging and production websites have different origins and different base paths. Worker and cache keys include the full base URL. Manifest IDs/start/scope are relative. Answers remain in page memory; refresh clears them. There is no new database, analytics, external API or local answer storage. The retained original app uses its own subordinate worker/cache scope.

The original app's contact destination and scripts are retained, not redesigned. Automated tests block external analytics and do not send contact forms. Check physical Safari/iPhone installation before approving claims about that device.

## Content maintainability
`source/model.js` defines question order, text/help, controls/defaults/ranges, category/configuration, panel labels, weights and deterministic expression rules. `catalog.js` retains stories and historical sensitivity data. `instrument.js` renders and navigates; `controls` handles display ranges; `presentation.js` translates statuses into words; `graphs.js` plots evaluations of the existing calculator. Engine, precision, Extended and mixed modules remain frozen.

Existing variation selection is partly centralised in `variation(c)` rather than entirely example configuration. This is a genuine maintainability limitation for future editorial updates, but does not block them. Move individual variations into configuration only alongside an approved content change and tests; no speculative controller or CMS is needed now.

## Technical limits
Monetary entry supports finite values up to ±1 trillion, with two decimal places and sign restrictions appropriate to the question. This is the current supported translation/control contract, not a claim that logarithmic mathematics has that universal limit. Slider ranges only affect display. Probabilities remain 0–100%, including exact entry of small fractional percentages. Emotional outcomes stay integer −25…25 and reserves 1…50. Internal precision is not rounded for presentation.

## Rollback
Current protected baseline: `four-mixed-production-1`, commit `56c5c08a0f157e74a0deb18f9e64b81fe967366a`, Render deployment `dep-dcnt2tei0phs73cf22b0` on `srv-dc23rrmq1p3s73bmq9sg`.

The owner approved promotion of 1.21.0-rc.1 to production as 1.21.0. The preceding four-mixed-production-1 deployment remains the immediate rollback target. The permanent staging preview and its reviewed assets are retained unchanged. Production verification and the new deployment identifier are recorded in the release report.

After a future approved promotion, roll back only the standalone website to the recorded prior deployment, or restore its exact static recovery artifacts. Do not revert the shared repository wholesale. Preserve old immutable assets and verify service-worker update/restart, offline use and displayed version. Never clear a user's browser data as the default update strategy.
