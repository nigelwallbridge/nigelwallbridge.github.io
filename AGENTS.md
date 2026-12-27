# The Decider: permanent development instructions

## Scope
These instructions govern only the standalone Decider application in `sigfi/`, its permanent preview in `decider-staging/`, and its development materials in `decider-development/`. Do not change unrelated websites, MCP services, authentication, chatbot connections or adviser skills.

## Product
The Decider should be engaging, intuitive, trustworthy, quick and accessible without mathematical expertise. It also supports qualified interest in Resolution Advisory's decision advisory services. Preserve approved branding and contact routes; add no tracking, intrusive prompts or lead forms without approval.

## Experience
- Design for one-handed mobile operation; one natural question at a time.
- Keep the current visual identity and both equally prominent entry routes.
- Minimise clutter, repeated text, process questions and confirmations.
- Keep exact entry and useful slider ranges; example defaults are not artificial limits.
- Preserve answers during edits and backward/forward navigation.
- State the calculated recommendation clearly; offer explanations and sensitivity exploration.
- Keep technical mappings available but secondary. Do not expose implementation jargon in normal questions.
- The Live Decision Panel and perimeter must use the same status and colours.
- Distinguish exact equality, unresolved comparisons, missing/invalid inputs and inadmissibility.
- Respect accessibility, reduced motion and genuine device limitations.

## Mathematics and content
- Preserve expected logarithmic utility, numerical precision and established resource-admissibility rules.
- Keep question presentation, deterministic translation and calculation separate. No AI interpretation in the calculation path.
- Preserve Simplified, Normal and Extended configurations and Money, Happiness and Both categories.
- Calculate money and emotional differences separately in mixed decisions; combine using configured weights, equal by default.
- Do not add user-facing weighting controls or claim equal weighting measures individual preferences scientifically.
- Avoid double counting. Shared answers populate shared parameters once; independent uncertainties retain independent probabilities.
- An exactly zero-weight dimension is inactive, including validation and resource checks.
- Never round internal values to simplify display.
- Preserve approved example data and mappings unless the request explicitly authorises changes.
- Do not overwrite the owner's authoritative Word editorial working document. Supply a short change record for reconciliation.

## Development and release
- Make small, focused, reversible changes. Avoid unrelated refactoring, speculative features and new infrastructure.
- Inspect the live release, repository instructions and relevant tests first.
- Verify every published example’s inputs/results and run the complete established regression suite for release candidates; add targeted tests.
- Graphs must use current translated inputs and the same calculator. Vary one stated assumption at a time, preserve other inputs, and identify resource boundaries and approximate searches honestly.
- Preserve offline/install/contact/information functionality. Distinguish physical-device testing from emulation.
- Keep production `sigfi/` untouched while preparing staging. Render's existing production root is `sigfi`; do not change its service settings.
- Use `decider-staging/` as the permanent preview. Keep caches/service workers scoped by full base URL, not a global cache name.
- Record version, source commit, changes and checks in the release history.
- Preserve a recovery snapshot and verify rollback before production promotion.
- Obtain explicit owner approval of the exact staged candidate before editing production files or deploying.
- Promote reviewed application assets unchanged, except recorded environment metadata (staging label, manifest name, release designation).
- Do not buy, upgrade plans, invite testers, merge unrelated PRs or change DNS without appropriate explicit authority.

Routine reports should fit one or two pages: changes, reasons, validation, limitations, staging URL and exact build. Reserve extensive review packages for significant mathematical, architectural or interface changes. An improvement-register entry alone is not implementation authority.

## Editorial content releases
The active library is versioned independently in examples.json, with stable example IDs, explicit deterministic mappings and configured sensitivity tests. Marketing uses marketing.json and must not alter numerical assumptions. Validate content before retaining it offline; preserve the last valid revision. Never replace a decision configuration already in progress. The owner may explicitly authorise direct editorial deployment after validation, waiving a separate staging review for that release. Such a waiver does not waive mathematical or functional tests, recovery, or post-deployment verification. The original Word files remain read-only sources; produce a reconciled revision for approved corrections.
