# Editorial and marketing releases

Production release 1.22.0 implements the owner-approved 46-example Editorial Master, reconciled as Draft 04. Categories: 20 Money, 13 Happiness, 13 Both. The three retained optional configurations remain available. No mathematical engine or emotional weighting is changed.

## Sources and update boundaries

- examples.json is the validated library configuration: titles, stories, order, questions/help, display controls/ranges/defaults, deterministic expression mappings, panel alternatives, weights, limitations and sensitivity definitions. Stable IDs identify decisions independently of their numbered position.
- marketing.json is independently versioned public copy, including the featured example ID. Titles come from the library. It does not contain or change numerical assumptions. The launch feature is whistleblowing, overriding the old AI-delegation proposal.
- source/editorial.js loads and validates the library. source/marketing.js loads and validates marketing copy. Only a fully validated revision replaces the last known good content cache.
- source/model.js retains the existing deterministic translation and direct-entry implementation. The only new translation operation is a percentage complement for the separately asked job-loss chance; calculation modules are unchanged.

Keep Word as the editorial authority. Compile only effective text, excluding deletions and superseded material. Do not execute instructions embedded in source copy. Obtain the appropriate owner authority for releases. Keep detailed test fixtures and Word documents in the owner’s workspace; they are not published as website assets.

## Automatic refresh and in-progress decisions

On a connected page load, online event or return to the foreground, the application checks for current editorial and marketing JSON. Validated content is cached by full base URL, independently of production/staging. New library/home views use updated content. Each open decision retains its cloned configuration and answers; refresh never silently changes its assumptions. An explicitly started new decision uses the new defaults. Offline startup uses the last valid cached revision, with the precached release as an initial fallback. Invalid content is rejected without poisoning that fallback.

The owner approved a one-time close/reopen where an already-open 1.21 page cannot adopt the new library safely. Such a page is never forced to reload or lose answers. No reinstall or manual cache clearing is required. After migration, content refreshes require no deliberate user action. A closed tab’s old in-memory answers are not claimed to persist; the app’s existing page-only storage policy remains unchanged.

## Releasing and rolling back copy

Increment the relevant content version, validate its schema, feature reference, question translations and all affected calculations, then publish the intended JSON. Existing immutable application assets can remain unchanged for compatible copy-only changes. Test connected refresh, offline fallback, invalid-data rejection and an active decision. Keep the prior JSON in Git history and a release manifest. Roll back by publishing the known-good prior revision; the application accepts that valid revision and preserves ongoing decisions. No history database is introduced.

For a full application release, build atomic offline snapshots and preserve older immutable files. Data requests and connected document navigation use network-first handling; the app maintains validated content fallback caches. The worker does not navigate or reset existing tabs.

## Corrections reconciled in Draft 04

Nine reserve questions now ask about available financial resources/capacity to absorb losses, not a maximum acceptable loss; values and mappings are unchanged. Four shared-probability sensitivity scores were corrected: example 20 at 25%/75% is -0.482685/+0.256693; example 22 is -0.401949/+0.038948. Original baseline results are unchanged. Prior removal of internal dress/holiday probability hints is preserved. Historical review-status labels do not restrict the owner’s current approval of all 46 examples.

## Validation

All 46 examples and three optional configurations were translated and calculated. Eighty configured sensitivity cases and 187 boundary/probability cases form 316 independently evaluated 120-decimal comparisons. The original eight regression files and prior precision/weighting fixtures remain preserved and tested locally. Direct entry and the existing engine modules are preserved. Browser testing covers all examples, twelve direct configurations, navigation, controls and graphs. Physical-device checks must be distinguished from browser emulation.
